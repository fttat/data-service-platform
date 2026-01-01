# 动态驱动加载功能说明

## 概述

本系统实现了动态JDBC驱动加载功能,可以根据选择的数据源类型自动加载对应的驱动JAR包,无需将所有驱动打包到应用中。

## 架构设计

### 核心组件

1. **DriverConfig** (`com.dsp.config.DriverConfig`)
   - 从 `lib/drivers.json` 加载驱动配置
   - 提供驱动信息查询接口
   - 在应用启动时自动初始化

2. **DynamicDriverLoader** (`com.dsp.util.DynamicDriverLoader`)
   - 动态加载指定的JAR文件
   - 创建独立的ClassLoader避免类冲突
   - 缓存已加载的驱动实例
   - 提供DriverShim包装类解决ClassLoader隔离问题

3. **DatasourceServiceImpl** (`com.dsp.service.impl.DatasourceServiceImpl`)
   - 在测试连接前自动加载对应驱动
   - 支持从配置文件读取URL模式
   - 向后兼容硬编码的数据库类型

## 配置文件

### drivers.json 格式

```json
{
  "drivers": [
    {
      "type": "MySQL",
      "driverClass": "com.mysql.cj.jdbc.Driver",
      "urlPattern": "jdbc:mysql://{host}:{port}/{database}?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false",
      "defaultPort": 3306,
      "jarFile": "mysql-connector-j-8.0.33.jar",
      "downloadUrl": "https://maven.aliyun.com/repository/public/com/mysql/mysql-connector-j/8.0.33/mysql-connector-j-8.0.33.jar",
      "connectionType": "database"
    }
  ]
}
```

### 字段说明

- `type`: 数据源类型名称(大小写不敏感)
- `driverClass`: JDBC驱动类全限定名
- `urlPattern`: JDBC URL模板,支持占位符 `{host}`, `{port}`, `{database}`
- `defaultPort`: 默认端口号
- `jarFile`: 驱动JAR文件名(放在 `lib/drivers/` 目录下)
- `downloadUrl`: 驱动下载地址(可选)
- `connectionType`: 连接类型(database/nosql/mq等)

## 使用方法

### 1. 添加新的数据源驱动

1. 下载驱动JAR文件到 `lib/drivers/` 目录
2. 在 `lib/drivers.json` 中添加驱动配置
3. 重启应用或调用 `DriverConfig.init()` 重新加载配置

### 2. 测试数据源连接

系统会自动:
1. 根据数据源类型查找驱动配置
2. 加载对应的JAR文件
3. 注册驱动到DriverManager
4. 建立数据库连接

```java
// 示例代码
DsDatasource datasource = new DsDatasource();
datasource.setType("MySQL");
datasource.setHost("localhost");
datasource.setPort(3306);
datasource.setDatabaseName("test");
datasource.setUsername("root");
datasource.setPassword("password");

boolean success = datasourceService.testConnection(datasource);
```

### 3. 前端集成

前端可以通过API获取可用的驱动类型:

```typescript
import { getDriverTypes } from '@/api/datasource'

const types = await getDriverTypes()
// 返回: [{ label, value, category, defaultPort, hasDriver, driverAvailable }]
```

## 目录结构

```
data-service-platform/backend/
├── lib/
│   ├── drivers.json          # 驱动配置文件
│   └── drivers/              # 驱动JAR文件目录
│       ├── mysql-connector-j-8.0.33.jar
│       ├── postgresql-42.6.0.jar
│       ├── clickhouse-jdbc-0.5.0.jar
│       └── ...
├── src/main/java/com/dsp/
│   ├── config/
│   │   └── DriverConfig.java           # 驱动配置加载器
│   ├── util/
│   │   └── DynamicDriverLoader.java    # 动态驱动加载器
│   └── service/impl/
│       └── DatasourceServiceImpl.java  # 数据源服务实现
```

## 已支持的数据源

### 关系型数据库
- MySQL, PostgreSQL, Oracle, SQL Server, DB2, MariaDB

### OLAP数据库
- ClickHouse, Doris, StarRocks, Kylin

### 大数据
- Hive, Spark, Presto, Trino, Phoenix, MaxCompute

### 国产数据库
- 达梦(DM), 人大金仓(KingBase), GaussDB, OceanBase

### 时序数据库
- TDengine, IoTDB, Lindorm, InfluxDB

### NoSQL
- MongoDB, Redis, Elasticsearch, Neo4j, Milvus, Cassandra, HBase

### 消息队列
- Kafka, Pulsar, RabbitMQ, RocketMQ, ActiveMQ

### 云数据库
- BigQuery, Redshift, Tablestore

## 注意事项

1. **JAR文件位置**: 所有驱动JAR必须放在 `lib/drivers/` 目录下
2. **配置文件**: `drivers.json` 必须放在 `lib/` 目录下
3. **类加载器隔离**: 每个JAR使用独立的ClassLoader,避免版本冲突
4. **驱动缓存**: 已加载的驱动会被缓存,提高性能
5. **向后兼容**: 如果配置文件中没有某个类型,会回退到硬编码的配置

## 故障排查

### 驱动加载失败

1. 检查JAR文件是否存在于 `lib/drivers/` 目录
2. 检查 `drivers.json` 中的配置是否正确
3. 查看日志中的错误信息
4. 确认驱动类名是否正确

### 连接测试失败

1. 确认驱动已正确加载
2. 检查JDBC URL格式是否正确
3. 验证数据库服务器是否可访问
4. 检查用户名密码是否正确

## 性能优化

1. **驱动缓存**: 已加载的驱动会被缓存,避免重复加载
2. **ClassLoader复用**: 相同JAR文件共享ClassLoader
3. **延迟加载**: 只在需要时才加载驱动

## 扩展性

添加新数据源类型只需:
1. 下载驱动JAR到 `lib/drivers/`
2. 在 `drivers.json` 添加配置
3. 无需修改代码,无需重新编译

