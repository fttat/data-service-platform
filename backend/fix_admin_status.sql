-- 修复admin用户状态
USE data_service_platform;

-- 将admin用户状态改为启用
UPDATE sys_user SET status = 1 WHERE username = 'admin';

-- 查看结果
SELECT id, username, nickname, status, created_at FROM sys_user WHERE username = 'admin';

