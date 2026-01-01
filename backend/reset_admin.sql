-- 重置admin用户
USE data_service_platform;

-- 删除现有admin用户
DELETE FROM sys_user WHERE username = 'admin';

-- 创建新的admin用户（密码: 123456，使用BCrypt加密）
-- BCrypt加密后的123456: $2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKBqKt4C
INSERT INTO sys_user (username, password, nickname, email, status) VALUES 
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKBqKt4C', '超级管理员', 'admin@example.com', 1);

-- 查看结果
SELECT id, username, nickname, status, created_at FROM sys_user WHERE username = 'admin';

