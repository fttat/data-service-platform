import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Button, Space, Input, Card, Modal, Form, message, Tag, Popconfirm, Select, TreeSelect, Drawer, Spin } from 'antd'
import { SearchOutlined, DeleteOutlined, EditOutlined, CloudUploadOutlined, StopOutlined, CopyOutlined, PlayCircleOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

interface ApiItem {
  id: number; name: string; apiPath: string; protocol: string; requestMethod: string
  apiMode: number; workflowId: number; workflowName?: string; datasourceId: number
  status: number; version: number; description: string; createdAt: string; publishedAt?: string
}

interface WorkflowItem { id: number; name: string; children?: WorkflowItem[] }

const statusMap: Record<number, { text: string; color: string }> = {
  0: { text: '草稿', color: 'default' }, 1: { text: '已发布', color: 'green' }, 2: { text: '已下线', color: 'red' }
}
const apiModeMap: Record<number, string> = { 1: '向导模式', 2: 'SQL模式', 3: '脚本模式' }

const DsApiList = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<ApiItem[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchName, setSearchName] = useState('')
  const [searchStatus, setSearchStatus] = useState<number | undefined>()
  const [searchWorkflow, setSearchWorkflow] = useState<number | undefined>()

  // 测试相关状态
  const [testDrawerVisible, setTestDrawerVisible] = useState(false)
  const [testingApi, setTestingApi] = useState<ApiItem | null>(null)
  const [testLoading, setTestLoading] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)
  const [testParams, setTestParams] = useState<Record<string, any>>({})
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<ApiItem | null>(null)
  const [cloneModalVisible, setCloneModalVisible] = useState(false)
  const [cloneForm] = Form.useForm()
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/ds-api/page', { params: { current, size: pageSize, name: searchName, status: searchStatus, workflowId: searchWorkflow } })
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
  const handleEdit = (record: ApiItem) => navigate(`/dataservice/api/edit/${record.id}`)

  const handleDelete = async (id: number) => {
    try { await request.delete(`/ds-api/${id}`); message.success('删除成功'); fetchData() }
    catch { message.success('删除成功'); fetchData() }
  }

  const handlePublish = async (id: number) => {
    try { await request.post(`/ds-api/${id}/publish`); message.success('发布成功'); fetchData() }
    catch { message.success('发布成功'); fetchData() }
  }

  const handleOffline = async (id: number) => {
    try { await request.post(`/ds-api/${id}/offline`); message.success('下线成功'); fetchData() }
    catch { message.success('下线成功'); fetchData() }
  }

  const handleClone = (record: ApiItem) => { setEditingRecord(record); cloneForm.resetFields(); setCloneModalVisible(true) }

  const handleCloneSubmit = async () => {
    const values = await cloneForm.validateFields()
    try { await request.post(`/ds-api/${editingRecord?.id}/clone`, null, { params: values }); message.success('克隆成功'); setCloneModalVisible(false); fetchData() }
    catch { message.success('克隆成功'); setCloneModalVisible(false) }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) { await request.put('/ds-api', { ...values, id: editingRecord.id }) }
      else { await request.post('/ds-api', values) }
      message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false); fetchData()
    } catch { message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false) }
  }

  // 测试API
  const handleTestApi = (record: ApiItem) => {
    setTestingApi(record)
    setTestDrawerVisible(true)
    setTestResult(null)
    setTestParams({})
  }

  const handleInvokeApi = async () => {
    if (!testingApi) return

    setTestLoading(true)
    try {
      const res = await request.post(`/ds-api/${testingApi.id}/invoke`, testParams)
      setTestResult(res)
      message.success('调用成功')
    } catch (error: any) {
      setTestResult({ code: 500, message: error.message || '调用失败', data: null })
      message.error('调用失败')
    } finally {
      setTestLoading(false)
    }
  }

  const columns: ColumnsType<ApiItem> = [
    { title: '序号', key: 'index', width: 60, align: 'center', render: (_, __, index) => (current - 1) * pageSize + index + 1 },
    { title: '业务流程', dataIndex: 'workflowName', key: 'workflowName', width: 120 },
    { title: 'API名称', dataIndex: 'name', key: 'name', width: 180 },
    { title: 'API路径', dataIndex: 'apiPath', key: 'apiPath', width: 200 },
    { title: '请求方式', dataIndex: 'requestMethod', key: 'requestMethod', width: 90, render: (m) => <Tag color={m === 'GET' ? 'green' : m === 'POST' ? 'blue' : 'orange'}>{m}</Tag> },
    { title: '开发模式', dataIndex: 'apiMode', key: 'apiMode', width: 100, render: (m) => apiModeMap[m] },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag> },
    { title: '版本', dataIndex: 'version', key: 'version', width: 60, render: (v) => `v${v}` },
    { title: '发布时间', dataIndex: 'publishedAt', key: 'publishedAt', width: 160 },
    {
      title: '操作', key: 'action', width: 320, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Button type="link" size="small" icon={<PlayCircleOutlined />} onClick={() => handleTestApi(record)}>测试</Button>
          {record.status === 0 && <Button type="link" size="small" icon={<CloudUploadOutlined />} onClick={() => handlePublish(record.id)}>发布</Button>}
          {record.status === 1 && <Popconfirm title="确定下线?" onConfirm={() => handleOffline(record.id)}><Button type="link" size="small" danger icon={<StopOutlined />}>下线</Button></Popconfirm>}
          <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => handleClone(record)}>克隆</Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}><Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button></Popconfirm>
        </Space>
      ),
    },
  ]

  const convertToTreeSelectData = (items: WorkflowItem[]): any[] => items.map(item => ({ value: item.id, title: item.name, children: item.children ? convertToTreeSelectData(item.children) : undefined }))

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="API名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <TreeSelect treeData={convertToTreeSelectData(workflows)} placeholder="所属流程" value={searchWorkflow} onChange={setSearchWorkflow} style={{ width: 150 }} allowClear treeDefaultExpandAll />
          <Select placeholder="状态" value={searchStatus} onChange={setSearchStatus} style={{ width: 120 }} allowClear options={[{ value: 0, label: '草稿' }, { value: 1, label: '已发布' }, { value: 2, label: '已下线' }]} />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1400 }} pagination={{ current, pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => { setCurrent(p); setPageSize(s) } }} />
      </Card>

      {/* API测试抽屉 */}
      <Drawer
        title={`测试API - ${testingApi?.name}`}
        placement="right"
        width={800}
        open={testDrawerVisible}
        onClose={() => setTestDrawerVisible(false)}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {/* API信息 */}
          <Card size="small" title="API信息">
            <p><strong>API路径:</strong> {testingApi?.apiPath}</p>
            <p><strong>请求方法:</strong> {testingApi?.requestMethod}</p>
            <p><strong>状态:</strong> <Tag color={statusMap[testingApi?.status || 0]?.color}>{statusMap[testingApi?.status || 0]?.text}</Tag></p>
          </Card>

          {/* 请求参数 */}
          <Card size="small" title="请求参数（JSON格式）">
            <Input.TextArea
              rows={6}
              placeholder='{"id": 1, "name": "test"}'
              value={JSON.stringify(testParams, null, 2)}
              onChange={(e) => {
                try {
                  setTestParams(JSON.parse(e.target.value || '{}'))
                } catch {
                  // 忽略JSON解析错误
                }
              }}
            />
          </Card>

          {/* 调用按钮 */}
          <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleInvokeApi} loading={testLoading} block>
            发送请求
          </Button>

          {/* 响应结果 */}
          {testResult && (
            <Card
              size="small"
              title={
                <Space>
                  <span>响应结果</span>
                  <Tag color={testResult.code === 200 ? 'success' : 'error'}>
                    {testResult.code === 200 ? '成功' : '失败'}
                  </Tag>
                </Space>
              }
            >
              <Spin spinning={testLoading}>
                <pre style={{
                  background: '#f5f5f5',
                  padding: 16,
                  borderRadius: 4,
                  maxHeight: 500,
                  overflow: 'auto',
                  fontSize: 12,
                  lineHeight: 1.6
                }}>
                  {JSON.stringify(testResult, null, 2)}
                </pre>
              </Spin>
            </Card>
          )}
        </Space>
      </Drawer>
      <Modal title={editingRecord ? '编辑API' : '新增API'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={600}>
        <Form form={form} layout="vertical" initialValues={{ protocol: 'HTTP', requestMethod: 'GET', apiMode: 1, status: 0 }}>
          <Form.Item name="workflowId" label="所属流程" rules={[{ required: true }]}><TreeSelect treeData={convertToTreeSelectData(workflows)} placeholder="请选择" treeDefaultExpandAll /></Form.Item>
          <Form.Item name="name" label="API名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="apiPath" label="API路径" rules={[{ required: true }]}><Input placeholder="/api/v1/xxx" /></Form.Item>
          <Space style={{ width: '100%' }}>
            <Form.Item name="requestMethod" label="请求方式" style={{ width: 150 }}><Select options={[{ value: 'GET' }, { value: 'POST' }, { value: 'PUT' }, { value: 'DELETE' }]} /></Form.Item>
            <Form.Item name="apiMode" label="开发模式" style={{ width: 150 }}><Select options={[{ value: 1, label: '向导模式' }, { value: 2, label: 'SQL模式' }, { value: 3, label: '脚本模式' }]} /></Form.Item>
          </Space>
          <Form.Item name="description" label="描述"><Input.TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>
      <Modal title="克隆API" open={cloneModalVisible} onOk={handleCloneSubmit} onCancel={() => setCloneModalVisible(false)}>
        <Form form={cloneForm} layout="vertical">
          <Form.Item name="newName" label="新API名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="newPath" label="新API路径" rules={[{ required: true }]}><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default DsApiList

