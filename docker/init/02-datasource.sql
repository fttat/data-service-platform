-- 数据服务平台 - 数据源和API管理模块
USE data_service_platform;

-- =============================================
-- 数据源管理模块
-- =============================================

-- 数据源表
CREATE TABLE IF NOT EXISTS ds_datasource (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '数据源ID',
    name VARCHAR(100) NOT NULL COMMENT '数据源名称',
    type VARCHAR(50) NOT NULL COMMENT '数据源类型: MySQL/PostgreSQL/ClickHouse/Elasticsearch',
    host VARCHAR(255) NOT NULL COMMENT '主机地址',
    port INT NOT NULL COMMENT '端口',
    database_name VARCHAR(100) COMMENT '数据库名',
    username VARCHAR(100) COMMENT '用户名',
    password VARCHAR(255) COMMENT '密码(加密存储)',
    description VARCHAR(500) COMMENT '描述',
    extra_config JSON COMMENT '额外配置(JSON格式)',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-正常',
    created_by BIGINT COMMENT '创建人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据源表';

-- =============================================
-- API管理模块
-- =============================================

-- 业务线表
CREATE TABLE IF NOT EXISTS api_business_line (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL COMMENT '业务线名称',
    code VARCHAR(50) NOT NULL UNIQUE COMMENT '业务线编码',
    description VARCHAR(255) COMMENT '描述',
    status TINYINT DEFAULT 1 COMMENT '状态',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='业务线表';

-- API定义表
CREATE TABLE IF NOT EXISTS api_definition (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'API ID',
    name_cn VARCHAR(100) NOT NULL COMMENT 'API中文名称',
    name_en VARCHAR(100) NOT NULL UNIQUE COMMENT 'API英文名称',
    api_path VARCHAR(255) NOT NULL COMMENT 'API路径',
    request_method VARCHAR(10) DEFAULT 'GET' COMMENT '请求方式: GET/POST',
    business_line_id BIGINT COMMENT '业务线ID',
    datasource_id BIGINT COMMENT '数据源ID',
    sql_content TEXT COMMENT 'SQL语句',
    description VARCHAR(500) COMMENT '描述',
    is_paging TINYINT DEFAULT 1 COMMENT '是否分页: 0-否 1-是',
    status TINYINT DEFAULT 0 COMMENT '状态: 0-开发中 1-已发布 2-已下线',
    version INT DEFAULT 1 COMMENT '版本号',
    created_by BIGINT COMMENT '创建人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    published_at DATETIME COMMENT '发布时间',
    INDEX idx_name_en (name_en),
    INDEX idx_business_line (business_line_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API定义表';

-- API请求参数表
CREATE TABLE IF NOT EXISTS api_request_param (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    api_id BIGINT NOT NULL COMMENT 'API ID',
    param_name VARCHAR(100) NOT NULL COMMENT '参数名称',
    param_type VARCHAR(50) NOT NULL COMMENT '参数类型: String/Integer/Long/Boolean/Date',
    required TINYINT DEFAULT 0 COMMENT '是否必填: 0-否 1-是',
    default_value VARCHAR(255) COMMENT '默认值',
    example_value VARCHAR(255) COMMENT '示例值',
    description VARCHAR(255) COMMENT '参数描述',
    sort INT DEFAULT 0 COMMENT '排序',
    INDEX idx_api_id (api_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API请求参数表';

-- API返回参数表
CREATE TABLE IF NOT EXISTS api_response_param (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    api_id BIGINT NOT NULL COMMENT 'API ID',
    param_name VARCHAR(100) NOT NULL COMMENT '参数名称',
    param_type VARCHAR(50) NOT NULL COMMENT '参数类型',
    example_value VARCHAR(255) COMMENT '示例值',
    description VARCHAR(255) COMMENT '参数描述',
    sort INT DEFAULT 0 COMMENT '排序',
    INDEX idx_api_id (api_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API返回参数表';

-- =============================================
-- API监控模块
-- =============================================

-- API调用日志表
CREATE TABLE IF NOT EXISTS api_call_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    api_id BIGINT COMMENT 'API ID',
    api_path VARCHAR(255) COMMENT 'API路径',
    request_params TEXT COMMENT '请求参数',
    response_code INT COMMENT '响应码',
    response_time BIGINT COMMENT '响应时间(ms)',
    client_ip VARCHAR(50) COMMENT '客户端IP',
    user_agent VARCHAR(255) COMMENT 'User-Agent',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-失败 1-成功',
    error_message TEXT COMMENT '错误信息',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_api_id (api_id),
    INDEX idx_created_at (created_at),
    INDEX idx_api_path (api_path)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API调用日志表';

-- API统计表(按天汇总)
CREATE TABLE IF NOT EXISTS api_statistics_daily (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    api_id BIGINT NOT NULL COMMENT 'API ID',
    stat_date DATE NOT NULL COMMENT '统计日期',
    total_calls BIGINT DEFAULT 0 COMMENT '总调用次数',
    success_calls BIGINT DEFAULT 0 COMMENT '成功次数',
    fail_calls BIGINT DEFAULT 0 COMMENT '失败次数',
    avg_response_time BIGINT DEFAULT 0 COMMENT '平均响应时间(ms)',
    max_response_time BIGINT DEFAULT 0 COMMENT '最大响应时间(ms)',
    min_response_time BIGINT DEFAULT 0 COMMENT '最小响应时间(ms)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_api_date (api_id, stat_date),
    INDEX idx_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API统计表(按天)';

-- 定时任务表
CREATE TABLE IF NOT EXISTS sys_job (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL COMMENT '任务名称',
    job_group VARCHAR(50) DEFAULT 'DEFAULT' COMMENT '任务组',
    cron_expression VARCHAR(100) NOT NULL COMMENT 'Cron表达式',
    invoke_target VARCHAR(255) NOT NULL COMMENT '调用目标',
    misfire_policy TINYINT DEFAULT 1 COMMENT '执行策略',
    concurrent TINYINT DEFAULT 0 COMMENT '是否并发: 0-否 1-是',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-暂停 1-正常',
    remark VARCHAR(255) COMMENT '备注',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='定时任务表';

