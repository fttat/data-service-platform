package com.dsp.controller;

import com.dsp.common.Result;
import com.dsp.config.DriverConfig;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 驱动配置控制器
 */
@RestController
@RequestMapping("/driver")
public class DriverController {

    @Autowired
    private DriverConfig driverConfig;
    
    /**
     * 获取所有可用的驱动类型
     */
    @GetMapping("/types")
    public Result<List<DriverTypeInfo>> getDriverTypes() {
        // 这里应该从DriverConfig动态获取所有配置的驱动类型
        // 为了简化，先返回常用类型
        List<DriverTypeInfo> types = new ArrayList<>();

        String[] commonTypes = {
            "MySQL", "PostgreSQL", "Oracle", "SQLServer", "ClickHouse",
            "MongoDB", "Redis", "Elasticsearch", "Kafka", "Hive",
            "MaxCompute", "Doris", "StarRocks", "TDengine", "IoTDB",
            "Neo4j", "Milvus", "Pulsar", "RabbitMQ", "Presto", "Trino"
        };

        for (String type : commonTypes) {
            DriverConfig.DriverInfo info = driverConfig.getDriverInfo(type);
            if (info != null) {
                DriverTypeInfo typeInfo = new DriverTypeInfo();
                typeInfo.setLabel(info.getLabel());
                typeInfo.setValue(info.getType());
                typeInfo.setCategory(info.getCategory());
                typeInfo.setIcon(info.getIcon());
                typeInfo.setDefaultPort(info.getDefaultPort());
                typeInfo.setHasDriver(info.getJarFile() != null && !info.getJarFile().isEmpty());

                // 检查JAR文件是否存在
                if (typeInfo.isHasDriver()) {
                    File jarFile = new File("lib/drivers", info.getJarFile());
                    typeInfo.setDriverAvailable(jarFile.exists());
                }

                types.add(typeInfo);
            }
        }

        return Result.success(types);
    }

    /**
     * 获取指定数据源类型的配置信息
     */
    @GetMapping("/config/{type}")
    public Result<DriverConfigInfo> getDriverConfig(@PathVariable String type) {
        DriverConfig.DriverInfo info = driverConfig.getDriverInfo(type);

        if (info == null) {
            return Result.error("未找到数据源类型: " + type);
        }

        DriverConfigInfo configInfo = new DriverConfigInfo();
        configInfo.setType(info.getType());
        configInfo.setLabel(info.getLabel());
        configInfo.setIcon(info.getIcon());
        configInfo.setCategory(info.getCategory());
        configInfo.setDefaultPort(info.getDefaultPort());
        configInfo.setConnectionType(info.getConnectionType());

        // 转换表单字段
        if (info.getFormFields() != null) {
            List<FormFieldInfo> formFields = info.getFormFields().stream()
                .map(field -> {
                    FormFieldInfo fieldInfo = new FormFieldInfo();
                    fieldInfo.setName(field.getName());
                    fieldInfo.setLabel(field.getLabel());
                    fieldInfo.setType(field.getType());
                    fieldInfo.setRequired(field.isRequired());
                    fieldInfo.setPlaceholder(field.getPlaceholder());
                    fieldInfo.setDefaultValue(field.getDefaultValue());

                    if (field.getOptions() != null) {
                        List<FieldOptionInfo> options = field.getOptions().stream()
                            .map(opt -> {
                                FieldOptionInfo optInfo = new FieldOptionInfo();
                                optInfo.setLabel(opt.getLabel());
                                optInfo.setValue(opt.getValue());
                                return optInfo;
                            })
                            .collect(Collectors.toList());
                        fieldInfo.setOptions(options);
                    }

                    return fieldInfo;
                })
                .collect(Collectors.toList());
            configInfo.setFormFields(formFields);
        }

        return Result.success(configInfo);
    }

    @Data
    public static class DriverTypeInfo {
        private String label;
        private String value;
        private String category;
        private String icon;
        private int defaultPort;
        private boolean hasDriver;
        private boolean driverAvailable;
    }

    @Data
    public static class DriverConfigInfo {
        private String type;
        private String label;
        private String icon;
        private String category;
        private int defaultPort;
        private String connectionType;
        private List<FormFieldInfo> formFields;
    }

    @Data
    public static class FormFieldInfo {
        private String name;
        private String label;
        private String type;
        private boolean required;
        private String placeholder;
        private String defaultValue;
        private List<FieldOptionInfo> options;
    }

    @Data
    public static class FieldOptionInfo {
        private String label;
        private String value;
    }
}

