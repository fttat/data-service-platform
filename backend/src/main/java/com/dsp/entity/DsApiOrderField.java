package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

/**
 * API排序字段实体
 */
@Data
@TableName("ds_api_order_field")
public class DsApiOrderField {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** API ID */
    private Long apiId;
    
    /** 字段名 */
    private String fieldName;
    
    /** 排序方式: ASC/DESC */
    private String orderType;
    
    /** 优先级排序 */
    private Integer sort;
}

