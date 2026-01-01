@echo off
chcp 65001 >nul
REM 从阿里云Maven镜像下载JDBC驱动包
REM 使用方法: download-drivers.bat

set DRIVER_DIR=%~dp0drivers
if not exist "%DRIVER_DIR%" mkdir "%DRIVER_DIR%"

echo === 开始下载JDBC驱动包 (阿里云镜像) ===

echo 下载 MySQL 驱动...
curl -L -o "%DRIVER_DIR%\mysql-connector-j-8.0.33.jar" ^
  "https://maven.aliyun.com/repository/public/com/mysql/mysql-connector-j/8.0.33/mysql-connector-j-8.0.33.jar"

echo 下载 PostgreSQL 驱动...
curl -L -o "%DRIVER_DIR%\postgresql-42.6.0.jar" ^
  "https://maven.aliyun.com/repository/public/org/postgresql/postgresql/42.6.0/postgresql-42.6.0.jar"

echo 下载 Oracle 驱动...
curl -L -o "%DRIVER_DIR%\ojdbc8-21.9.0.0.jar" ^
  "https://maven.aliyun.com/repository/public/com/oracle/database/jdbc/ojdbc8/21.9.0.0/ojdbc8-21.9.0.0.jar"

echo 下载 SQL Server 驱动...
curl -L -o "%DRIVER_DIR%\mssql-jdbc-12.4.2.jre11.jar" ^
  "https://maven.aliyun.com/repository/public/com/microsoft/sqlserver/mssql-jdbc/12.4.2.jre11/mssql-jdbc-12.4.2.jre11.jar"

echo 下载 ClickHouse 驱动...
curl -L -o "%DRIVER_DIR%\clickhouse-jdbc-0.5.0-all.jar" ^
  "https://maven.aliyun.com/repository/public/com/clickhouse/clickhouse-jdbc/0.5.0/clickhouse-jdbc-0.5.0-all.jar"

echo 下载 达梦(DM) 驱动...
curl -L -o "%DRIVER_DIR%\DmJdbcDriver18-8.1.2.192.jar" ^
  "https://maven.aliyun.com/repository/public/com/dameng/DmJdbcDriver18/8.1.2.192/DmJdbcDriver18-8.1.2.192.jar"

echo 下载 Hive 驱动...
curl -L -o "%DRIVER_DIR%\hive-jdbc-3.1.3-standalone.jar" ^
  "https://maven.aliyun.com/repository/public/org/apache/hive/hive-jdbc/3.1.3/hive-jdbc-3.1.3-standalone.jar"

echo 下载 Presto 驱动...
curl -L -o "%DRIVER_DIR%\presto-jdbc-0.284.jar" ^
  "https://maven.aliyun.com/repository/public/com/facebook/presto/presto-jdbc/0.284/presto-jdbc-0.284.jar"

echo 下载 Trino 驱动...
curl -L -o "%DRIVER_DIR%\trino-jdbc-426.jar" ^
  "https://maven.aliyun.com/repository/public/io/trino/trino-jdbc/426/trino-jdbc-426.jar"

echo === 驱动下载完成 ===
dir "%DRIVER_DIR%"
pause

