package com.dsp.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 数据服务API实体
 */
@Data
@TableName("ds_api")
public class DsApi {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 业务流程ID */
    private Long workflowId;

    /** 业务流程名称（非数据库字段） */
    @TableField(exist = false)
    private String workflowName;

    /** API中文名称 */
    private String name;

    /** API路径 */
    private String apiPath;

    /** 协议: HTTP/HTTPS */
    private String protocol;

    /** 请求方式: GET/POST */
    private String requestMethod;

    /** API模式: 1-向导模式 2-脚本模式 3-注册API */
    private Integer apiMode;

    /** 数据源ID */
    private Long datasourceId;

    /** 数据表名称 */
    private String tableName;

    /** SQL语句（支持MyBatis语法） */
    private String sqlContent;

    /** 返回类型 */
    private String returnType;

    /** 是否分页: 0-否 1-是 */
    private Integer isPaging;

    /** 单页条数上限 */
    private Integer pageSizeLimit;

    /** 超时时间(ms) */
    private Integer timeout;

    /** 可见范围: 1-工作空间 2-私有 */
    private Integer visibleRange;

    /** 描述 */
    private String description;

    /** 标签(逗号分隔) */
    private String tags;

    /** 状态: 0-开发中 1-已发布 2-已下线 */
    private Integer status;

    /** 当前版本号 */
    private Integer version;

    /** API调用次数 */
    @TableField(exist = false)
    private Long callCount;

    /** 创建人 */
    private Long createdBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    /** 发布时间 */
    private LocalDateTime publishedAt;
}

