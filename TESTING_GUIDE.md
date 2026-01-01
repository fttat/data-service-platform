# 动态表单功能测试指南

## 启动服务

### 后端
```bash
cd backend
mvn spring-boot:run
```
- 访问地址: http://localhost:8080/api
- API文档: http://localhost:8080/api/doc.html

### 前端
```bash
cd frontend
npm run dev
```
- 访问地址: http://localhost:3001

## 测试步骤

### 1. 登录系统
- 用户名: admin
- 密码: 123456

### 2. 进入数据源管理
点击左侧菜单 "数据源管理"

### 3. 测试动态表单

#### 测试MySQL
1. 点击"新增"按钮
2. 选择数据源类型: MySQL
3. 观察表单变化:
   - 应该显示基础字段(主机、端口、数据库名、用户名、密码)
   - 应该显示MySQL特有字段: "使用SSL"下拉选择框

#### 测试PostgreSQL
1. 选择数据源类型: PostgreSQL
2. 观察表单变化:
   - 应该显示基础字段
   - 应该显示PostgreSQL特有字段: "Schema"文本输入框(默认值: public)

#### 测试Oracle
1. 选择数据源类型: Oracle
2. 观察表单变化:
   - 应该显示基础字段
   - 应该显示Oracle特有字段: "连接方式"下拉选择框(SID/Service Name)

#### 测试ClickHouse
1. 选择数据源类型: ClickHouse
2. 观察表单变化:
   - 应该显示基础字段
   - 应该显示ClickHouse特有字段: "集群名称"文本输入框

#### 测试MongoDB
1. 选择数据源类型: MongoDB
2. 观察表单变化:
   - 应该显示基础字段(主机、端口、数据库名)
   - 不应该显示用户名密码(NoSQL类型)
   - 应该显示MongoDB特有字段:
     - "认证数据库"文本输入框(默认值: admin)
     - "副本集名称"文本输入框

#### 测试Redis
1. 选择数据源类型: Redis
2. 观察表单变化:
   - 应该显示基础字段(主机、端口)
   - 不应该显示数据库名和用户名密码
   - 应该显示Redis特有字段:
     - "数据库索引"数字输入框(默认值: 0)
     - "超时时间(ms)"数字输入框(默认值: 3000)

#### 测试Kafka
1. 选择数据源类型: Kafka
2. 观察表单变化:
   - 应该显示基础字段(Broker地址、端口)
   - 不应该显示数据库名和用户名密码
   - 应该显示Kafka特有字段:
     - "消费者组ID"文本输入框
     - "安全协议"下拉选择框(PLAINTEXT/SSL/SASL_PLAINTEXT/SASL_SSL)

#### 测试Presto/Trino
1. 选择数据源类型: Presto 或 Trino
2. 观察表单变化:
   - 应该显示基础字段
   - 应该显示特有字段:
     - "Catalog"文本输入框(必填)
     - "Schema"文本输入框(默认值: default)

## 验证点

### 1. 字段动态显示
- ✅ 切换数据源类型时，表单字段应该动态变化
- ✅ 不同类型的数据源显示不同的特有字段
- ✅ NoSQL和MQ类型不显示用户名密码

### 2. 默认值填充
- ✅ 切换数据源类型时，端口号自动填充默认值
- ✅ 特有字段的默认值正确填充

### 3. 字段类型
- ✅ 文本输入框正常显示和输入
- ✅ 数字输入框只能输入数字
- ✅ 下拉选择框显示正确的选项
- ✅ 必填字段有验证提示

### 4. 表单提交
- ✅ 填写完整信息后可以成功提交
- ✅ 必填字段未填写时有错误提示
- ✅ 提交的数据包含所有字段(包括动态字段)

## API测试

### 获取驱动类型列表
```bash
curl http://localhost:8080/api/driver/types
```

### 获取指定类型的配置
```bash
curl http://localhost:8080/api/driver/config/MySQL
curl http://localhost:8080/api/driver/config/PostgreSQL
curl http://localhost:8080/api/driver/config/MongoDB
```

## 预期结果

### 驱动类型列表响应示例
```json
{
  "code": 200,
  "data": [
    {
      "label": "MySQL",
      "value": "MySQL",
      "category": "relational",
      "icon": "🐬",
      "defaultPort": 3306,
      "hasDriver": true,
      "driverAvailable": false
    }
  ]
}
```

### 驱动配置响应示例
```json
{
  "code": 200,
  "data": {
    "type": "MySQL",
    "label": "MySQL",
    "icon": "🐬",
    "category": "relational",
    "defaultPort": 3306,
    "connectionType": "database",
    "formFields": [
      {
        "name": "useSSL",
        "label": "使用SSL",
        "type": "select",
        "required": false,
        "placeholder": "是否使用SSL连接",
        "defaultValue": "false",
        "options": [
          {"label": "是", "value": "true"},
          {"label": "否", "value": "false"}
        ]
      }
    ]
  }
}
```

## 故障排查

### 403错误
- 确认SecurityConfig已配置 `.anyRequest().permitAll()`
- 检查后端日志确认请求路径

### 字段不显示
- 检查浏览器控制台是否有错误
- 确认API返回的formFields数据格式正确
- 检查DynamicFormFields组件是否正确渲染

### 默认值不生效
- 检查drivers.json中的defaultValue配置
- 确认handleTypeChange函数正确设置表单值

