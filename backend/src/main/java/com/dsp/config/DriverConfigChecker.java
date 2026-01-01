package com.dsp.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;

import java.io.File;

/**
 * 驱动配置检查器
 * 在应用启动时检查驱动配置和JAR文件
 * 支持从文件系统或JAR内部classpath检查
 */
@Slf4j
@Component
public class DriverConfigChecker implements CommandLineRunner {

    @Autowired
    private DriverConfig driverConfig;

    private boolean useClasspath = false;
    private int classpathDriverCount = 0;

    @Override
    public void run(String... args) {
        log.info("========================================");
        log.info("开始检查驱动配置...");
        log.info("========================================");

        // 检查drivers.json文件
        File configFile = new File("lib/drivers.json");
        if (configFile.exists()) {
            log.info("✅ 驱动配置文件(文件系统): {}", configFile.getAbsolutePath());
        } else if (checkClasspathResource("lib/drivers.json")) {
            log.info("✅ 驱动配置文件(JAR内部): classpath:lib/drivers.json");
            useClasspath = true;
        } else {
            log.warn("⚠️  驱动配置文件不存在");
            return;
        }

        // 检查drivers目录
        File driversDir = new File("lib/drivers");
        if (driversDir.exists()) {
            log.info("✅ 驱动目录(文件系统): {}", driversDir.getAbsolutePath());
            // 统计JAR文件
            File[] jarFiles = driversDir.listFiles((dir, name) -> name.endsWith(".jar"));
            if (jarFiles != null && jarFiles.length > 0) {
                log.info("✅ 找到 {} 个驱动JAR文件", jarFiles.length);
            }
        } else {
            // 检查classpath中的驱动
            int count = countClasspathDrivers();
            if (count > 0) {
                log.info("✅ 驱动目录(JAR内部): classpath:lib/drivers/");
                log.info("✅ 找到 {} 个驱动JAR文件", count);
                useClasspath = true;
                classpathDriverCount = count;
            } else {
                log.warn("⚠️  驱动目录不存在且JAR内无驱动");
            }
        }

        // 检查常用驱动
        checkDriver("MySQL", "mysql-connector-j-8.0.33.jar");
        checkDriver("PostgreSQL", "postgresql-42.6.0.jar");
        checkDriver("ClickHouse", "clickhouse-jdbc-0.5.0.jar");
        checkDriver("MongoDB", "mongodb-driver-sync-4.11.1.jar");
        checkDriver("Redis", "jedis-5.0.2.jar");
        checkDriver("Kafka", "kafka-clients-3.6.1.jar");

        log.info("========================================");
        log.info("驱动配置检查完成 (模式: {})", useClasspath ? "JAR内部" : "文件系统");
        log.info("========================================");
    }

    private boolean checkClasspathResource(String path) {
        try {
            PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            Resource resource = resolver.getResource("classpath:" + path);
            return resource.exists();
        } catch (Exception e) {
            return false;
        }
    }

    private int countClasspathDrivers() {
        try {
            PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            Resource[] resources = resolver.getResources("classpath:lib/drivers/*.jar");
            return resources.length;
        } catch (Exception e) {
            return 0;
        }
    }

    private void checkDriver(String type, String expectedJarFile) {
        DriverConfig.DriverInfo info = driverConfig.getDriverInfo(type);
        if (info == null) {
            log.debug("  ⚪ {}: 未配置", type);
            return;
        }

        String jarFile = info.getJarFile();
        if (jarFile == null || jarFile.isEmpty()) {
            log.debug("  ⚪ {}: 无需JAR文件", type);
            return;
        }

        // 检查文件系统
        File jar = new File("lib/drivers", jarFile);
        if (jar.exists()) {
            long sizeKB = jar.length() / 1024;
            log.info("  ✅ {}: {} ({} KB)", type, jarFile, sizeKB);
        } else if (checkClasspathResource("lib/drivers/" + jarFile)) {
            log.info("  ✅ {}: {} (JAR内部)", type, jarFile);
        } else {
            log.warn("  ❌ {}: {} 文件不存在", type, jarFile);
        }
    }
}

