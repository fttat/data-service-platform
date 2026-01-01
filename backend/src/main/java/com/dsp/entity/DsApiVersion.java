package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * API版本实体
 */
@Data
@TableName("ds_api_version")
public class DsApiVersion {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** API ID */
    private Long apiId;
    
    /** 版本号 */
    private Integer version;
    
    /** API配置内容(JSON) */
    private String apiContent;
    
    /** 状态: 0-待发布 1-已发布 2-已下线 */
    private Integer status;
    
    /** 发布原因 */
    private String publishReason;
    
    /** 发布人 */
    private Long publishedBy;
    
    /** 发布时间 */
    private LocalDateTime publishedAt;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}

