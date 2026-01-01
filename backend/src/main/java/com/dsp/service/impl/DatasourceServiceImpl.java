package com.dsp.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.dsp.config.DriverConfig;
import com.dsp.dto.QueryRequestDTO;
import com.dsp.dto.QueryResultDTO;
import com.dsp.entity.DsDatasource;
import com.dsp.mapper.DsDatasourceMapper;
import com.dsp.service.DatasourceService;
import com.dsp.util.DynamicDriverLoader;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.sql.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 数据源服务实现
 */
@Slf4j
@Service
public class DatasourceServiceImpl extends ServiceImpl<DsDatasourceMapper, DsDatasource>
        implements DatasourceService {

    @Autowired
    private DriverConfig driverConfig;

    @Override
    public Page<DsDatasource> pageList(Page<DsDatasource> page, String name, String type) {
        LambdaQueryWrapper<DsDatasource> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(name)) {
            wrapper.like(DsDatasource::getName, name);
        }
        if (StringUtils.hasText(type)) {
            wrapper.eq(DsDatasource::getType, type);
        }
        
        wrapper.orderByDesc(DsDatasource::getCreatedAt);
        
        return this.page(page, wrapper);
    }

    @Override
    public boolean testConnection(DsDatasource datasource) {
        try {
            // 动态加载驱动
            loadDriverForType(datasource.getType());

            // 构建JDBC URL
            String url = buildJdbcUrl(datasource);

            // 测试连接
            try (Connection conn = DriverManager.getConnection(
                    url, datasource.getUsername(), datasource.getPassword())) {
                return conn.isValid(5);
            }
        } catch (Exception e) {
            log.error("数据源连接测试失败: type={}, error={}", datasource.getType(), e.getMessage());
            return false;
        }
    }

    /**
     * 为指定类型的数据源加载驱动
     */
    private void loadDriverForType(String type) throws Exception {
        DriverConfig.DriverInfo driverInfo = driverConfig.getDriverInfo(type);

        if (driverInfo == null) {
            log.warn("未找到数据源类型 {} 的驱动配置,尝试使用默认驱动", type);
            // 尝试使用getDriverClass方法获取驱动类
            String driverClass = getDriverClass(type);
            if (driverClass != null && !driverClass.isEmpty()) {
                DynamicDriverLoader.registerDriver(null, driverClass);
            }
            return;
        }

        String jarFile = driverInfo.getJarFile();
        String driverClass = driverInfo.getDriverClass();

        if (driverClass == null || driverClass.isEmpty()) {
            log.debug("数据源类型 {} 无需JDBC驱动", type);
            return;
        }

        // 注册驱动
        DynamicDriverLoader.registerDriver(jarFile, driverClass);
        log.debug("已为数据源类型 {} 加载驱动: {}", type, driverClass);
    }

    private String buildJdbcUrl(DsDatasource datasource) {
        String type = datasource.getType();
        String host = datasource.getHost();
        int port = datasource.getPort();
        String database = datasource.getDatabaseName() != null ? datasource.getDatabaseName() : "";

        // 首先尝试从配置文件获取URL模式
        DriverConfig.DriverInfo driverInfo = driverConfig.getDriverInfo(type);
        if (driverInfo != null && driverInfo.getUrlPattern() != null && !driverInfo.getUrlPattern().isEmpty()) {
            String urlPattern = driverInfo.getUrlPattern();
            // 替换占位符
            return urlPattern
                .replace("{host}", host)
                .replace("{port}", String.valueOf(port))
                .replace("{database}", database);
        }

        // 如果配置文件中没有,使用硬编码的switch语句(向后兼容)
        String typeLower = type.toLowerCase();
        return switch (typeLower) {
            case "mysql" -> String.format(
                "jdbc:mysql://%s:%d/%s?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false",
                host, port, database);
            case "postgresql" -> String.format(
                "jdbc:postgresql://%s:%d/%s", host, port, database);
            case "oracle" -> String.format(
                "jdbc:oracle:thin:@%s:%d:%s", host, port, database);
            case "sqlserver" -> String.format(
                "jdbc:sqlserver://%s:%d;databaseName=%s;encrypt=false;trustServerCertificate=true",
                host, port, database);
            case "db2" -> String.format(
                "jdbc:db2://%s:%d/%s", host, port, database);
            case "clickhouse" -> String.format(
                "jdbc:clickhouse://%s:%d/%s", host, port, database);
            case "hive", "spark" -> String.format(
                "jdbc:hive2://%s:%d/%s", host, port, database);
            case "presto" -> String.format(
                "jdbc:presto://%s:%d/%s", host, port, database);
            case "trino" -> String.format(
                "jdbc:trino://%s:%d/%s", host, port, database);
            case "dm" -> String.format(
                "jdbc:dm://%s:%d/%s", host, port, database);
            case "kingbase" -> String.format(
                "jdbc:kingbase8://%s:%d/%s", host, port, database);
            case "gaussdb" -> String.format(
                "jdbc:zenith:@%s:%d", host, port);
            // 新增数据库类型
            case "taosdb", "tdengine" -> String.format(
                "jdbc:TAOS://%s:%d/%s", host, port, database);
            case "iotdb" -> String.format(
                "jdbc:iotdb://%s:%d/", host, port);
            case "duckdb" -> String.format(
                "jdbc:duckdb:%s", database.isEmpty() ? ":memory:" : database);
            case "oceanbase" -> String.format(
                "jdbc:oceanbase://%s:%d/%s", host, port, database);
            case "tablestore", "ots" -> String.format(
                "jdbc:ots:https://%s:%d/%s", host, port, database);
            case "lindorm" -> String.format(
                "jdbc:lindorm:url=http://%s:%d", host, port);
            case "doris", "starrocks" -> String.format(
                "jdbc:mysql://%s:%d/%s", host, port, database);
            case "kylin" -> String.format(
                "jdbc:kylin://%s:%d/%s", host, port, database);
            case "phoenix" -> String.format(
                "jdbc:phoenix:%s:%d:/%s", host, port, database);
            case "maxcompute", "odps" -> String.format(
                "jdbc:odps:%s?project=%s", host, database);
            case "bigquery" -> String.format(
                "jdbc:bigquery://https://www.googleapis.com/bigquery/v2:443;ProjectId=%s;OAuthType=0",
                database);
            case "redshift" -> String.format(
                "jdbc:redshift://%s:%d/%s", host, port, database);
            case "vertica" -> String.format(
                "jdbc:vertica://%s:%d/%s", host, port, database);
            case "saphana", "hana" -> String.format(
                "jdbc:sap://%s:%d/?databaseName=%s", host, port, database);
            case "derby" -> String.format(
                "jdbc:derby:%s;create=true", database);
            case "h2" -> String.format(
                "jdbc:h2:tcp://%s:%d/%s", host, port, database);
            case "sqlite" -> String.format(
                "jdbc:sqlite:%s", database);
            case "mariadb" -> String.format(
                "jdbc:mariadb://%s:%d/%s", host, port, database);
            default -> throw new IllegalArgumentException("不支持的数据源类型: " + type);
        };
    }

    public String getDriverClass(String type) {
        return switch (type.toLowerCase()) {
            case "mysql" -> "com.mysql.cj.jdbc.Driver";
            case "postgresql" -> "org.postgresql.Driver";
            case "oracle" -> "oracle.jdbc.OracleDriver";
            case "sqlserver" -> "com.microsoft.sqlserver.jdbc.SQLServerDriver";
            case "db2" -> "com.ibm.db2.jcc.DB2Driver";
            case "clickhouse" -> "com.clickhouse.jdbc.ClickHouseDriver";
            case "hive", "spark" -> "org.apache.hive.jdbc.HiveDriver";
            case "presto" -> "com.facebook.presto.jdbc.PrestoDriver";
            case "trino" -> "io.trino.jdbc.TrinoDriver";
            case "dm" -> "dm.jdbc.driver.DmDriver";
            case "kingbase" -> "com.kingbase8.Driver";
            case "gaussdb" -> "com.huawei.gauss.jdbc.ZenithDriver";
            // 新增数据库驱动
            case "taosdb", "tdengine" -> "com.taosdata.jdbc.TSDBDriver";
            case "iotdb" -> "org.apache.iotdb.jdbc.IoTDBDriver";
            case "duckdb" -> "org.duckdb.DuckDBDriver";
            case "oceanbase" -> "com.oceanbase.jdbc.Driver";
            case "tablestore", "ots" -> "com.alicloud.openservices.tablestore.jdbc.OTSDriver";
            case "lindorm" -> "com.aliyun.lindorm.client.Driver";
            case "doris", "starrocks" -> "com.mysql.cj.jdbc.Driver";
            case "kylin" -> "org.apache.kylin.jdbc.Driver";
            case "phoenix" -> "org.apache.phoenix.jdbc.PhoenixDriver";
            case "maxcompute", "odps" -> "com.aliyun.odps.jdbc.OdpsDriver";
            case "bigquery" -> "com.simba.googlebigquery.jdbc.Driver";
            case "redshift" -> "com.amazon.redshift.jdbc42.Driver";
            case "vertica" -> "com.vertica.jdbc.Driver";
            case "saphana", "hana" -> "com.sap.db.jdbc.Driver";
            case "derby" -> "org.apache.derby.jdbc.EmbeddedDriver";
            case "h2" -> "org.h2.Driver";
            case "sqlite" -> "org.sqlite.JDBC";
            case "mariadb" -> "org.mariadb.jdbc.Driver";
            default -> throw new IllegalArgumentException("不支持的数据源类型: " + type);
        };
    }

    @Override
    public QueryResultDTO executeQuery(QueryRequestDTO request) {
        long startTime = System.currentTimeMillis();
        QueryResultDTO result = new QueryResultDTO();

        try {
            // 获取数据源信息
            DsDatasource datasource = this.getById(request.getDatasourceId());
            if (datasource == null) {
                result.setSuccess(false);
                result.setErrorMessage("数据源不存在");
                return result;
            }

            // 动态加载驱动
            loadDriverForType(datasource.getType());

            // 构建JDBC URL
            String url = buildJdbcUrl(datasource);

            // 执行查询
            try (Connection conn = DriverManager.getConnection(
                    url, datasource.getUsername(), datasource.getPassword());
                 Statement stmt = conn.createStatement()) {

                // 设置最大行数
                if (request.getMaxRows() != null && request.getMaxRows() > 0) {
                    stmt.setMaxRows(request.getMaxRows());
                }

                // 执行查询
                try (ResultSet rs = stmt.executeQuery(request.getQuery())) {
                    // 获取列信息
                    ResultSetMetaData metaData = rs.getMetaData();
                    int columnCount = metaData.getColumnCount();

                    List<QueryResultDTO.ColumnInfo> columns = new ArrayList<>();
                    for (int i = 1; i <= columnCount; i++) {
                        QueryResultDTO.ColumnInfo column = QueryResultDTO.ColumnInfo.builder()
                                .name(metaData.getColumnName(i))
                                .type(metaData.getColumnTypeName(i))
                                .label(metaData.getColumnLabel(i))
                                .build();
                        columns.add(column);
                    }
                    result.setColumns(columns);

                    // 获取数据行
                    List<Map<String, Object>> rows = new ArrayList<>();
                    long rowCount = 0;

                    while (rs.next()) {
                        Map<String, Object> row = new HashMap<>();
                        for (int i = 1; i <= columnCount; i++) {
                            String columnName = metaData.getColumnName(i);
                            Object value = rs.getObject(i);
                            row.put(columnName, value);
                        }
                        rows.add(row);
                        rowCount++;
                    }

                    result.setRows(rows);
                    result.setTotal(rowCount);
                    result.setSuccess(true);
                }
            }

        } catch (Exception e) {
            log.error("执行查询失败: {}", e.getMessage(), e);
            result.setSuccess(false);
            result.setErrorMessage(e.getMessage());
        } finally {
            long executionTime = System.currentTimeMillis() - startTime;
            result.setExecutionTime(executionTime);
        }

        return result;
    }

    @Override
    public QueryResultDTO previewData(Long datasourceId, String tableName, Integer maxRows) {
        // 构建查询语句
        QueryRequestDTO request = QueryRequestDTO.builder()
                .datasourceId(datasourceId)
                .query("SELECT * FROM " + tableName)
                .maxRows(maxRows != null ? maxRows : 100)
                .build();

        return executeQuery(request);
    }

    @Override
    public List<Map<String, String>> getTables(Long datasourceId) {
        List<Map<String, String>> tables = new ArrayList<>();
        DsDatasource datasource = this.getById(datasourceId);
        if (datasource == null) {
            return tables;
        }

        try {
            loadDriverForType(datasource.getType());
            String url = buildJdbcUrl(datasource);

            try (Connection conn = DriverManager.getConnection(url, datasource.getUsername(), datasource.getPassword())) {
                DatabaseMetaData metaData = conn.getMetaData();
                String catalog = conn.getCatalog();
                String schema = getSchemaForType(datasource.getType(), datasource.getUsername());

                try (ResultSet rs = metaData.getTables(catalog, schema, "%", new String[]{"TABLE", "VIEW"})) {
                    while (rs.next()) {
                        Map<String, String> table = new HashMap<>();
                        table.put("name", rs.getString("TABLE_NAME"));
                        table.put("type", rs.getString("TABLE_TYPE"));
                        table.put("remarks", rs.getString("REMARKS"));
                        tables.add(table);
                    }
                }
            }
        } catch (Exception e) {
            log.error("获取表列表失败: datasourceId={}, error={}", datasourceId, e.getMessage());
        }

        return tables;
    }

    @Override
    public List<Map<String, String>> getTableColumns(Long datasourceId, String tableName) {
        List<Map<String, String>> columns = new ArrayList<>();
        DsDatasource datasource = this.getById(datasourceId);
        if (datasource == null) {
            return columns;
        }

        try {
            loadDriverForType(datasource.getType());
            String url = buildJdbcUrl(datasource);

            try (Connection conn = DriverManager.getConnection(url, datasource.getUsername(), datasource.getPassword())) {
                DatabaseMetaData metaData = conn.getMetaData();
                String catalog = conn.getCatalog();
                String schema = getSchemaForType(datasource.getType(), datasource.getUsername());

                try (ResultSet rs = metaData.getColumns(catalog, schema, tableName, "%")) {
                    while (rs.next()) {
                        Map<String, String> column = new HashMap<>();
                        column.put("name", rs.getString("COLUMN_NAME"));
                        column.put("type", rs.getString("TYPE_NAME"));
                        column.put("size", String.valueOf(rs.getInt("COLUMN_SIZE")));
                        column.put("nullable", rs.getInt("NULLABLE") == 1 ? "YES" : "NO");
                        column.put("remarks", rs.getString("REMARKS"));
                        columns.add(column);
                    }
                }
            }
        } catch (Exception e) {
            log.error("获取表字段失败: datasourceId={}, tableName={}, error={}", datasourceId, tableName, e.getMessage());
        }

        return columns;
    }

    private String getSchemaForType(String type, String username) {
        if (type == null) return null;
        switch (type.toUpperCase()) {
            case "ORACLE":
                return username != null ? username.toUpperCase() : null;
            case "POSTGRESQL":
                return "public";
            default:
                return null;
        }
    }
}

