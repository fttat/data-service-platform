-- 数据服务平台 - 初始化数据
USE data_service_platform;

-- =============================================
-- 初始化部门数据
-- =============================================
INSERT INTO sys_dept (id, name, parent_id, sort, leader, status) VALUES
(1, '总公司', 0, 1, '管理员', 1),
(2, '技术部', 1, 1, '张三', 1),
(3, '市场部', 1, 2, '李四', 1),
(4, '运营部', 1, 3, '王五', 1);

-- =============================================
-- 初始化角色数据
-- =============================================
INSERT INTO sys_role (id, name, code, description, status) VALUES
(1, '超级管理员', 'SUPER_ADMIN', '拥有所有权限', 1),
(2, '系统管理员', 'ADMIN', '系统管理权限', 1),
(3, 'API开发者', 'API_DEVELOPER', 'API开发和管理权限', 1),
(4, '普通用户', 'USER', '基础查看权限', 1);

-- =============================================
-- 初始化用户数据 (密码: 123456 使用BCrypt加密)
-- =============================================
INSERT INTO sys_user (id, username, password, nickname, email, gender, status, dept_id) VALUES
(1, 'admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', '超级管理员', 'admin@example.com', 1, 1, 1),
(2, 'developer', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', '开发者', 'dev@example.com', 1, 1, 2),
(3, 'user', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', '普通用户', 'user@example.com', 2, 1, 3);

-- 用户角色关联
INSERT INTO sys_user_role (user_id, role_id) VALUES
(1, 1), (2, 3), (3, 4);

-- =============================================
-- 初始化菜单数据
-- =============================================
INSERT INTO sys_menu (id, name, parent_id, path, component, icon, sort, type, permission, visible, status) VALUES
-- 一级菜单
(1, '数据源管理', 0, '/datasource', 'Layout', 'DatabaseOutlined', 1, 1, NULL, 1, 1),
(2, 'API管理', 0, '/api', 'Layout', 'ApiOutlined', 2, 1, NULL, 1, 1),
(3, 'API监控', 0, '/monitor', 'Layout', 'DashboardOutlined', 3, 1, NULL, 1, 1),
(4, '权限管理', 0, '/permission', 'Layout', 'SafetyOutlined', 4, 1, NULL, 1, 1),
(5, '系统设置', 0, '/system', 'Layout', 'SettingOutlined', 5, 1, NULL, 1, 1),

-- 数据源管理子菜单
(11, '数据源列表', 1, '/datasource/list', 'datasource/List', NULL, 1, 2, 'datasource:list', 1, 1),

-- API管理子菜单
(21, 'API列表', 2, '/api/list', 'api/List', NULL, 1, 2, 'api:list', 1, 1),
(22, '业务线管理', 2, '/api/business', 'api/Business', NULL, 2, 2, 'api:business', 1, 1),

-- API监控子菜单
(31, '监控大盘', 3, '/monitor/dashboard', 'monitor/Dashboard', NULL, 1, 2, 'monitor:dashboard', 1, 1),
(32, 'API统计', 3, '/monitor/statistics', 'monitor/Statistics', NULL, 2, 2, 'monitor:statistics', 1, 1),
(33, '调用日志', 3, '/monitor/logs', 'monitor/Logs', NULL, 3, 2, 'monitor:logs', 1, 1),

-- 权限管理子菜单
(41, '用户管理', 4, '/permission/user', 'permission/User', NULL, 1, 2, 'permission:user', 1, 1),
(42, '角色管理', 4, '/permission/role', 'permission/Role', NULL, 2, 2, 'permission:role', 1, 1),
(43, '部门管理', 4, '/permission/dept', 'permission/Dept', NULL, 3, 2, 'permission:dept', 1, 1),

-- 系统设置子菜单
(51, '菜单管理', 5, '/system/menu', 'system/Menu', NULL, 1, 2, 'system:menu', 1, 1),
(52, '字典管理', 5, '/system/dict', 'system/Dict', NULL, 2, 2, 'system:dict', 1, 1),
(53, '参数设置', 5, '/system/config', 'system/Config', NULL, 3, 2, 'system:config', 1, 1),
(54, '操作日志', 5, '/system/log', 'system/Log', NULL, 4, 2, 'system:log', 1, 1),
(55, '登录日志', 5, '/system/login-log', 'system/LoginLog', NULL, 5, 2, 'system:loginlog', 1, 1);

-- 角色菜单关联 (超级管理员拥有所有菜单)
INSERT INTO sys_role_menu (role_id, menu_id)
SELECT 1, id FROM sys_menu;

-- =============================================
-- 初始化字典数据
-- =============================================
INSERT INTO sys_dict_type (id, name, code, status, remark) VALUES
(1, '数据源类型', 'datasource_type', 1, '支持的数据源类型'),
(2, '性别', 'gender', 1, '用户性别'),
(3, 'API状态', 'api_status', 1, 'API发布状态'),
(4, '请求方式', 'request_method', 1, 'HTTP请求方式'),
(5, '参数类型', 'param_type', 1, 'API参数类型');

INSERT INTO sys_dict_data (type_code, label, value, sort, status) VALUES
-- 数据源类型
('datasource_type', 'MySQL', 'MySQL', 1, 1),
('datasource_type', 'PostgreSQL', 'PostgreSQL', 2, 1),
('datasource_type', 'ClickHouse', 'ClickHouse', 3, 1),
('datasource_type', 'Elasticsearch', 'Elasticsearch', 4, 1),
('datasource_type', 'Oracle', 'Oracle', 5, 1),
-- 性别
('gender', '未知', '0', 1, 1),
('gender', '男', '1', 2, 1),
('gender', '女', '2', 3, 1),
-- API状态
('api_status', '开发中', '0', 1, 1),
('api_status', '已发布', '1', 2, 1),
('api_status', '已下线', '2', 3, 1),
-- 请求方式
('request_method', 'GET', 'GET', 1, 1),
('request_method', 'POST', 'POST', 2, 1),
-- 参数类型
('param_type', 'String', 'String', 1, 1),
('param_type', 'Integer', 'Integer', 2, 1),
('param_type', 'Long', 'Long', 3, 1),
('param_type', 'Boolean', 'Boolean', 4, 1),
('param_type', 'Date', 'Date', 5, 1),
('param_type', 'Double', 'Double', 6, 1);

-- =============================================
-- 初始化业务线数据
-- =============================================
INSERT INTO api_business_line (id, name, code, description, status) VALUES
(1, '农业农村大数据中心', 'AGRI_DATA_CENTER', '农业农村大数据中心业务线', 1),
(2, '乡村振兴', 'RURAL_REVITALIZATION', '乡村振兴相关业务', 1),
(3, '智慧农业', 'SMART_AGRICULTURE', '智慧农业相关业务', 1);

-- =============================================
-- 初始化示例数据源
-- =============================================
INSERT INTO ds_datasource (id, name, type, host, port, database_name, username, password, description, status, created_by) VALUES
(1, '本地MySQL', 'MySQL', 'localhost', 3306, 'test_db', 'root', 'encrypted_password', '本地测试MySQL数据库', 1, 1),
(2, '生产ClickHouse', 'ClickHouse', '192.168.1.100', 8123, 'analytics', 'default', 'encrypted_password', '生产环境ClickHouse', 1, 1);

-- =============================================
-- 初始化系统参数
-- =============================================
INSERT INTO sys_config (name, config_key, config_value, remark) VALUES
('系统名称', 'sys.name', '数据服务平台', '系统显示名称'),
('API基础路径', 'api.base.path', '/dataservice/api/v1', 'API统一前缀'),
('分页默认大小', 'page.default.size', '10', '列表分页默认条数'),
('Token过期时间', 'token.expire.hours', '24', 'JWT Token过期时间(小时)');

