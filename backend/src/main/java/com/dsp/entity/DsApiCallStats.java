package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * API调用统计实体（按天汇总）
 */
@Data
@TableName("ds_api_call_stats")
public class DsApiCallStats {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** API ID */
    private Long apiId;
    
    /** 统计日期 */
    private LocalDate statDate;
    
    /** 调用次数 */
    private Long callCount;
    
    /** 成功次数 */
    private Long successCount;
    
    /** 失败次数 */
    private Long failCount;
    
    /** 平均响应时间(ms) */
    private Integer avgResponseTime;
    
    /** 最大响应时间(ms) */
    private Integer maxResponseTime;
    
    /** 最小响应时间(ms) */
    private Integer minResponseTime;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

