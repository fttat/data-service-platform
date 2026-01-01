# 从阿里云Maven镜像下载JDBC驱动包
# 使用方法: .\download-drivers.ps1

$DriverDir = Join-Path $PSScriptRoot "drivers"
if (-not (Test-Path $DriverDir)) { New-Item -ItemType Directory -Path $DriverDir | Out-Null }

Write-Host "=== 开始下载JDBC驱动包 (阿里云镜像) ===" -ForegroundColor Green

$drivers = @(
    @{ Name = "MySQL"; File = "mysql-connector-j-8.0.33.jar"; Url = "https://maven.aliyun.com/repository/public/com/mysql/mysql-connector-j/8.0.33/mysql-connector-j-8.0.33.jar" },
    @{ Name = "PostgreSQL"; File = "postgresql-42.6.0.jar"; Url = "https://maven.aliyun.com/repository/public/org/postgresql/postgresql/42.6.0/postgresql-42.6.0.jar" },
    @{ Name = "Oracle"; File = "ojdbc8-21.9.0.0.jar"; Url = "https://maven.aliyun.com/repository/public/com/oracle/database/jdbc/ojdbc8/21.9.0.0/ojdbc8-21.9.0.0.jar" },
    @{ Name = "SQL Server"; File = "mssql-jdbc-12.4.2.jre11.jar"; Url = "https://maven.aliyun.com/repository/public/com/microsoft/sqlserver/mssql-jdbc/12.4.2.jre11/mssql-jdbc-12.4.2.jre11.jar" },
    @{ Name = "ClickHouse"; File = "clickhouse-jdbc-0.5.0-all.jar"; Url = "https://maven.aliyun.com/repository/public/com/clickhouse/clickhouse-jdbc/0.5.0/clickhouse-jdbc-0.5.0-all.jar" },
    @{ Name = "达梦(DM)"; File = "DmJdbcDriver18-8.1.2.192.jar"; Url = "https://maven.aliyun.com/repository/public/com/dameng/DmJdbcDriver18/8.1.2.192/DmJdbcDriver18-8.1.2.192.jar" },
    @{ Name = "Trino"; File = "trino-jdbc-426.jar"; Url = "https://maven.aliyun.com/repository/public/io/trino/trino-jdbc/426/trino-jdbc-426.jar" },
    @{ Name = "Presto"; File = "presto-jdbc-0.284.jar"; Url = "https://maven.aliyun.com/repository/public/com/facebook/presto/presto-jdbc/0.284/presto-jdbc-0.284.jar" }
)

foreach ($driver in $drivers) {
    $outFile = Join-Path $DriverDir $driver.File
    if (Test-Path $outFile) {
        Write-Host "跳过 $($driver.Name) (已存在)" -ForegroundColor Yellow
    } else {
        Write-Host "下载 $($driver.Name) 驱动..." -ForegroundColor Cyan
        try {
            Invoke-WebRequest -Uri $driver.Url -OutFile $outFile -UseBasicParsing
            Write-Host "  完成: $($driver.File)" -ForegroundColor Green
        } catch {
            Write-Host "  失败: $_" -ForegroundColor Red
        }
    }
}

Write-Host "`n=== 驱动下载完成 ===" -ForegroundColor Green
Get-ChildItem $DriverDir | Format-Table Name, @{N='Size(MB)';E={[math]::Round($_.Length/1MB,2)}}

