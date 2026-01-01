package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

/**
 * API过滤器配置实体
 */
@Data
@TableName("ds_api_filter")
public class DsApiFilter {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /** API ID */
    private Long apiId;
    
    /** 过滤器类型: 1-前置 2-后置 */
    private Integer filterType;
    
    /** 函数ID */
    private Long functionId;
    
    /** 执行顺序 */
    private Integer sort;
}

