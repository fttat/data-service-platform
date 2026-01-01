package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * API定义实体
 */
@Data
@TableName("api_definition")
public class ApiDefinition {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private String nameCn;
    
    private String nameEn;
    
    private String apiPath;
    
    private String requestMethod;
    
    private Long businessLineId;
    
    private Long datasourceId;
    
    private String sqlContent;
    
    private String description;
    
    private Integer isPaging;
    
    private Integer status;
    
    private Integer version;
    
    private Long createdBy;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
    
    private LocalDateTime publishedAt;
}

