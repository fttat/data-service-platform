package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 数据源实体
 */
@Data
@TableName("ds_datasource")
public class DsDatasource {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private String name;
    
    private String type;
    
    private String host;
    
    private Integer port;
    
    private String databaseName;
    
    private String username;
    
    private String password;
    
    private String description;
    
    private String extraConfig;
    
    private Integer status;
    
    private Long createdBy;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

