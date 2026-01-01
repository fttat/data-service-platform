package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * API参数实体（请求参数和返回字段）
 */
@Data
@TableName("ds_api_param")
public class DsApiParam {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** API ID */
    private Long apiId;

    /** 参数位置: REQUEST-请求参数 RESPONSE-返回字段 */
    private String paramPosition;

    /** 参数名称 */
    private String paramName;

    /** 数据类型: STRING/INT/LONG/DOUBLE/BOOLEAN/DATE/DATETIME/LIST/OBJECT */
    private String paramType;

    /** 是否必填: 0-否 1-是 */
    private Integer required;

    /** 是否返回(返回字段用): 0-否 1-是 */
    private Integer enabled;

    /** 默认值 */
    private String defaultValue;

    /** 示例值 */
    private String exampleValue;

    /** 描述 */
    private String description;

    /** 排序 */
    private Integer sortOrder;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

