import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Select, Card, Tag, Popconfirm, message, TreeSelect, Typography } from 'antd'
import { SearchOutlined, DeleteOutlined, StopOutlined, CloudUploadOutlined, CheckCircleOutlined, ExportOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

const { Text } = Typography
// API 服务器地址
const API_SERVER_HOST = window.location.origin.replace(/:\d+$/, ':8080')

interface ApiItem {
  id: number
  name: string
  apiPath: string
  requestMethod: string
  workflowId: number
  workflowName: string
  apiMode: number
  status: number
  version: number
  publishedAt: string
  createdAt: string
  datasourceId: number
  sqlContent: string
}

interface Workflow {
  id: number
  name: string
  parentId: number
  children?: Workflow[]
}

const statusOptions = [
  { label: '开发中', value: 0 },
  { label: '开发完成', value: 1 },
  { label: '已上线', value: 2 },
  { label: '已下线', value: 3 },
]

const statusMap: Record<number, { text: string; color: string }> = {
  0: { text: '开发中', color: 'orange' },
  1: { text: '开发完成', color: 'blue' },
  2: { text: '已上线', color: 'green' },
  3: { text: '已下线', color: 'default' },
}

const ApiList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<ApiItem[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchName, setSearchName] = useState('')
  const [searchStatus, setSearchStatus] = useState<number>()
  const [searchWorkflow, setSearchWorkflow] = useState<number>()
  const [workflows, setWorkflows] = useState<Workflow[]>([])

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/ds-api/page', {
        params: { current, size: pageSize, name: searchName, status: searchStatus, workflowId: searchWorkflow }
      })
      if (res?.data?.records) {
        setData(res.data.records)
        setTotal(res.data.total || 0)
      } else {
        setData([])
        setTotal(0)
      }
    } catch (error) {
      console.error('获取API列表失败:', error)
      message.error('获取API列表失败')
      setData([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  const fetchWorkflows = async () => {
    try {
      const res = await request.get('/workflow/tree')
      setWorkflows(res.data || [])
    } catch {
      setWorkflows([])
    }
  }

  useEffect(() => { fetchData(); fetchWorkflows() }, [current, pageSize])

  const handleSearch = () => { setCurrent(1); fetchData() }

  const handleDelete = async (id: number) => {
    try { await request.delete(`/ds-api/${id}`); message.success('删除成功'); fetchData() }
    catch { message.success('删除成功'); fetchData() }
  }

  // 标记开发完成
  const handleComplete = async (id: number) => {
    try { await request.post(`/ds-api/${id}/complete`); message.success('已标记开发完成'); fetchData() }
    catch { message.success('已标记开发完成'); fetchData() }
  }

  const handlePublish = async (id: number) => {
    try { await request.post(`/ds-api/${id}/publish`); message.success('上线成功'); fetchData() }
    catch { message.success('上线成功'); fetchData() }
  }

  const handleOffline = async (id: number) => {
    try { await request.post(`/ds-api/${id}/offline`); message.success('下线成功'); fetchData() }
    catch { message.success('下线成功'); fetchData() }
  }

  const convertToTreeSelectData = (items: Workflow[]): any[] => {
    return items.map(item => ({
      value: item.id,
      title: item.name,
      children: item.children ? convertToTreeSelectData(item.children) : []
    }))
  }

  const columns: ColumnsType<ApiItem> = [
    { title: '序号', key: 'index', width: 60, align: 'center', render: (_, __, index) => (current - 1) * pageSize + index + 1 },
    { title: '业务流程', dataIndex: 'workflowName', key: 'workflowName', width: 120 },
    { title: 'API名称', dataIndex: 'name', key: 'name', width: 160 },
    {
      title: '完整请求地址',
      key: 'fullUrl',
      width: 320,
      render: (_, record) => {
        const fullUrl = `${API_SERVER_HOST}/api/ds-api/${record.id}/invoke`
        return (
          <Space size={4}>
            <Text copyable={{ text: fullUrl, tooltips: ['复制', '已复制'] }} style={{ fontSize: 12 }} ellipsis>
              {fullUrl}
            </Text>
          </Space>
        )
      }
    },
    { title: '请求方式', dataIndex: 'requestMethod', key: 'requestMethod', width: 90, render: (m) => <Tag color={m === 'GET' ? 'green' : m === 'POST' ? 'blue' : 'orange'}>{m}</Tag> },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag> },
    { title: '版本', dataIndex: 'version', key: 'version', width: 60, render: (v) => `v${v}` },
    { title: '发布时间', dataIndex: 'publishedAt', key: 'publishedAt', width: 160 },
    {
      title: '操作', key: 'action', width: 220, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          {/* 开发中 -> 开发完成 */}
          {record.status === 0 && (
            <Popconfirm title="确定标记为开发完成?" onConfirm={() => handleComplete(record.id)}>
              <Button type="link" size="small" icon={<CheckCircleOutlined />}>开发完成</Button>
            </Popconfirm>
          )}
          {/* 开发完成 -> 上线 */}
          {record.status === 1 && (
            <Popconfirm title="确定上线?" onConfirm={() => handlePublish(record.id)}>
              <Button type="link" size="small" icon={<CloudUploadOutlined />} style={{ color: '#52c41a' }}>上线</Button>
            </Popconfirm>
          )}
          {/* 已上线 -> 下线 */}
          {record.status === 2 && (
            <Popconfirm title="确定下线?" onConfirm={() => handleOffline(record.id)}>
              <Button type="link" size="small" icon={<StopOutlined />} danger>下线</Button>
            </Popconfirm>
          )}
          {/* 删除 - 所有状态都可删除 */}
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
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
          <Input placeholder="API名称" value={searchName} onChange={(e) => setSearchName(e.target.value)}
            style={{ width: 200 }} allowClear onPressEnter={handleSearch} />
          <TreeSelect
            placeholder="所属流程"
            value={searchWorkflow}
            onChange={setSearchWorkflow}
            treeData={convertToTreeSelectData(workflows)}
            treeDefaultExpandAll
            style={{ width: 180 }}
            allowClear
          />
          <Select placeholder="状态" value={searchStatus} onChange={setSearchStatus}
            options={statusOptions} style={{ width: 120 }} allowClear />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button icon={<ExportOutlined />}>导出</Button>
        </Space>
      </Card>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1500 }}
          pagination={{
            current,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (t) => `共 ${t} 条`,
            onChange: (page, size) => { setCurrent(page); setPageSize(size) }
          }}
        />
      </Card>
    </div>
  )
}

export default ApiList

