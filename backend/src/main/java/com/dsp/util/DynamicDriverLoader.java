package com.dsp.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.URL;
import java.net.URLClassLoader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Driver;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 动态驱动加载器
 * 根据数据源类型动态加载对应的JDBC驱动JAR包
 * 支持从文件系统或JAR内部classpath加载驱动
 */
@Slf4j
public class DynamicDriverLoader {

    private static final String DRIVER_DIR = "lib/drivers";
    private static final String CLASSPATH_DRIVER_DIR = "classpath:lib/drivers/";
    private static final Map<String, Driver> DRIVER_CACHE = new ConcurrentHashMap<>();
    private static final Map<String, URLClassLoader> CLASSLOADER_CACHE = new ConcurrentHashMap<>();
    private static Path tempDriverDir;

    /**
     * 加载指定的驱动
     *
     * @param jarFileName JAR文件名
     * @param driverClassName 驱动类名
     * @return 驱动实例
     */
    public static Driver loadDriver(String jarFileName, String driverClassName) throws Exception {
        if (jarFileName == null || jarFileName.isEmpty()) {
            // 如果没有指定JAR文件,尝试使用系统类加载器加载
            return loadDriverFromSystemClassLoader(driverClassName);
        }

        // 检查缓存
        String cacheKey = jarFileName + ":" + driverClassName;
        if (DRIVER_CACHE.containsKey(cacheKey)) {
            log.debug("从缓存加载驱动: {}", cacheKey);
            return DRIVER_CACHE.get(cacheKey);
        }

        // 尝试多种方式加载驱动JAR
        File jarFile = findDriverJar(jarFileName);

        if (jarFile == null || !jarFile.exists()) {
            log.warn("驱动JAR文件不存在: {}, 尝试使用系统类加载器", jarFileName);
            return loadDriverFromSystemClassLoader(driverClassName);
        }

        // 创建或获取URLClassLoader
        URLClassLoader classLoader = CLASSLOADER_CACHE.computeIfAbsent(jarFileName, key -> {
            try {
                URL jarUrl = jarFile.toURI().toURL();
                log.info("创建类加载器加载驱动JAR: {}", jarFile.getAbsolutePath());
                return new URLClassLoader(
                    new URL[]{jarUrl},
                    DynamicDriverLoader.class.getClassLoader()
                );
            } catch (Exception e) {
                log.error("创建类加载器失败: {}", jarFileName, e);
                return null;
            }
        });

        if (classLoader == null) {
            throw new RuntimeException("无法创建类加载器: " + jarFileName);
        }

        // 加载驱动类
        Class<?> driverClass = classLoader.loadClass(driverClassName);
        Driver driver = (Driver) driverClass.getDeclaredConstructor().newInstance();

        // 缓存驱动实例
        DRIVER_CACHE.put(cacheKey, driver);
        log.info("成功加载驱动: {} from {}", driverClassName, jarFileName);

        return driver;
    }

    /**
     * 查找驱动JAR文件
     * 优先从文件系统加载，其次从classpath加载
     */
    private static File findDriverJar(String jarFileName) {
        // 1. 先尝试从文件系统加载
        File jarFile = new File(DRIVER_DIR, jarFileName);
        if (jarFile.exists()) {
            log.debug("从文件系统找到驱动: {}", jarFile.getAbsolutePath());
            return jarFile;
        }

        // 2. 尝试从classpath加载（支持JAR内部资源）
        try {
            PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            Resource resource = resolver.getResource(CLASSPATH_DRIVER_DIR + jarFileName);

            if (resource.exists()) {
                // 将资源提取到临时目录
                return extractDriverToTemp(jarFileName, resource);
            }
        } catch (Exception e) {
            log.debug("从classpath加载驱动失败: {}", jarFileName, e);
        }

        return null;
    }

    /**
     * 将驱动JAR从classpath提取到临时目录
     */
    private static synchronized File extractDriverToTemp(String jarFileName, Resource resource) throws Exception {
        if (tempDriverDir == null) {
            tempDriverDir = Files.createTempDirectory("dsp-drivers-");
            tempDriverDir.toFile().deleteOnExit();
            log.info("创建驱动临时目录: {}", tempDriverDir);
        }

        File tempFile = tempDriverDir.resolve(jarFileName).toFile();
        if (tempFile.exists()) {
            return tempFile;
        }

        log.info("从classpath提取驱动到临时目录: {}", jarFileName);
        try (InputStream is = resource.getInputStream();
             FileOutputStream fos = new FileOutputStream(tempFile)) {
            byte[] buffer = new byte[8192];
            int bytesRead;
            while ((bytesRead = is.read(buffer)) != -1) {
                fos.write(buffer, 0, bytesRead);
            }
        }
        tempFile.deleteOnExit();
        return tempFile;
    }

    /**
     * 使用系统类加载器加载驱动
     */
    private static Driver loadDriverFromSystemClassLoader(String driverClassName) throws Exception {
        if (driverClassName == null || driverClassName.isEmpty()) {
            throw new IllegalArgumentException("驱动类名不能为空");
        }

        String cacheKey = "system:" + driverClassName;
        if (DRIVER_CACHE.containsKey(cacheKey)) {
            return DRIVER_CACHE.get(cacheKey);
        }

        try {
            Class<?> driverClass = Class.forName(driverClassName);
            Driver driver = (Driver) driverClass.getDeclaredConstructor().newInstance();
            DRIVER_CACHE.put(cacheKey, driver);
            log.info("从系统类路径加载驱动: {}", driverClassName);
            return driver;
        } catch (ClassNotFoundException e) {
            log.error("无法加载驱动类: {}", driverClassName, e);
            throw new RuntimeException("驱动类不存在: " + driverClassName, e);
        }
    }
    
    /**
     * 注册驱动到DriverManager
     */
    public static void registerDriver(String jarFileName, String driverClassName) throws Exception {
        Driver driver = loadDriver(jarFileName, driverClassName);
        java.sql.DriverManager.registerDriver(new DriverShim(driver));
        log.info("驱动已注册到DriverManager: {}", driverClassName);
    }
    
    /**
     * 清除缓存
     */
    public static void clearCache() {
        DRIVER_CACHE.clear();
        CLASSLOADER_CACHE.values().forEach(cl -> {
            try {
                cl.close();
            } catch (Exception e) {
                log.warn("关闭类加载器失败", e);
            }
        });
        CLASSLOADER_CACHE.clear();
        log.info("驱动缓存已清除");
    }
    
    /**
     * 驱动包装类,用于解决不同ClassLoader加载的驱动无法被DriverManager识别的问题
     */
    private static class DriverShim implements Driver {
        private final Driver driver;
        
        DriverShim(Driver driver) {
            this.driver = driver;
        }
        
        @Override
        public java.sql.Connection connect(String url, java.util.Properties info) throws java.sql.SQLException {
            return driver.connect(url, info);
        }
        
        @Override
        public boolean acceptsURL(String url) throws java.sql.SQLException {
            return driver.acceptsURL(url);
        }
        
        @Override
        public java.sql.DriverPropertyInfo[] getPropertyInfo(String url, java.util.Properties info) throws java.sql.SQLException {
            return driver.getPropertyInfo(url, info);
        }
        
        @Override
        public int getMajorVersion() {
            return driver.getMajorVersion();
        }
        
        @Override
        public int getMinorVersion() {
            return driver.getMinorVersion();
        }
        
        @Override
        public boolean jdbcCompliant() {
            return driver.jdbcCompliant();
        }
        
        @Override
        public java.util.logging.Logger getParentLogger() throws java.sql.SQLFeatureNotSupportedException {
            return driver.getParentLogger();
        }
    }
}

