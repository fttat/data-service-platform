package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 函数实体（过滤器）
 */
@Data
@TableName("ds_function")
public class DsFunction {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** 业务流程ID */
    private Long workflowId;
    
    /** 函数名称 */
    private String name;
    
    /** 函数类型: AVIATOR/PYTHON */
    private String funcType;
    
    /** 函数内容 */
    private String content;
    
    /** 描述 */
    private String description;
    
    /** 状态: 0-开发中 1-已发布 */
    private Integer status;
    
    /** 创建人 */
    private Long createdBy;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

