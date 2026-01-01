-- 数据服务平台数据库初始化脚本
CREATE DATABASE IF NOT EXISTS data_service_platform DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE data_service_platform;

-- 业务流程表
CREATE TABLE IF NOT EXISTS ds_workflow (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL COMMENT '流程名称',
    parent_id BIGINT DEFAULT 0 COMMENT '父级ID',
    sort_order INT DEFAULT 0,
    description VARCHAR(500),
    created_by BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='业务流程';

-- 数据源表
CREATE TABLE IF NOT EXISTS ds_datasource (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL COMMENT 'MySQL/PostgreSQL/Oracle',
    host VARCHAR(255) NOT NULL,
    port INT NOT NULL,
    database_name VARCHAR(100),
    username VARCHAR(100),
    password VARCHAR(255),
    extra_config TEXT,
    status TINYINT DEFAULT 1,
    created_by BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='数据源';

-- API表
CREATE TABLE IF NOT EXISTS ds_api (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    workflow_id BIGINT COMMENT '业务流程ID',
    name VARCHAR(100) NOT NULL COMMENT 'API中文名称',
    name_en VARCHAR(100) COMMENT 'API英文名称',
    api_path VARCHAR(255) NOT NULL COMMENT 'API路径',
    protocol VARCHAR(20) DEFAULT 'HTTP',
    request_method VARCHAR(10) DEFAULT 'GET',
    api_mode TINYINT DEFAULT 1 COMMENT '1-向导 2-脚本 3-注册',
    sql_mode TINYINT DEFAULT 1 COMMENT '1-单表 2-多表 3-自定义',
    datasource_id BIGINT,
    table_name VARCHAR(100),
    sql_content TEXT COMMENT 'SQL语句(MyBatis语法)',
    return_type VARCHAR(20) DEFAULT 'JSON',
    is_paging TINYINT DEFAULT 1,
    page_size_limit INT DEFAULT 100,
    timeout INT DEFAULT 30000,
    visible_range TINYINT DEFAULT 1,
    description VARCHAR(2000),
    tags VARCHAR(500),
    status TINYINT DEFAULT 0 COMMENT '0-开发中 1-已发布 2-已下线',
    version INT DEFAULT 1,
    call_count BIGINT DEFAULT 0 COMMENT 'API调用次数',
    created_by BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    published_at DATETIME
) ENGINE=InnoDB COMMENT='数据服务API';

-- API参数表
CREATE TABLE IF NOT EXISTS ds_api_param (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    api_id BIGINT NOT NULL,
    param_position VARCHAR(20) NOT NULL COMMENT 'REQUEST/RESPONSE',
    param_name VARCHAR(100) NOT NULL,
    param_type VARCHAR(50) DEFAULT 'STRING',
    required TINYINT DEFAULT 0,
    enabled TINYINT DEFAULT 1 COMMENT '是否返回',
    default_value VARCHAR(255),
    example_value VARCHAR(255),
    description VARCHAR(500),
    sort_order INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='API参数';

-- API调用日志表
CREATE TABLE IF NOT EXISTS ds_api_call_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    api_id BIGINT NOT NULL,
    api_path VARCHAR(255),
    request_method VARCHAR(10),
    request_params TEXT,
    response_code INT,
    response_time INT COMMENT '响应时间ms',
    response_size BIGINT,
    error_message TEXT,
    caller_ip VARCHAR(50),
    caller_app VARCHAR(100),
    call_time DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='API调用日志';

-- API调用统计表(按天)
CREATE TABLE IF NOT EXISTS ds_api_call_stats (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    api_id BIGINT NOT NULL,
    stat_date DATE NOT NULL,
    call_count BIGINT DEFAULT 0,
    success_count BIGINT DEFAULT 0,
    fail_count BIGINT DEFAULT 0,
    avg_response_time INT DEFAULT 0,
    max_response_time INT DEFAULT 0,
    min_response_time INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_api_date (api_id, stat_date)
) ENGINE=InnoDB COMMENT='API调用统计';

-- 用户表
CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nickname VARCHAR(50),
    email VARCHAR(100),
    phone VARCHAR(20),
    avatar VARCHAR(255),
    status TINYINT DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='系统用户';

-- 初始化数据
INSERT IGNORE INTO sys_user (username, password, nickname, status) VALUES 
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', '超级管理员', 1);

INSERT IGNORE INTO ds_workflow (id, name, parent_id, sort_order) VALUES 
(1, '数据同步', 0, 1), (2, '测试', 0, 2);

INSERT IGNORE INTO ds_datasource (id, name, type, host, port, database_name, username, password, status) VALUES 
(1, 'MySQL主库', 'MySQL', 'localhost', 3306, 'data_service_platform', 'root', 'root123', 1),
(2, 'PostgreSQL', 'PostgreSQL', 'localhost', 5432, 'postgres', 'postgres', 'postgres', 1);

