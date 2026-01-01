import React, { useState, useEffect } from 'react'
import { Card, Select, Button, Input, Table, message, Space, Spin, Tag, Tooltip, Row, Col, Tree, Typography } from 'antd'
import { PlayCircleOutlined, ReloadOutlined, DownloadOutlined, TableOutlined, DatabaseOutlined, FieldStringOutlined } from '@ant-design/icons'
import { getDatasourceList, executeQuery, getDatasourceTables, getTableColumns, type Datasource, type QueryResult, type ColumnInfo, type TableInfo, type ColumnInfoDetail } from '../../api/datasource'
import type { ColumnsType } from 'antd/es/table'

const { TextArea } = Input
const { Text } = Typography

const DataQuery: React.FC = () => {
  const [datasources, setDatasources] = useState<Datasource[]>([])
  const [selectedDatasource, setSelectedDatasource] = useState<number>()
  const [query, setQuery] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null)

  // 表列表相关状态
  const [tableList, setTableList] = useState<TableInfo[]>([])
  const [tableListLoading, setTableListLoading] = useState(false)
  const [expandedTableKeys, setExpandedTableKeys] = useState<string[]>([])
  const [tableColumns, setTableColumns] = useState<Record<string, ColumnInfoDetail[]>>({})

  useEffect(() => {
    fetchDatasources()
  }, [])

  const fetchDatasources = async () => {
    try {
      const res = await getDatasourceList()
      setDatasources(res.data)
    } catch (error) {
      // 错误已处理
    }
  }

  const handleExecuteQuery = async () => {
    if (!selectedDatasource) {
      message.warning('请选择数据源')
      return
    }
    if (!query.trim()) {
      message.warning('请输入查询语句')
      return
    }

    setLoading(true)
    try {
      const res = await executeQuery({
        datasourceId: selectedDatasource,
        query: query.trim(),
        maxRows: 1000
      })
      setQueryResult(res.data)
      if (res.data.success) {
        message.success(`查询成功，返回 ${res.data.total} 行数据，耗时 ${res.data.executionTime}ms`)
      } else {
        message.error(`查询失败：${res.data.errorMessage}`)
      }
    } catch (error) {
      // 错误已处理
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setQuery('')
    setQueryResult(null)
  }

  // 加载表列表
  const loadTableList = async () => {
    if (!selectedDatasource) {
      setTableList([])
      return
    }
    setTableListLoading(true)
    try {
      const res = await getDatasourceTables(selectedDatasource)
      setTableList(res.data || [])
    } catch (error) {
      message.error('加载表列表失败')
      setTableList([])
    } finally {
      setTableListLoading(false)
    }
  }

  // 数据源变化时加载表列表
  useEffect(() => {
    if (selectedDatasource) {
      loadTableList()
    } else {
      setTableList([])
    }
    setTableColumns({})
    setExpandedTableKeys([])
  }, [selectedDatasource])

  // 加载表字段
  const loadTableColumns = async (tableName: string) => {
    if (!selectedDatasource || tableColumns[tableName]) return
    try {
      const res = await getTableColumns(selectedDatasource, tableName)
      setTableColumns(prev => ({ ...prev, [tableName]: res.data || [] }))
    } catch (error) {
      message.error(`加载表 ${tableName} 字段失败`)
    }
  }

  // 表展开时加载字段
  const handleTableExpand = (expandedKeys: any[]) => {
    setExpandedTableKeys(expandedKeys)
    expandedKeys.forEach(key => {
      if (!tableColumns[key]) {
        loadTableColumns(key)
      }
    })
  }

  // 插入文本到SQL
  const handleInsertText = (text: string) => {
    const textarea = document.querySelector('textarea') as HTMLTextAreaElement
    if (textarea) {
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const newValue = query.substring(0, start) + text + query.substring(end)
      setQuery(newValue)
      setTimeout(() => {
        textarea.focus()
        textarea.setSelectionRange(start + text.length, start + text.length)
      }, 0)
    } else {
      setQuery(prev => prev + text)
    }
  }

  const handleExport = () => {
    if (!queryResult || !queryResult.rows || queryResult.rows.length === 0) {
      message.warning('没有数据可导出')
      return
    }

    // 简单的CSV导出
    const headers = queryResult.columns.map(col => col.label || col.name).join(',')
    const rows = queryResult.rows.map(row => 
      queryResult.columns.map(col => {
        const value = row[col.name]
        return value !== null && value !== undefined ? String(value) : ''
      }).join(',')
    ).join('\n')
    
    const csv = `${headers}\n${rows}`
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `query_result_${Date.now()}.csv`
    link.click()
    message.success('导出成功')
  }

  // 构建表格列
  const columns: ColumnsType<Record<string, any>> = queryResult?.columns.map((col: ColumnInfo) => ({
    title: (
      <Tooltip title={`${col.name} (${col.type})`}>
        <span>{col.label || col.name}</span>
      </Tooltip>
    ),
    dataIndex: col.name,
    key: col.name,
    ellipsis: true,
    render: (value: any) => {
      if (value === null) return <Tag color="default">NULL</Tag>
      if (value === undefined) return <Tag color="default">-</Tag>
      return String(value)
    }
  })) || []

  return (
    <div>
      <Row gutter={16}>
        {/* 左侧：表列表预览 */}
        <Col span={6}>
          <Card
            bordered={false}
            title={
              <Space>
                <DatabaseOutlined />
                <span>表列表</span>
                {tableList.length > 0 && <Tag>{tableList.length}</Tag>}
              </Space>
            }
            style={{ height: 'calc(100vh - 120px)', overflow: 'auto' }}
            extra={
              <Button
                type="text"
                size="small"
                icon={<ReloadOutlined />}
                onClick={loadTableList}
                loading={tableListLoading}
              />
            }
          >
            <Spin spinning={tableListLoading}>
              {selectedDatasource ? (
                tableList.length > 0 ? (
                  <Tree
                    showIcon
                    expandedKeys={expandedTableKeys}
                    onExpand={handleTableExpand}
                    treeData={tableList.map(t => {
                      const cols = tableColumns[t.name] || []
                      return {
                        key: t.name,
                        title: (
                          <span
                            style={{ cursor: 'pointer' }}
                            onClick={(e) => { e.stopPropagation(); handleInsertText(t.name); }}
                            title={`${t.remarks || t.name}（点击插入表名，展开查看字段）`}
                          >
                            {t.name}
                          </span>
                        ),
                        icon: <TableOutlined style={{ color: t.type === 'VIEW' ? '#722ed1' : '#1677ff' }} />,
                        isLeaf: false,
                        children: cols.length > 0 ? cols.map(col => ({
                          key: `${t.name}.${col.name}`,
                          title: (
                            <span
                              style={{ cursor: 'pointer', fontSize: 12 }}
                              onClick={(e) => { e.stopPropagation(); handleInsertText(col.name); }}
                              title={`${col.type}(${col.size}) ${col.remarks || ''}（点击插入字段名）`}
                            >
                              {col.name} <Text type="secondary" style={{ fontSize: 10 }}>{col.type}</Text>
                            </span>
                          ),
                          icon: <FieldStringOutlined style={{ color: '#52c41a', fontSize: 12 }} />,
                          isLeaf: true
                        })) : undefined
                      }
                    })}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
                    <TableOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                    <div>暂无表</div>
                  </div>
                )
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
                  <DatabaseOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                  <div>请先选择数据源</div>
                  <div style={{ fontSize: 12, marginTop: 8 }}>选择数据源后自动加载表列表</div>
                </div>
              )}
            </Spin>
          </Card>
        </Col>

        {/* 右侧：查询区域 */}
        <Col span={18}>
          <Card bordered={false} style={{ marginBottom: 16 }}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Space wrap>
                <Select
                  placeholder="选择数据源"
                  value={selectedDatasource}
                  onChange={setSelectedDatasource}
                  style={{ width: 300 }}
                  options={datasources.map(ds => ({
                    label: `${ds.name} (${ds.type})`,
                    value: ds.id
                  }))}
                />
                <Button
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  onClick={handleExecuteQuery}
                  loading={loading}
                >
                  执行查询
                </Button>
                <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
                <Button
                  icon={<DownloadOutlined />}
                  onClick={handleExport}
                  disabled={!queryResult || !queryResult.rows || queryResult.rows.length === 0}
                >
                  导出CSV
                </Button>
              </Space>

              <TextArea
                placeholder="请输入SQL查询语句，例如：SELECT * FROM table_name LIMIT 100&#10;提示：点击左侧字段可快速插入到查询语句中"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                rows={8}
                style={{ fontFamily: 'monospace' }}
              />
            </Space>
          </Card>

          <Card bordered={false} title="查询结果">
            <Spin spinning={loading}>
              {queryResult && queryResult.success && (
                <Table
                  columns={columns}
                  dataSource={queryResult.rows}
                  rowKey={(_, index) => String(index)}
                  scroll={{ x: 'max-content' }}
                  pagination={{
                    showSizeChanger: true,
                    showTotal: (total) => `共 ${total} 条`,
                    defaultPageSize: 50,
                    pageSizeOptions: ['10', '50', '100', '200']
                  }}
                />
              )}
              {!queryResult && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                  请选择数据源并输入查询语句
                </div>
              )}
            </Spin>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default DataQuery

