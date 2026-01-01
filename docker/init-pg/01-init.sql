-- PostgreSQL 演示数据库初始化脚本

-- 创建商品表
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    stock INT DEFAULT 0,
    description TEXT,
    status INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建订单表
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    order_no VARCHAR(50) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    total_amount DECIMAL(12, 2) NOT NULL,
    status INT DEFAULT 0,
    remark TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建订单明细表
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(200),
    price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL,
    subtotal DECIMAL(12, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建客户表
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    address TEXT,
    level INT DEFAULT 1,
    points INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 插入商品数据
INSERT INTO products (name, category, price, stock, description, status) VALUES
('iPhone 15 Pro', '手机数码', 8999.00, 100, '苹果最新旗舰手机', 1),
('MacBook Pro 14', '电脑办公', 14999.00, 50, 'M3芯片专业笔记本', 1),
('AirPods Pro 2', '手机数码', 1899.00, 200, '主动降噪无线耳机', 1),
('iPad Air', '平板电脑', 4799.00, 80, '轻薄高性能平板', 1),
('Apple Watch S9', '智能穿戴', 3199.00, 120, '健康监测智能手表', 1),
('华为 Mate 60 Pro', '手机数码', 6999.00, 150, '华为旗舰智能手机', 1),
('小米14 Ultra', '手机数码', 5999.00, 180, '徕卡影像旗舰', 1),
('戴尔 XPS 15', '电脑办公', 12999.00, 40, '高端商务笔记本', 1),
('索尼 WH-1000XM5', '手机数码', 2499.00, 90, '顶级降噪耳机', 1),
('Nintendo Switch', '游戏设备', 2099.00, 200, '便携游戏主机', 1);

-- 插入客户数据
INSERT INTO customers (name, phone, email, address, level, points) VALUES
('张伟', '13800138001', 'zhangwei@example.com', '北京市朝阳区建国路88号', 3, 5000),
('李娜', '13800138002', 'lina@example.com', '上海市浦东新区陆家嘴', 2, 2500),
('王强', '13800138003', 'wangqiang@example.com', '广州市天河区珠江新城', 3, 8000),
('刘洋', '13800138004', 'liuyang@example.com', '深圳市南山区科技园', 1, 500),
('陈静', '13800138005', 'chenjing@example.com', '杭州市西湖区文三路', 2, 3200);

-- 插入订单数据
INSERT INTO orders (order_no, user_id, total_amount, status, remark) VALUES
('ORD202401001', 1, 10898.00, 2, '已完成'),
('ORD202401002', 2, 14999.00, 2, '已完成'),
('ORD202401003', 3, 8998.00, 1, '已发货'),
('ORD202401004', 1, 3199.00, 1, '已发货'),
('ORD202401005', 4, 6999.00, 0, '待发货'),
('ORD202401006', 5, 2099.00, 0, '待发货');

-- 插入订单明细
INSERT INTO order_items (order_id, product_id, product_name, price, quantity, subtotal) VALUES
(1, 1, 'iPhone 15 Pro', 8999.00, 1, 8999.00),
(1, 3, 'AirPods Pro 2', 1899.00, 1, 1899.00),
(2, 2, 'MacBook Pro 14', 14999.00, 1, 14999.00),
(3, 1, 'iPhone 15 Pro', 8999.00, 1, 8999.00),
(4, 5, 'Apple Watch S9', 3199.00, 1, 3199.00),
(5, 6, '华为 Mate 60 Pro', 6999.00, 1, 6999.00),
(6, 10, 'Nintendo Switch', 2099.00, 1, 2099.00);

-- 创建索引
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

