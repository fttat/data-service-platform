# 动态表单配置指南

## 功能概述

系统支持根据不同的数据源类型动态显示不同的配置表单字段。每个数据源类型可以定义自己特有的配置项，前端会自动渲染对应的表单控件。

## 配置方式

### 1. 后端配置 (drivers.json)

在 `backend/lib/drivers.json` 中为每个数据源类型配置 `formFields` 数组：

```json
{
  "type": "MySQL",
  "label": "MySQL",
  "icon": "🐬",
  "category": "relational",
  "connectionType": "database",
  "driverClass": "com.mysql.cj.jdbc.Driver",
  "urlPattern": "jdbc:mysql://{host}:{port}/{database}?...",
  "defaultPort": 3306,
  "jarFile": "mysql-connector-java-8.0.33.jar",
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
```

### 2. 字段类型说明

支持的字段类型：

- **text**: 文本输入框
- **password**: 密码输入框
- **number**: 数字输入框
- **select**: 下拉选择框
- **textarea**: 多行文本框

### 3. 字段属性

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 字段名称，用于表单提交 |
| label | string | 是 | 字段标签，显示在表单上 |
| type | string | 是 | 字段类型 (text/password/number/select/textarea) |
| required | boolean | 否 | 是否必填，默认false |
| placeholder | string | 否 | 占位符文本 |
| defaultValue | string | 否 | 默认值 |
| options | array | 否 | 选项列表（仅select类型需要） |

## 已配置的数据源示例

### MySQL
- **useSSL**: 是否使用SSL连接（下拉选择）

### PostgreSQL
- **schema**: Schema名称（文本输入，默认public）

### Oracle
- **connectionType**: 连接方式（下拉选择：SID/Service Name）

### ClickHouse
- **cluster**: 集群名称（文本输入）

### MongoDB
- **authDatabase**: 认证数据库（文本输入，默认admin）
- **replicaSet**: 副本集名称（文本输入）

### Redis
- **database**: 数据库索引（数字输入，0-15）
- **timeout**: 超时时间（数字输入，毫秒）

### Kafka
- **groupId**: 消费者组ID（文本输入）
- **securityProtocol**: 安全协议（下拉选择：PLAINTEXT/SSL/SASL_PLAINTEXT/SASL_SSL）

### Presto/Trino
- **catalog**: Catalog名称（文本输入，必填）
- **schema**: Schema名称（文本输入，默认default）

## 前端使用

### 1. 获取驱动配置

```typescript
import { getDriverConfig } from '@/api/datasource'

const config = await getDriverConfig('MySQL')
// 返回: { type, label, icon, category, defaultPort, connectionType, formFields }
```

### 2. 动态渲染表单

使用 `DynamicFormFields` 组件自动渲染配置的字段：

```tsx
import DynamicFormFields from '@/components/DynamicFormFields'

<Form>
  {/* 基础字段 */}
  <Form.Item name="host" label="主机地址">
    <Input />
  </Form.Item>
  
  {/* 动态字段 */}
  {driverConfig?.formFields && (
    <DynamicFormFields fields={driverConfig.formFields} />
  )}
</Form>
```

## 添加新数据源的动态字段

### 步骤1: 编辑 drivers.json

在对应数据源配置中添加 `formFields` 数组：

```json
{
  "type": "YourDatabase",
  "label": "Your Database",
  "icon": "🔧",
  "category": "database",
  "connectionType": "database",
  "formFields": [
    {
      "name": "customField",
      "label": "自定义字段",
      "type": "text",
      "required": true,
      "placeholder": "请输入自定义字段",
      "defaultValue": ""
    }
  ]
}
```

### 步骤2: 重启后端服务

配置会在应用启动时自动加载。

### 步骤3: 前端自动适配

前端会自动从后端获取配置并渲染对应的表单字段，无需修改前端代码。

## 高级用法

### 条件显示字段

可以通过 `category` 或 `connectionType` 来控制某些字段的显示：

```tsx
// 只在数据库类型显示用户名密码
{driverConfig?.connectionType === 'database' && (
  <>
    <Form.Item name="username" label="用户名">
      <Input />
    </Form.Item>
    <Form.Item name="password" label="密码">
      <Input.Password />
    </Form.Item>
  </>
)}
```

### 字段验证

可以在 `formFields` 中添加验证规则：

```json
{
  "name": "port",
  "label": "端口",
  "type": "number",
  "required": true,
  "placeholder": "1-65535",
  "validation": {
    "min": 1,
    "max": 65535
  }
}
```

## 注意事项

1. **字段名称唯一性**: 确保 `name` 在同一数据源配置中唯一
2. **默认值类型**: `defaultValue` 应该是字符串类型，组件会自动转换
3. **选项格式**: select类型的options必须包含label和value
4. **必填验证**: required字段会自动添加表单验证规则
5. **配置热更新**: 修改drivers.json后需要重启后端服务

## 最佳实践

1. **合理分组**: 使用Divider组件将相关字段分组
2. **清晰标签**: 使用简洁明了的字段标签
3. **有用的占位符**: 提供示例值作为占位符
4. **合理默认值**: 为常用配置提供合理的默认值
5. **适当验证**: 只对关键字段添加必填验证

