package com.dsp.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

/**
 * 驱动配置加载器
 * 支持从文件系统或classpath加载drivers.json
 */
@Slf4j
@Component
public class DriverConfig {

    private final Map<String, DriverInfo> driverMap = new HashMap<>();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @PostConstruct
    public void init() {
        loadDriverConfig();
    }

    private void loadDriverConfig() {
        try {
            JsonNode root = null;

            // 1. 先尝试从文件系统加载
            File configFile = new File("lib/drivers.json");
            if (configFile.exists()) {
                log.info("从文件系统加载驱动配置: {}", configFile.getAbsolutePath());
                root = objectMapper.readTree(configFile);
            } else {
                // 2. 尝试从classpath加载（支持JAR内部资源）
                try {
                    ClassPathResource resource = new ClassPathResource("lib/drivers.json");
                    if (resource.exists()) {
                        log.info("从classpath加载驱动配置: lib/drivers.json");
                        try (InputStream is = resource.getInputStream()) {
                            root = objectMapper.readTree(is);
                        }
                    }
                } catch (Exception e) {
                    log.debug("从classpath加载驱动配置失败", e);
                }
            }

            if (root == null) {
                log.warn("驱动配置文件不存在: {}", configFile.getAbsolutePath());
                return;
            }
            JsonNode drivers = root.get("drivers");
            
            if (drivers != null && drivers.isArray()) {
                for (JsonNode driver : drivers) {
                    DriverInfo info = new DriverInfo();
                    info.setType(driver.get("type").asText());
                    info.setDriverClass(driver.has("driverClass") ? driver.get("driverClass").asText() : "");
                    info.setUrlPattern(driver.has("urlPattern") ? driver.get("urlPattern").asText() : "");
                    info.setDefaultPort(driver.has("defaultPort") ? driver.get("defaultPort").asInt() : 0);
                    info.setJarFile(driver.has("jarFile") ? driver.get("jarFile").asText() : "");
                    info.setConnectionType(driver.has("connectionType") ? driver.get("connectionType").asText() : "database");
                    info.setCategory(driver.has("category") ? driver.get("category").asText() : "database");
                    info.setIcon(driver.has("icon") ? driver.get("icon").asText() : "📦");
                    info.setLabel(driver.has("label") ? driver.get("label").asText() : info.getType());

                    // 解析额外字段配置
                    if (driver.has("formFields") && driver.get("formFields").isArray()) {
                        List<FormField> formFields = new ArrayList<>();
                        for (JsonNode fieldNode : driver.get("formFields")) {
                            FormField field = new FormField();
                            field.setName(fieldNode.get("name").asText());
                            field.setLabel(fieldNode.get("label").asText());
                            field.setType(fieldNode.has("type") ? fieldNode.get("type").asText() : "text");
                            field.setRequired(fieldNode.has("required") && fieldNode.get("required").asBoolean());
                            field.setPlaceholder(fieldNode.has("placeholder") ? fieldNode.get("placeholder").asText() : "");
                            field.setDefaultValue(fieldNode.has("defaultValue") ? fieldNode.get("defaultValue").asText() : "");

                            // 解析选项
                            if (fieldNode.has("options") && fieldNode.get("options").isArray()) {
                                List<FieldOption> options = new ArrayList<>();
                                for (JsonNode optNode : fieldNode.get("options")) {
                                    FieldOption option = new FieldOption();
                                    option.setLabel(optNode.get("label").asText());
                                    option.setValue(optNode.get("value").asText());
                                    options.add(option);
                                }
                                field.setOptions(options);
                            }

                            formFields.add(field);
                        }
                        info.setFormFields(formFields);
                    }

                    // 将类型转为小写作为key
                    String key = info.getType().toLowerCase().replace("-", "").replace("_", "");
                    driverMap.put(key, info);

                    log.debug("加载驱动配置: {} -> {}", key, info.getDriverClass());
                }

                log.info("成功加载 {} 个驱动配置", driverMap.size());
            }
        } catch (IOException e) {
            log.error("加载驱动配置失败", e);
        }
    }
    
    public DriverInfo getDriverInfo(String type) {
        String key = type.toLowerCase().replace("-", "").replace("_", "");
        return driverMap.get(key);
    }
    
    public String getDriverClass(String type) {
        DriverInfo info = getDriverInfo(type);
        return info != null ? info.getDriverClass() : null;
    }
    
    public String getJarFile(String type) {
        DriverInfo info = getDriverInfo(type);
        return info != null ? info.getJarFile() : null;
    }
    
    public String getUrlPattern(String type) {
        DriverInfo info = getDriverInfo(type);
        return info != null ? info.getUrlPattern() : null;
    }
    
    public int getDefaultPort(String type) {
        DriverInfo info = getDriverInfo(type);
        return info != null ? info.getDefaultPort() : 0;
    }
    
    @Data
    public static class DriverInfo {
        private String type;
        private String driverClass;
        private String urlPattern;
        private int defaultPort;
        private String jarFile;
        private String connectionType;
        private String category;
        private String icon;
        private String label;
        private List<FormField> formFields;
    }

    @Data
    public static class FormField {
        private String name;
        private String label;
        private String type;  // text, password, number, select, textarea
        private boolean required;
        private String placeholder;
        private String defaultValue;
        private List<FieldOption> options;
    }

    @Data
    public static class FieldOption {
        private String label;
        private String value;
    }
}

