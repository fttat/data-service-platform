package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 数据推送日志实体
 */
@Data
@TableName("ds_push_log")
public class DsPushLog {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** 任务ID */
    private Long taskId;
    
    /** 状态: 0-失败 1-成功 */
    private Integer status;
    
    /** 推送内容 */
    private String pushContent;
    
    /** 结果信息 */
    private String resultMessage;
    
    /** 执行时间 */
    private LocalDateTime executeTime;
    
    /** 执行时长(ms) */
    private Long duration;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}

