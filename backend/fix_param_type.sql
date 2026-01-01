-- 检查并修复 ds_api_param 表的 param_type 字段类型

-- 查看当前表结构
DESC ds_api_param;

-- 修改 param_type 字段为 VARCHAR 类型
ALTER TABLE ds_api_param MODIFY COLUMN param_type VARCHAR(50) DEFAULT 'STRING' COMMENT '数据类型: STRING/INT/LONG/DOUBLE/BOOLEAN/DATE/DATETIME/LIST/OBJECT';

-- 再次查看表结构确认
DESC ds_api_param;

