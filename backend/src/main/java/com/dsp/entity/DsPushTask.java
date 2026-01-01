package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 数据推送任务实体
 */
@Data
@TableName("ds_push_task")
public class DsPushTask {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** 任务名称 */
    private String name;
    
    /** 数据源ID */
    private Long datasourceId;
    
    /** SQL查询语句 */
    private String sqlContent;
    
    /** 内容类型: TABLE/RICHTEXT */
    private String contentType;
    
    /** 内容模板 */
    private String contentTemplate;
    
    /** 推送渠道: DINGTALK/FEISHU/WECHAT/EMAIL/TEAMS */
    private String pushChannel;
    
    /** 渠道配置(webhook/邮箱等) */
    private String channelConfig;
    
    /** Cron表达式 */
    private String cronExpression;
    
    /** 状态: 0-禁用 1-启用 */
    private Integer status;
    
    /** 上次执行时间 */
    private LocalDateTime lastExecuteTime;
    
    /** 下次执行时间 */
    private LocalDateTime nextExecuteTime;
    
    /** 创建人 */
    private Long createdBy;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

