package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 应用实体
 */
@Data
@TableName("ds_app")
public class DsApp {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** 应用名称 */
    private String name;
    
    /** 应用Key */
    private String appKey;
    
    /** 应用Secret */
    private String appSecret;
    
    /** 描述 */
    private String description;
    
    /** 状态: 0-禁用 1-正常 */
    private Integer status;
    
    /** QPS限制 */
    private Integer rateLimit;
    
    /** 创建人 */
    private Long createdBy;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

