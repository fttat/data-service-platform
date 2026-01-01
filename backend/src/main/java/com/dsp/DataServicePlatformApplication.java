package com.dsp;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 数据服务平台启动类
 */
@SpringBootApplication
@MapperScan("com.dsp.mapper")
public class DataServicePlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(DataServicePlatformApplication.class, args);
        System.out.println("===========================================");
        System.out.println("  数据服务平台启动成功!");
        System.out.println("  API文档: http://localhost:8080/api/doc.html");
        System.out.println("===========================================");
    }
}

