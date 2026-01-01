-- 数据服务平台 - 数据服务模块（参考阿里云DataWorks数据服务）
USE data_service_platform;

-- =============================================
-- 数据服务模块 - 业务流程管理
-- =============================================

-- 业务流程表（用于组织管理API和函数）
CREATE TABLE IF NOT EXISTS ds_workflow (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '业务流程ID',
    name VARCHAR(100) NOT NULL COMMENT '业务流程名称',
    parent_id BIGINT DEFAULT 0 COMMENT '父级ID',
    description VARCHAR(500) COMMENT '描述',
    sort INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-正常',
    created_by BIGINT COMMENT '创建人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_parent_id (parent_id),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='业务流程表';

-- =============================================
-- 数据服务模块 - API管理
-- =============================================

-- 数据服务API表
CREATE TABLE IF NOT EXISTS ds_api (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'API ID',
    workflow_id BIGINT COMMENT '业务流程ID',
    name VARCHAR(100) NOT NULL COMMENT 'API名称',
    api_path VARCHAR(255) NOT NULL COMMENT 'API路径',
    protocol VARCHAR(10) DEFAULT 'HTTP' COMMENT '协议: HTTP/HTTPS',
    request_method VARCHAR(10) DEFAULT 'GET' COMMENT '请求方式: GET/POST',
    api_mode TINYINT DEFAULT 1 COMMENT 'API模式: 1-向导模式 2-脚本模式 3-注册API',
    datasource_id BIGINT COMMENT '数据源ID',
    table_name VARCHAR(100) COMMENT '数据表名称',
    sql_content TEXT COMMENT 'SQL语句（脚本模式）',
    return_type VARCHAR(20) DEFAULT 'JSON' COMMENT '返回类型',
    is_paging TINYINT DEFAULT 0 COMMENT '是否分页: 0-否 1-是',
    page_size_limit INT DEFAULT 2000 COMMENT '单页条数上限',
    timeout INT DEFAULT 30000 COMMENT '超时时间(ms)',
    visible_range TINYINT DEFAULT 1 COMMENT '可见范围: 1-工作空间 2-私有',
    description VARCHAR(2000) COMMENT '描述',
    tags VARCHAR(500) COMMENT '标签(逗号分隔)',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-开发中 1-已发布 2-已下线',
    version INT DEFAULT 1 COMMENT '当前版本号',
    created_by BIGINT COMMENT '创建人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    published_at DATETIME COMMENT '发布时间',
    UNIQUE KEY uk_api_path (api_path),
    INDEX idx_workflow_id (workflow_id),
    INDEX idx_datasource_id (datasource_id),
    INDEX idx_status (status),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据服务API表';

-- API参数表（请求参数和返回参数）
CREATE TABLE IF NOT EXISTS ds_api_param (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '参数ID',
    api_id BIGINT NOT NULL COMMENT 'API ID',
    param_type TINYINT NOT NULL COMMENT '参数类型: 1-请求参数 2-返回参数',
    param_name VARCHAR(100) NOT NULL COMMENT '参数名称',
    field_name VARCHAR(100) COMMENT '绑定字段名',
    data_type VARCHAR(20) NOT NULL COMMENT '数据类型: STRING/INT/LONG/FLOAT/DOUBLE/BOOLEAN',
    param_position VARCHAR(10) DEFAULT 'QUERY' COMMENT '参数位置: QUERY/BODY',
    operator VARCHAR(20) DEFAULT 'EQ' COMMENT '操作符: EQ/LIKE/IN/NOT_IN/GT/LT/GTE/LTE/NE',
    required TINYINT DEFAULT 0 COMMENT '是否必填: 0-否 1-是',
    default_value VARCHAR(500) COMMENT '默认值',
    example_value VARCHAR(500) COMMENT '示例值',
    description VARCHAR(500) COMMENT '描述',
    sort INT DEFAULT 0 COMMENT '排序',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_api_id (api_id),
    INDEX idx_param_type (param_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API参数表';

-- API排序字段表
CREATE TABLE IF NOT EXISTS ds_api_order_field (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    api_id BIGINT NOT NULL COMMENT 'API ID',
    field_name VARCHAR(100) NOT NULL COMMENT '字段名',
    order_type VARCHAR(10) DEFAULT 'ASC' COMMENT '排序方式: ASC/DESC',
    sort INT DEFAULT 0 COMMENT '优先级排序',
    INDEX idx_api_id (api_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API排序字段表';

-- API版本表
CREATE TABLE IF NOT EXISTS ds_api_version (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '版本ID',
    api_id BIGINT NOT NULL COMMENT 'API ID',
    version INT NOT NULL COMMENT '版本号',
    api_content JSON COMMENT 'API配置内容(JSON)',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-待发布 1-已发布 2-已下线',
    publish_reason VARCHAR(500) COMMENT '发布原因',
    published_by BIGINT COMMENT '发布人',
    published_at DATETIME COMMENT '发布时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_api_id (api_id),
    INDEX idx_version (version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API版本表';

-- =============================================
-- 数据服务模块 - 函数管理（过滤器）
-- =============================================

-- 函数表
CREATE TABLE IF NOT EXISTS ds_function (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '函数ID',
    workflow_id BIGINT COMMENT '业务流程ID',
    name VARCHAR(100) NOT NULL COMMENT '函数名称',
    func_type VARCHAR(20) NOT NULL COMMENT '函数类型: AVIATOR/PYTHON',
    content TEXT COMMENT '函数内容',
    description VARCHAR(500) COMMENT '描述',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-开发中 1-已发布',
    created_by BIGINT COMMENT '创建人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_workflow_id (workflow_id),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='函数表';

-- API过滤器配置表
CREATE TABLE IF NOT EXISTS ds_api_filter (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    api_id BIGINT NOT NULL COMMENT 'API ID',
    filter_type TINYINT NOT NULL COMMENT '过滤器类型: 1-前置 2-后置',
    function_id BIGINT NOT NULL COMMENT '函数ID',
    sort INT DEFAULT 0 COMMENT '执行顺序',
    INDEX idx_api_id (api_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API过滤器配置表';

-- =============================================
-- 数据服务模块 - 数据推送
-- =============================================

-- 数据推送任务表
CREATE TABLE IF NOT EXISTS ds_push_task (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '任务ID',
    name VARCHAR(100) NOT NULL COMMENT '任务名称',
    datasource_id BIGINT COMMENT '数据源ID',
    sql_content TEXT COMMENT 'SQL查询语句',
    content_type VARCHAR(20) DEFAULT 'TABLE' COMMENT '内容类型: TABLE/RICHTEXT',
    content_template TEXT COMMENT '内容模板',
    push_channel VARCHAR(50) NOT NULL COMMENT '推送渠道: DINGTALK/FEISHU/WECHAT/EMAIL/TEAMS',
    channel_config JSON COMMENT '渠道配置(webhook/邮箱等)',
    cron_expression VARCHAR(100) COMMENT 'Cron表达式',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-禁用 1-启用',
    last_execute_time DATETIME COMMENT '上次执行时间',
    next_execute_time DATETIME COMMENT '下次执行时间',
    created_by BIGINT COMMENT '创建人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据推送任务表';

-- 数据推送日志表
CREATE TABLE IF NOT EXISTS ds_push_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '日志ID',
    task_id BIGINT NOT NULL COMMENT '任务ID',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-失败 1-成功',
    push_content TEXT COMMENT '推送内容',
    result_message VARCHAR(1000) COMMENT '结果信息',
    execute_time DATETIME COMMENT '执行时间',
    duration BIGINT COMMENT '执行时长(ms)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_task_id (task_id),
    INDEX idx_execute_time (execute_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据推送日志表';

-- =============================================
-- 数据服务模块 - 应用与授权
-- =============================================

-- 应用表
CREATE TABLE IF NOT EXISTS ds_app (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '应用ID',
    name VARCHAR(100) NOT NULL COMMENT '应用名称',
    app_key VARCHAR(64) NOT NULL UNIQUE COMMENT '应用Key',
    app_secret VARCHAR(128) NOT NULL COMMENT '应用Secret',
    description VARCHAR(500) COMMENT '描述',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-正常',
    rate_limit INT DEFAULT 100 COMMENT 'QPS限制',
    created_by BIGINT COMMENT '创建人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_app_key (app_key),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='应用表';

-- 应用API授权表
CREATE TABLE IF NOT EXISTS ds_app_api_auth (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    app_id BIGINT NOT NULL COMMENT '应用ID',
    api_id BIGINT NOT NULL COMMENT 'API ID',
    expire_time DATETIME COMMENT '过期时间',
    created_by BIGINT COMMENT '授权人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_app_api (app_id, api_id),
    INDEX idx_app_id (app_id),
    INDEX idx_api_id (api_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='应用API授权表';

-- =============================================
-- 数据服务模块 - 调用日志与统计
-- =============================================

-- 数据服务API调用日志表
CREATE TABLE IF NOT EXISTS ds_api_call_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '日志ID',
    api_id BIGINT COMMENT 'API ID',
    api_path VARCHAR(255) COMMENT 'API路径',
    app_id BIGINT COMMENT '应用ID',
    app_key VARCHAR(64) COMMENT '应用Key',
    request_params TEXT COMMENT '请求参数',
    response_data TEXT COMMENT '响应数据',
    response_code INT COMMENT '响应码',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-失败 1-成功',
    error_message TEXT COMMENT '错误信息',
    duration BIGINT COMMENT '响应时间(ms)',
    client_ip VARCHAR(50) COMMENT '客户端IP',
    user_agent VARCHAR(500) COMMENT 'User-Agent',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_api_id (api_id),
    INDEX idx_app_id (app_id),
    INDEX idx_created_at (created_at),
    INDEX idx_api_path (api_path)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据服务API调用日志表';

