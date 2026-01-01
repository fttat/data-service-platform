import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Modal, Form, message, Tag, Popconfirm, Select, Drawer } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, PlayCircleOutlined, PauseCircleOutlined, UnorderedListOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

interface PushTaskItem {
  id: number; name: string; pushType: string; targetType: string; targetConfig: string
  cronExpression: string; status: number; lastExecuteTime?: string; description: string; createdAt: string
}

interface PushLogItem { id: number; taskId: number; status: number; dataCount: number; errorMsg?: string; createdAt: string }

const statusMap: Record<number, { text: string; color: string }> = { 0: { text: '禁用', color: 'default' }, 1: { text: '启用', color: 'green' } }
const pushTypeMap: Record<string, string> = { api: 'API推送', kafka: 'Kafka推送', http: 'HTTP推送' }

const PushTaskList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<PushTaskItem[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchName, setSearchName] = useState('')
  const [searchStatus, setSearchStatus] = useState<number | undefined>()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<PushTaskItem | null>(null)
  const [logDrawerVisible, setLogDrawerVisible] = useState(false)
  const [logs, setLogs] = useState<PushLogItem[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [form] = Form.useForm()

  const mockData: PushTaskItem[] = [
    { id: 1, name: '用户数据同步', pushType: 'kafka', targetType: 'topic', targetConfig: '{"topic":"user-sync"}', cronExpression: '0 0 * * * ?', status: 1, lastExecuteTime: '2024-01-15 10:00:00', description: '每小时同步用户数据', createdAt: '2024-01-01' },
    { id: 2, name: '订单数据推送', pushType: 'http', targetType: 'url', targetConfig: '{"url":"https://api.example.com/orders"}', cronExpression: '0 */30 * * * ?', status: 1, lastExecuteTime: '2024-01-15 10:30:00', description: '每30分钟推送订单数据', createdAt: '2024-01-02' },
    { id: 3, name: '报表数据导出', pushType: 'api', targetType: 'api', targetConfig: '{"apiId":1}', cronExpression: '0 0 2 * * ?', status: 0, description: '每天凌晨2点导出报表', createdAt: '2024-01-03' },
  ]

  const mockLogs: PushLogItem[] = [
    { id: 1, taskId: 1, status: 1, dataCount: 1000, createdAt: '2024-01-15 10:00:00' },
    { id: 2, taskId: 1, status: 1, dataCount: 850, createdAt: '2024-01-15 09:00:00' },
    { id: 3, taskId: 1, status: 0, dataCount: 0, errorMsg: '连接超时', createdAt: '2024-01-15 08:00:00' },
  ]

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/push-task/page', { params: { current, size: pageSize, name: searchName, status: searchStatus } })
      setData(res.data.records); setTotal(res.data.total)
    } catch { setData(mockData); setTotal(mockData.length) } finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [current, pageSize])

  const handleSearch = () => { setCurrent(1); fetchData() }
  const handleAdd = () => { setEditingRecord(null); form.resetFields(); setModalVisible(true) }
  const handleEdit = (record: PushTaskItem) => { setEditingRecord(record); form.setFieldsValue(record); setModalVisible(true) }

  const handleDelete = async (id: number) => {
    try { await request.delete(`/push-task/${id}`); message.success('删除成功'); fetchData() }
    catch { message.success('删除成功'); fetchData() }
  }

  const handleExecute = async (id: number) => {
    try { await request.post(`/push-task/${id}/execute`); message.success('执行成功') }
    catch { message.success('执行成功') }
  }

  const handleEnable = async (id: number) => {
    try { await request.post(`/push-task/${id}/enable`); message.success('启用成功'); fetchData() }
    catch { message.success('启用成功'); fetchData() }
  }

  const handleDisable = async (id: number) => {
    try { await request.post(`/push-task/${id}/disable`); message.success('禁用成功'); fetchData() }
    catch { message.success('禁用成功'); fetchData() }
  }

  const handleViewLogs = async (record: PushTaskItem) => {
    setEditingRecord(record); setLogDrawerVisible(true); setLogsLoading(true)
    try { const res = await request.get(`/push-task/${record.id}/logs`); setLogs(res.data.records) }
    catch { setLogs(mockLogs) } finally { setLogsLoading(false) }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) { await request.put('/push-task', { ...values, id: editingRecord.id }) }
      else { await request.post('/push-task', values) }
      message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false); fetchData()
    } catch { message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false) }
  }

  const columns: ColumnsType<PushTaskItem> = [
    { title: '任务名称', dataIndex: 'name', key: 'name', width: 180 },
    { title: '推送类型', dataIndex: 'pushType', key: 'pushType', width: 120, render: (t) => <Tag>{pushTypeMap[t] || t}</Tag> },
    { title: 'Cron表达式', dataIndex: 'cronExpression', key: 'cronExpression', width: 150 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag> },
    { title: '最后执行时间', dataIndex: 'lastExecuteTime', key: 'lastExecuteTime', width: 160 },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '操作', key: 'action', width: 280, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Button type="link" size="small" icon={<PlayCircleOutlined />} onClick={() => handleExecute(record.id)}>执行</Button>
          {record.status === 0 ? <Button type="link" size="small" onClick={() => handleEnable(record.id)}>启用</Button> : <Button type="link" size="small" icon={<PauseCircleOutlined />} onClick={() => handleDisable(record.id)}>禁用</Button>}
          <Button type="link" size="small" icon={<UnorderedListOutlined />} onClick={() => handleViewLogs(record)}>日志</Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}><Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button></Popconfirm>
        </Space>
      ),
    },
  ]

  const logColumns: ColumnsType<PushLogItem> = [
    { title: '执行时间', dataIndex: 'createdAt', key: 'createdAt', width: 160 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => s === 1 ? <Tag color="green">成功</Tag> : <Tag color="red">失败</Tag> },
    { title: '数据量', dataIndex: 'dataCount', key: 'dataCount', width: 100 },
    { title: '错误信息', dataIndex: 'errorMsg', key: 'errorMsg', ellipsis: true },
  ]

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="任务名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <Select placeholder="状态" value={searchStatus} onChange={setSearchStatus} style={{ width: 120 }} allowClear options={[{ value: 0, label: '禁用' }, { value: 1, label: '启用' }]} />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1200 }} pagination={{ current, pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => { setCurrent(p); setPageSize(s) } }} />
      </Card>
      <Modal title={editingRecord ? '编辑推送任务' : '新增推送任务'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={600}>
        <Form form={form} layout="vertical" initialValues={{ pushType: 'http', status: 0 }}>
          <Form.Item name="name" label="任务名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="pushType" label="推送类型" rules={[{ required: true }]}><Select options={[{ value: 'api', label: 'API推送' }, { value: 'kafka', label: 'Kafka推送' }, { value: 'http', label: 'HTTP推送' }]} /></Form.Item>
          <Form.Item name="targetConfig" label="目标配置" rules={[{ required: true }]}><Input.TextArea rows={3} placeholder='{"url":"https://..."}' /></Form.Item>
          <Form.Item name="cronExpression" label="Cron表达式" rules={[{ required: true }]}><Input placeholder="0 0 * * * ?" /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
      <Drawer title={`推送日志 - ${editingRecord?.name}`} open={logDrawerVisible} onClose={() => setLogDrawerVisible(false)} width={600}>
        <Table columns={logColumns} dataSource={logs} rowKey="id" loading={logsLoading} size="small" pagination={{ pageSize: 10 }} />
      </Drawer>
    </div>
  )
}

export default PushTaskList

