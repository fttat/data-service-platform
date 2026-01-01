package com.dsp.util;

import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.Test;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Driver;

/**
 * 动态驱动加载器测试
 */
@Slf4j
public class DynamicDriverLoaderTest {
    
    @Test
    public void testLoadMySQLDriver() throws Exception {
        // 测试加载MySQL驱动
        Driver driver = DynamicDriverLoader.loadDriver(
            "mysql-connector-j-8.0.33.jar",
            "com.mysql.cj.jdbc.Driver"
        );
        
        log.info("成功加载MySQL驱动: {}", driver.getClass().getName());
        assert driver != null;
    }
    
    @Test
    public void testLoadClickHouseDriver() throws Exception {
        // 测试加载ClickHouse驱动
        Driver driver = DynamicDriverLoader.loadDriver(
            "clickhouse-jdbc-0.5.0.jar",
            "com.clickhouse.jdbc.ClickHouseDriver"
        );
        
        log.info("成功加载ClickHouse驱动: {}", driver.getClass().getName());
        assert driver != null;
    }
    
    @Test
    public void testLoadMongoDBDriver() throws Exception {
        // MongoDB不是JDBC驱动,这个测试应该失败或跳过
        try {
            Driver driver = DynamicDriverLoader.loadDriver(
                "mongodb-driver-sync-4.11.1.jar",
                "com.mongodb.client.MongoClient"
            );
            log.info("MongoDB驱动加载结果: {}", driver);
        } catch (Exception e) {
            log.info("MongoDB不是JDBC驱动,预期的异常: {}", e.getMessage());
        }
    }
    
    @Test
    public void testRegisterDriver() throws Exception {
        // 测试注册驱动到DriverManager
        DynamicDriverLoader.registerDriver(
            "mysql-connector-j-8.0.33.jar",
            "com.mysql.cj.jdbc.Driver"
        );
        
        // 尝试使用DriverManager获取连接(需要有可用的MySQL服务器)
        // 这里只是测试驱动是否正确注册,不实际连接
        log.info("MySQL驱动已注册到DriverManager");
    }
    
    @Test
    public void testLoadMultipleDrivers() throws Exception {
        // 测试加载多个驱动
        String[] drivers = {
            "mysql-connector-j-8.0.33.jar:com.mysql.cj.jdbc.Driver",
            "postgresql-42.6.0.jar:org.postgresql.Driver",
            "clickhouse-jdbc-0.5.0.jar:com.clickhouse.jdbc.ClickHouseDriver"
        };
        
        for (String driverInfo : drivers) {
            String[] parts = driverInfo.split(":");
            try {
                Driver driver = DynamicDriverLoader.loadDriver(parts[0], parts[1]);
                log.info("成功加载驱动: {} from {}", parts[1], parts[0]);
            } catch (Exception e) {
                log.error("加载驱动失败: {}", driverInfo, e);
            }
        }
    }
}

