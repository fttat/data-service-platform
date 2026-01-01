package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 数据服务API调用日志实体
 */
@Data
@TableName("ds_api_call_log")
public class DsApiCallLog {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** API ID */
    private Long apiId;
    
    /** API路径 */
    private String apiPath;

    /** 请求方式 */
    private String requestMethod;

    /** 请求参数 */
    private String requestParams;

    /** 响应码 */
    private Integer responseCode;

    /** 响应时间(ms) */
    private Integer responseTime;

    /** 响应大小 */
    private Long responseSize;

    /** 错误信息 */
    private String errorMessage;

    /** 调用者IP */
    private String callerIp;

    /** 调用者应用 */
    private String callerApp;

    /** 创建时间 */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}

