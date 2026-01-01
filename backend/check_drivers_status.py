#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
检查所有驱动的配置和下载状态
"""
import json
from pathlib import Path

def main():
    # 用户要求的完整驱动列表
    required_connectors = [
        "activemq", "aerospike", "amazondynamodb", "amazonsqs", "assert",
        "cassandra", "cdc", "clickhouse", "common", "console",
        "databend", "datahub", "dingtalk", "doris", "druid",
        "easysearch", "elasticsearch", "email", "fake", "file",
        "google-firestore", "google-sheets", "graphql", "hbase", "hive",
        "http", "hudi", "iceberg", "influxdb", "iotdb",
        "jdbc", "kafka", "kudu", "maxcompute", "milvus",
        "mongodb", "neo4j", "openmldb", "paimon", "prometheus",
        "pulsar", "qdrant", "rabbitmq", "redis", "rocketmq",
        "s3-redshift", "selectdb-cloud", "sensorsdata", "sentry", "slack",
        "sls", "socket", "starrocks", "tablestore", "tdengine",
        "typesense", "web3j"
    ]
    
    # 读取配置
    drivers_json = Path('lib/drivers.json')
    with open(drivers_json, 'r', encoding='utf-8') as f:
        config = json.load(f)
    
    drivers_dir = Path('lib/drivers')
    
    # 统计信息
    configured_drivers = {}
    for driver in config['drivers']:
        driver_type = driver['type'].lower().replace('-', '').replace('_', '')
        configured_drivers[driver_type] = driver
    
    print("=" * 100)
    print(f"{'驱动配置和下载状态检查报告':^100}")
    print("=" * 100)
    print(f"\n📊 统计信息:")
    print(f"  - 需要的驱动数量: {len(required_connectors)}")
    print(f"  - 已配置驱动数量: {len(config['drivers'])}")
    print(f"  - 配置覆盖率: {len(configured_drivers) / len(required_connectors) * 100:.1f}%")
    
    # 检查每个驱动
    print(f"\n📋 驱动详细状态:\n")
    print(f"{'序号':<6}{'驱动名称':<25}{'配置状态':<12}{'JAR文件':<40}{'下载状态':<12}")
    print("-" * 100)
    
    configured_count = 0
    downloaded_count = 0
    missing_count = 0
    
    for i, connector in enumerate(required_connectors, 1):
        normalized = connector.lower().replace('-', '').replace('_', '')
        
        if normalized in configured_drivers:
            driver = configured_drivers[normalized]
            jar_file = driver.get('jarFile', '')
            
            config_status = "✅ 已配置"
            configured_count += 1
            
            if jar_file:
                jar_path = drivers_dir / jar_file
                if jar_path.exists():
                    download_status = "✅ 已下载"
                    downloaded_count += 1
                else:
                    download_status = "❌ 未下载"
            else:
                download_status = "⚪ 无需JAR"
                jar_file = "(内置连接器)"
        else:
            config_status = "❌ 未配置"
            jar_file = "-"
            download_status = "-"
            missing_count += 1
        
        print(f"{i:<6}{connector:<25}{config_status:<12}{jar_file:<40}{download_status:<12}")
    
    print("-" * 100)
    print(f"\n📈 汇总:")
    print(f"  ✅ 已配置: {configured_count}/{len(required_connectors)}")
    print(f"  📦 已下载JAR: {downloaded_count}")
    print(f"  ❌ 未配置: {missing_count}")
    
    # 列出所有已下载的JAR文件
    if drivers_dir.exists():
        jar_files = sorted(drivers_dir.glob('*.jar'))
        print(f"\n📁 已下载的JAR文件 (共 {len(jar_files)} 个):")
        for jar in jar_files:
            size_mb = jar.stat().st_size / (1024 * 1024)
            print(f"  - {jar.name:<60} ({size_mb:>8.2f} MB)")
    
    print("\n" + "=" * 100)

if __name__ == '__main__':
    main()

