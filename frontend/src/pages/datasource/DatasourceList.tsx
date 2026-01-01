import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Select, Card, Modal, Form, message, Tag, Popconfirm, InputNumber, Divider } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, LinkOutlined, DatabaseOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { getDatasourcePage, createDatasource, updateDatasource, deleteDatasource, testDatasourceConnection, Datasource, getDriverConfig, DriverConfig } from '../../api/datasource'
import DynamicFormFields from '../../components/DynamicFormFields'

// 数据源类型配置
const datasourceTypeConfig: Record<string, { label: string; icon: string; defaultPort: number; category: string; fields?: string[] }> = {
  // 关系型数据库
  MySQL: { label: 'MySQL', icon: '🐬', defaultPort: 3306, category: 'relational' },
  PostgreSQL: { label: 'PostgreSQL', icon: '🐘', defaultPort: 5432, category: 'relational' },
  Oracle: { label: 'Oracle', icon: '🔶', defaultPort: 1521, category: 'relational', fields: ['serviceName'] },
  SQLServer: { label: 'SQL Server', icon: '🔷', defaultPort: 1433, category: 'relational' },
  DB2: { label: 'DB2', icon: '📊', defaultPort: 50000, category: 'relational' },
  MariaDB: { label: 'MariaDB', icon: '🦭', defaultPort: 3306, category: 'relational' },
  // OLAP数据库
  ClickHouse: { label: 'ClickHouse', icon: '🏠', defaultPort: 8123, category: 'olap' },
  Doris: { label: 'Apache Doris', icon: '🌟', defaultPort: 9030, category: 'olap' },
  StarRocks: { label: 'StarRocks', icon: '⭐', defaultPort: 9030, category: 'olap' },
  Kylin: { label: 'Apache Kylin', icon: '🦄', defaultPort: 7070, category: 'olap' },
  // 大数据
  Hive: { label: 'Hive', icon: '🐝', defaultPort: 10000, category: 'bigdata' },
  Spark: { label: 'Spark SQL', icon: '⚡', defaultPort: 10001, category: 'bigdata' },
  Presto: { label: 'Presto', icon: '🎯', defaultPort: 8080, category: 'bigdata', fields: ['catalog', 'schema'] },
  Trino: { label: 'Trino', icon: '🔺', defaultPort: 8080, category: 'bigdata', fields: ['catalog', 'schema'] },
  Phoenix: { label: 'Apache Phoenix', icon: '🔥', defaultPort: 8765, category: 'bigdata' },
  MaxCompute: { label: 'MaxCompute/ODPS', icon: '☁️', defaultPort: 443, category: 'bigdata' },
  // 国产数据库
  DM: { label: '达梦', icon: '🇨🇳', defaultPort: 5236, category: 'domestic' },
  KingBase: { label: '人大金仓', icon: '👑', defaultPort: 54321, category: 'domestic' },
  GaussDB: { label: 'GaussDB', icon: '🌐', defaultPort: 1888, category: 'domestic' },
  OceanBase: { label: 'OceanBase', icon: '🌊', defaultPort: 2881, category: 'domestic' },
  // 时序数据库
  TaosDB: { label: 'TDengine/TaosDB', icon: '📈', defaultPort: 6030, category: 'timeseries' },
  IoTDB: { label: 'Apache IoTDB', icon: '📡', defaultPort: 6667, category: 'timeseries' },
  Lindorm: { label: 'Lindorm', icon: '🌲', defaultPort: 30020, category: 'timeseries' },
  // 云数据库
  BigQuery: { label: 'Google BigQuery', icon: '🔷', defaultPort: 443, category: 'cloud' },
  Redshift: { label: 'AWS Redshift', icon: '🔴', defaultPort: 5439, category: 'cloud' },
  TableStore: { label: 'Tablestore/OTS', icon: '📋', defaultPort: 443, category: 'cloud' },
  // 嵌入式/轻量级
  DuckDB: { label: 'DuckDB', icon: '🦆', defaultPort: 0, category: 'embedded' },
  SQLite: { label: 'SQLite', icon: '📦', defaultPort: 0, category: 'embedded' },
  H2: { label: 'H2 Database', icon: '💧', defaultPort: 9092, category: 'embedded' },
  Derby: { label: 'Apache Derby', icon: '🎩', defaultPort: 1527, category: 'embedded' },
  // 其他
  Vertica: { label: 'Vertica', icon: '📐', defaultPort: 5433, category: 'olap' },
  SapHana: { label: 'SAP HANA', icon: '💎', defaultPort: 30015, category: 'relational' },
  // NoSQL
  MongoDB: { label: 'MongoDB', icon: '🍃', defaultPort: 27017, category: 'nosql', fields: ['authDatabase'] },
  Redis: { label: 'Redis', icon: '🔴', defaultPort: 6379, category: 'nosql' },
  Elasticsearch: { label: 'Elasticsearch', icon: '🔍', defaultPort: 9200, category: 'nosql' },
  // 消息队列
  Kafka: { label: 'Kafka', icon: '📨', defaultPort: 9092, category: 'mq' },
}

const datasourceTypes = Object.entries(datasourceTypeConfig).map(([value, config]) => ({
  label: `${config.icon} ${config.label}`, value
}))

const DatasourceList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<Datasource[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchName, setSearchName] = useState('')
  const [searchType, setSearchType] = useState<string>()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<Datasource | null>(null)
  const [selectedType, setSelectedType] = useState<string>('MySQL')
  const [driverConfig, setDriverConfig] = useState<DriverConfig | null>(null)
  const [form] = Form.useForm()

  const handleTypeChange = async (type: string) => {
    setSelectedType(type)

    // 从后端获取驱动配置
    try {
      const res = await getDriverConfig(type)
      setDriverConfig(res.data)

      // 设置默认端口
      if (res.data.defaultPort) {
        form.setFieldsValue({ port: res.data.defaultPort })
      }

      // 设置动态字段的默认值
      if (res.data.formFields) {
        const defaultValues: any = {}
        res.data.formFields.forEach(field => {
          if (field.defaultValue) {
            defaultValues[field.name] = field.defaultValue
          }
        })
        form.setFieldsValue(defaultValues)
      }
    } catch (error) {
      // 如果获取配置失败，使用硬编码配置
      const config = datasourceTypeConfig[type]
      if (config) {
        form.setFieldsValue({ port: config.defaultPort })
      }
    }
  }

  const currentTypeConfig = datasourceTypeConfig[selectedType] || datasourceTypeConfig.MySQL
  const isNoSql = driverConfig?.category === 'nosql' || currentTypeConfig.category === 'nosql'
  const isMQ = driverConfig?.category === 'mq' || currentTypeConfig.category === 'mq'
  const needsDatabase = driverConfig?.connectionType === 'database' || (!isMQ && !isNoSql)

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await getDatasourcePage({ current, size: pageSize, name: searchName, type: searchType })
      setData(res.data.records)
      setTotal(res.data.total)
    } catch (error) {
      // 错误已处理
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [current, pageSize])

  const handleSearch = () => { setCurrent(1); fetchData() }

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    setSelectedType('MySQL')
    setModalVisible(true)
  }

  const handleEdit = (record: Datasource) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setSelectedType(record.type || 'MySQL')
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    await deleteDatasource(id)
    message.success('删除成功')
    fetchData()
  }

  const handleTestConnection = async () => {
    const values = form.getFieldsValue()
    const res = await testDatasourceConnection(values)
    if (res.data) {
      message.success('连接成功')
    }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    if (editingRecord) {
      await updateDatasource({ ...values, id: editingRecord.id })
      message.success('修改成功')
    } else {
      await createDatasource(values)
      message.success('新增成功')
    }
    setModalVisible(false)
    fetchData()
  }

  const columns: ColumnsType<Datasource> = [
    { title: '数据源名称', dataIndex: 'name', key: 'name', width: 180 },
    { title: '类型', dataIndex: 'type', key: 'type', width: 130, render: (type) => {
      const config = datasourceTypeConfig[type]
      return <Tag color="blue">{config?.icon || '📦'} {config?.label || type}</Tag>
    }},
    { title: '主机', dataIndex: 'host', key: 'host', width: 150 },
    { title: '端口', dataIndex: 'port', key: 'port', width: 80 },
    { title: '数据库', dataIndex: 'databaseName', key: 'databaseName', width: 120 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (status) => status === 1 ? <Tag color="green">正常</Tag> : <Tag color="red">禁用</Tag> },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 160 },
    {
      title: '操作', key: 'action', width: 180,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id!)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="数据源名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <Select placeholder="数据源类型" value={searchType} onChange={setSearchType} options={datasourceTypes} style={{ width: 150 }} allowClear />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
        </Space>
      </Card>

      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading}
          pagination={{ current, pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`,
            onChange: (page, size) => { setCurrent(page); setPageSize(size) } }} />
      </Card>

      <Modal title={editingRecord ? '编辑数据源' : '新增数据源'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={650}
        footer={[
          <Button key="test" icon={<LinkOutlined />} onClick={handleTestConnection}>测试连接</Button>,
          <Button key="cancel" onClick={() => setModalVisible(false)}>取消</Button>,
          <Button key="submit" type="primary" onClick={handleSubmit}>确定</Button>,
        ]}>
        <Form form={form} layout="vertical" initialValues={{ type: 'MySQL', port: 3306, status: 1 }}>
          <Form.Item name="name" label="数据源名称" rules={[{ required: true }]}>
            <Input prefix={<DatabaseOutlined />} placeholder="请输入数据源名称" />
          </Form.Item>
          <Form.Item name="type" label="数据源类型" rules={[{ required: true }]}>
            <Select options={datasourceTypes} onChange={handleTypeChange}
              optionFilterProp="label" showSearch placeholder="请选择数据源类型" />
          </Form.Item>

          <Divider orientation="left" plain>连接信息</Divider>

          <Space style={{ width: '100%', display: 'flex' }}>
            <Form.Item name="host" label={isMQ ? 'Broker地址' : '主机地址'} rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input placeholder={isMQ ? '如: kafka1:9092,kafka2:9092' : '如: 192.168.1.100'} />
            </Form.Item>
            <Form.Item name="port" label="端口" rules={[{ required: true }]} style={{ width: 120 }}>
              <InputNumber style={{ width: '100%' }} min={1} max={65535} />
            </Form.Item>
          </Space>

          {needsDatabase && (
            <Form.Item name="databaseName" label={selectedType === 'Oracle' ? '服务名/SID' : isNoSql ? '数据库' : '数据库名'}>
              <Input placeholder={selectedType === 'Oracle' ? '如: ORCL 或 orcl.example.com' : '请输入数据库名'} />
            </Form.Item>
          )}

          {/* 动态渲染数据源特有字段 */}
          {driverConfig?.formFields && driverConfig.formFields.length > 0 && (
            <>
              <Divider orientation="left" plain>特定配置</Divider>
              <DynamicFormFields fields={driverConfig.formFields} />
            </>
          )}

          {!isMQ && (
            <>
              <Divider orientation="left" plain>认证信息</Divider>
              <Space style={{ width: '100%', display: 'flex' }}>
                <Form.Item name="username" label="用户名" style={{ flex: 1 }}><Input placeholder="请输入用户名" /></Form.Item>
                <Form.Item name="password" label="密码" style={{ flex: 1 }}><Input.Password placeholder="请输入密码" /></Form.Item>
              </Space>
            </>
          )}

          <Form.Item name="description" label="描述"><Input.TextArea rows={2} placeholder="请输入描述信息" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default DatasourceList

