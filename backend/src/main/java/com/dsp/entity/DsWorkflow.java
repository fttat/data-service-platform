package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 业务流程实体
 */
@Data
@TableName("ds_workflow")
public class DsWorkflow {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** 业务流程名称 */
    private String name;
    
    /** 父级ID */
    private Long parentId;
    
    /** 描述 */
    private String description;
    
    /** 排序 */
    private Integer sortOrder;
    
    /** 创建人 */
    private Long createdBy;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

