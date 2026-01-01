package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 应用API授权实体
 */
@Data
@TableName("ds_app_api_auth")
public class DsAppApiAuth {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** 应用ID */
    private Long appId;
    
    /** API ID */
    private Long apiId;
    
    /** 过期时间 */
    private LocalDateTime expireTime;
    
    /** 授权人 */
    private Long createdBy;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}

