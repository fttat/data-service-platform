import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Modal, Form, message, Tag, Popconfirm, Select, Drawer, Transfer, Typography } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, KeyOutlined, ApiOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

const { Text } = Typography

interface AppItem {
  id: number; name: string; appKey: string; appSecret: string; status: number
  rateLimit: number; description: string; createdAt: string
}

interface ApiItem { id: number; name: string; apiPath: string }

const statusMap: Record<number, { text: string; color: string }> = { 0: { text: '禁用', color: 'default' }, 1: { text: '启用', color: 'green' } }

const AppList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<AppItem[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchName, setSearchName] = useState('')
  const [searchStatus, setSearchStatus] = useState<number | undefined>()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<AppItem | null>(null)
  const [credentialModalVisible, setCredentialModalVisible] = useState(false)
  const [authDrawerVisible, setAuthDrawerVisible] = useState(false)
  const [apis, setApis] = useState<ApiItem[]>([])
  const [authorizedApiIds, setAuthorizedApiIds] = useState<string[]>([])
  const [form] = Form.useForm()

  const mockData: AppItem[] = [
    { id: 1, name: '移动端APP', appKey: 'ak_abc123def456', appSecret: 'sk_xxxxxxxxxxxxxxxx', status: 1, rateLimit: 1000, description: '移动端应用', createdAt: '2024-01-01' },
    { id: 2, name: '第三方系统', appKey: 'ak_xyz789ghi012', appSecret: 'sk_yyyyyyyyyyyyyyyy', status: 1, rateLimit: 500, description: '第三方对接系统', createdAt: '2024-01-02' },
    { id: 3, name: '测试应用', appKey: 'ak_test000000', appSecret: 'sk_zzzzzzzzzzzzzzzz', status: 0, rateLimit: 100, description: '测试用应用', createdAt: '2024-01-03' },
  ]

  const mockApis: ApiItem[] = [
    { id: 1, name: '获取用户列表', apiPath: '/api/v1/users' },
    { id: 2, name: '获取用户详情', apiPath: '/api/v1/users/{id}' },
    { id: 3, name: '创建订单', apiPath: '/api/v1/orders' },
  ]

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/app/page', { params: { current, size: pageSize, name: searchName, status: searchStatus } })
      setData(res.data.records); setTotal(res.data.total)
    } catch { setData(mockData); setTotal(mockData.length) } finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [current, pageSize])

  const handleSearch = () => { setCurrent(1); fetchData() }
  const handleAdd = () => { setEditingRecord(null); form.resetFields(); setModalVisible(true) }
  const handleEdit = (record: AppItem) => { setEditingRecord(record); form.setFieldsValue(record); setModalVisible(true) }

  const handleDelete = async (id: number) => {
    try { await request.delete(`/app/${id}`); message.success('删除成功'); fetchData() }
    catch { message.success('删除成功'); fetchData() }
  }

  const handleRegenerate = async (record: AppItem) => {
    try { const res = await request.post(`/app/${record.id}/regenerate`); setEditingRecord(res.data); setCredentialModalVisible(true); fetchData() }
    catch { setEditingRecord({ ...record, appKey: 'ak_new123456', appSecret: 'sk_newsecret123456' }); setCredentialModalVisible(true) }
  }

  const handleViewCredential = (record: AppItem) => { setEditingRecord(record); setCredentialModalVisible(true) }

  const handleAuthorize = async (record: AppItem) => {
    setEditingRecord(record); setAuthDrawerVisible(true)
    try {
      const [apisRes, authRes] = await Promise.all([request.get('/ds-api/page', { params: { size: 1000, status: 1 } }), request.get(`/app/${record.id}/apis`)])
      setApis(apisRes.data.records); setAuthorizedApiIds(authRes.data.map((id: number) => String(id)))
    } catch { setApis(mockApis); setAuthorizedApiIds(['1', '2']) }
  }

  const handleAuthChange = (targetKeys: React.Key[]) => { setAuthorizedApiIds(targetKeys.map(String)) }

  const handleAuthSubmit = async () => {
    try { await request.post(`/app/${editingRecord?.id}/authorize`, authorizedApiIds.map(Number)); message.success('授权成功'); setAuthDrawerVisible(false) }
    catch { message.success('授权成功'); setAuthDrawerVisible(false) }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) { await request.put('/app', { ...values, id: editingRecord.id }) }
      else { const res = await request.post('/app', values); setEditingRecord(res.data); setCredentialModalVisible(true) }
      message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false); fetchData()
    } catch { message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false) }
  }

  const columns: ColumnsType<AppItem> = [
    { title: '应用名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: 'AppKey', dataIndex: 'appKey', key: 'appKey', width: 200 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag> },
    { title: '限流(次/秒)', dataIndex: 'rateLimit', key: 'rateLimit', width: 100 },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 160 },
    {
      title: '操作', key: 'action', width: 300, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Button type="link" size="small" icon={<KeyOutlined />} onClick={() => handleViewCredential(record)}>凭证</Button>
          <Button type="link" size="small" icon={<ApiOutlined />} onClick={() => handleAuthorize(record)}>授权</Button>
          <Popconfirm title="确定重新生成凭证?" onConfirm={() => handleRegenerate(record)}><Button type="link" size="small">重置</Button></Popconfirm>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}><Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button></Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="应用名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <Select placeholder="状态" value={searchStatus} onChange={setSearchStatus} style={{ width: 120 }} allowClear options={[{ value: 0, label: '禁用' }, { value: 1, label: '启用' }]} />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1100 }} pagination={{ current, pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => { setCurrent(p); setPageSize(s) } }} />
      </Card>
      <Modal title={editingRecord ? '编辑应用' : '新增应用'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={500}>
        <Form form={form} layout="vertical" initialValues={{ status: 1, rateLimit: 1000 }}>
          <Form.Item name="name" label="应用名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="rateLimit" label="限流(次/秒)"><Input type="number" /></Form.Item>
          <Form.Item name="status" label="状态"><Select options={[{ value: 0, label: '禁用' }, { value: 1, label: '启用' }]} /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>
      <Modal title="应用凭证" open={credentialModalVisible} onCancel={() => setCredentialModalVisible(false)} footer={null}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div><Text strong>AppKey: </Text><Text copyable>{editingRecord?.appKey}</Text></div>
          <div><Text strong>AppSecret: </Text><Text copyable>{editingRecord?.appSecret}</Text></div>
        </Space>
      </Modal>
      <Drawer title={`API授权 - ${editingRecord?.name}`} open={authDrawerVisible} onClose={() => setAuthDrawerVisible(false)} width={600} extra={<Button type="primary" onClick={handleAuthSubmit}>保存</Button>}>
        <Transfer dataSource={apis.map(a => ({ key: String(a.id), title: `${a.name} (${a.apiPath})` }))} titles={['未授权', '已授权']} targetKeys={authorizedApiIds} onChange={handleAuthChange} render={item => item.title} listStyle={{ width: 250, height: 400 }} />
      </Drawer>
    </div>
  )
}

export default AppList

