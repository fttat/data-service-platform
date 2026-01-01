# 🚀 数据服务平台 (Data Service Platform)

一站式企业级数据 API 服务平台，支持 **68+ 种数据源**，通过可视化配置快速生成 RESTful API，实现数据资产的统一管理与服务化。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Java](https://img.shields.io/badge/Java-21-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-green.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)

## ✨ 核心特性

### 📊 多数据源支持
- **关系型数据库**: MySQL、PostgreSQL、Oracle、SQL Server、DB2、达梦、人大金仓等
- **大数据组件**: Hive、Spark、Presto、Trino、ClickHouse、Doris、StarRocks
- **NoSQL**: MongoDB、Redis、Elasticsearch、Cassandra、HBase
- **消息队列**: Kafka、RabbitMQ、RocketMQ、ActiveMQ、Pulsar
- **时序数据库**: InfluxDB、TDengine、IoTDB
- **向量数据库**: Milvus、Qdrant
- **数据湖**: Iceberg、Hudi、Paimon
- **云服务**: MaxCompute、阿里云SLS、Amazon DynamoDB/SQS/Redshift

### 🔧 API 管理
- **向导式创建**: 通过可视化界面快速创建数据 API
- **两种模式**: 支持表格模式（可视化配置）和 SQL 模式（自定义查询）
- **参数配置**: 灵活的请求参数、过滤条件、排序规则配置
- **版本管理**: API 版本控制与历史版本回溯
- **在线调试**: 内置 API 调试工具，实时测试接口

### 🛡️ 安全与权限
- **JWT 认证**: 基于 JWT 的用户认证机制
- **RBAC 权限**: 角色-权限-资源细粒度访问控制
- **应用授权**: 基于 AppKey/AppSecret 的 API 调用授权
- **调用日志**: 完整的 API 调用日志记录与审计

### 📈 运维监控
- **调用统计**: API 调用次数、响应时间、成功率统计
- **仪表盘**: 可视化监控大盘，一目了然
- **日志追踪**: 详细的请求响应日志，便于问题排查

## 🏗️ 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                        前端 (React + TypeScript)              │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│  │  Vite   │ │  Antd   │ │ Zustand │ │ Axios   │ │ ECharts ││
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘│
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   后端 (Spring Boot 3.2)                      │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│  │Security │ │MyBatis+ │ │  Redis  │ │ 动态驱动 │ │ JWT Auth││
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘│
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        数据层                                 │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│  │  MySQL  │ │  Redis  │ │ 68+ 数据源│ │ 动态JAR │ │ 连接池  ││
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘│
└─────────────────────────────────────────────────────────────┘
```

## 📦 快速开始

### 环境要求
- JDK 21+
- Node.js 18+
- Docker & Docker Compose (推荐)

### 方式一：Docker 一键部署（推荐）

```bash
# 1. 克隆项目
git clone https://github.com/your-username/data-service-platform.git
cd data-service-platform

# 2. 启动基础服务 (MySQL + Redis + PostgreSQL)
cd docker
docker-compose up -d

# 3. 等待服务就绪
docker-compose ps

# 4. 打包并运行应用
cd ..
./build.sh
java -jar backend/target/data-service-platform.jar
```

### 方式二：开发模式

```bash
# 1. 启动基础服务
cd docker && docker-compose up -d && cd ..

# 2. 启动后端 (端口 8080)
cd backend
mvn spring-boot:run

# 3. 启动前端 (端口 5173)
cd frontend
npm install
npm run dev
```

### 访问地址
- 前端界面: http://localhost:8080 (生产) 或 http://localhost:5173 (开发)
- API 文档: http://localhost:8080/api/doc.html
- 默认账号: `admin` / `admin123`

## 📁 项目结构

```
data-service-platform/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── api/             # API 接口定义
│   │   ├── components/      # 通用组件
│   │   ├── pages/           # 页面组件
│   │   │   ├── dataservice/ # 数据服务管理
│   │   │   ├── datasource/  # 数据源管理
│   │   │   ├── system/      # 系统管理
│   │   │   └── permission/  # 权限管理
│   │   ├── store/           # 状态管理 (Zustand)
│   │   └── utils/           # 工具函数
│   └── package.json
├── backend/                  # 后端项目
│   ├── src/main/java/com/dsp/
│   │   ├── controller/      # REST 控制器
│   │   ├── service/         # 业务逻辑层
│   │   ├── mapper/          # 数据访问层
│   │   ├── entity/          # 实体类
│   │   ├── config/          # 配置类
│   │   ├── security/        # 安全认证
│   │   └── util/            # 工具类
│   ├── lib/
│   │   ├── drivers/         # 68+ 数据库驱动 JAR
│   │   └── drivers.json     # 驱动配置文件
│   └── pom.xml
├── docker/                   # Docker 配置
│   ├── docker-compose.yml   # 容器编排
│   ├── init/                # MySQL 初始化脚本
│   └── init-pg/             # PostgreSQL 初始化脚本
├── build.sh                  # 一键打包脚本
└── README.md
```

## 🎯 功能模块

### 1. 仪表盘 Dashboard
- 数据源连接状态监控
- API 调用量趋势图
- 今日/本周/本月调用统计
- 热门 API 排行榜

### 2. 数据源管理
| 功能 | 说明 |
|------|------|
| 新建数据源 | 支持 68+ 种数据源类型，动态表单配置 |
| 连接测试 | 实时测试数据源连接状态 |
| 元数据同步 | 自动获取表结构、字段信息 |
| 数据预览 | 在线预览数据表内容 |

### 3. 工作流管理
- 创建工作流分组，归类管理 API
- 支持工作流级别的权限控制
- 批量操作 API

### 4. API 管理
| 功能 | 说明 |
|------|------|
| 表格模式 | 可视化选择表、字段、过滤条件，零代码生成 API |
| SQL 模式 | 支持自定义 SQL，灵活处理复杂查询 |
| 参数配置 | 支持路径参数、查询参数、请求体参数 |
| 分页排序 | 内置分页支持，自定义排序规则 |
| 版本管理 | API 版本迭代，历史版本可回溯 |
| 在线调试 | 内置调试工具，实时测试 API |
| 发布/下线 | API 生命周期管理 |

### 5. 应用管理
- 创建应用获取 AppKey/AppSecret
- 为应用授权可访问的 API
- 应用级别的调用量限制

### 6. 系统管理
- **用户管理**: 用户增删改查、状态管理
- **角色管理**: 角色定义、权限分配
- **部门管理**: 组织架构树形管理
- **菜单管理**: 动态菜单配置
- **字典管理**: 系统字典维护
- **系统配置**: 全局参数配置

## 🔌 支持的数据源

<details>
<summary>点击展开完整数据源列表 (68+)</summary>

#### 关系型数据库
- MySQL、MariaDB
- PostgreSQL
- Oracle
- SQL Server
- DB2
- SQLite
- H2
- 达梦 (DM)
- 人大金仓 (KingBase)
- 华为 GaussDB
- OceanBase

#### 分析型数据库
- ClickHouse
- Apache Doris
- StarRocks
- Apache Kylin
- SelectDB Cloud
- Databend

#### 大数据生态
- Apache Hive
- Apache Spark SQL
- Presto
- Trino
- MaxCompute (ODPS)
- Apache Druid

#### NoSQL 数据库
- MongoDB
- Redis
- Elasticsearch
- Apache Cassandra
- Apache HBase
- Neo4j

#### 消息队列
- Apache Kafka
- RabbitMQ
- Apache RocketMQ
- ActiveMQ
- Apache Pulsar
- Amazon SQS

#### 时序数据库
- InfluxDB
- TDengine
- Apache IoTDB

#### 向量数据库
- Milvus
- Qdrant

#### 数据湖
- Apache Iceberg
- Apache Hudi
- Apache Paimon

#### 云服务
- 阿里云 MaxCompute
- 阿里云 SLS (日志服务)
- 阿里云 TableStore
- Amazon DynamoDB
- Amazon SQS
- Amazon Redshift
- Google Firestore
- Google Sheets

#### 其他
- HTTP/REST API
- GraphQL
- JDBC 通用连接
- 文件数据源

</details>

## 🔐 API 调用示例

### 获取 Token
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 调用数据 API
```bash
# GET 请求
curl http://localhost:8080/api/ds-api/1/invoke?pageNum=1&pageSize=10 \
  -H "Authorization: Bearer <your-token>"

# POST 请求带参数
curl -X POST http://localhost:8080/api/ds-api/2/invoke \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{"userId": 1, "status": "active"}'
```

## 📸 界面预览

### 仪表盘
![Dashboard](docs/screenshots/dashboard.png)

### 数据源管理
![Datasource](docs/screenshots/datasource.png)

### API 创建
![API Create](docs/screenshots/api-create.png)

### API 调试
![API Debug](docs/screenshots/api-debug.png)

## 🛠️ 配置说明

### 数据库配置 (application.yml)
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3307/data_service_platform
    username: dsp_user
    password: dsp123456
  data:
    redis:
      host: localhost
      port: 6380
```

### 驱动配置 (lib/drivers.json)
驱动配置文件定义了各数据源的连接参数、驱动类、JAR 文件等信息。支持动态加载，无需重启即可添加新数据源类型。

## 🤝 贡献指南

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

## 📄 开源协议

本项目采用 [MIT License](LICENSE) 开源协议。

## 🙏 致谢

- [Spring Boot](https://spring.io/projects/spring-boot)
- [React](https://reactjs.org/)
- [Ant Design](https://ant.design/)
- [MyBatis-Plus](https://baomidou.com/)

---

<p align="center">
  如果这个项目对你有帮助，请给一个 ⭐ Star 支持一下！
</p>

