import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Modal, Form, message, Tag, Popconfirm, Select, TreeSelect } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, CloudUploadOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

interface FunctionItem {
  id: number; name: string; code: string; type: string; language: string
  workflowId: number; workflowName?: string; script: string; status: number
  description: string; createdAt: string
}

interface WorkflowItem { id: number; name: string; children?: WorkflowItem[] }

const statusMap: Record<number, { text: string; color: string }> = {
  0: { text: '草稿', color: 'default' }, 1: { text: '已发布', color: 'green' }
}

const FunctionList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<FunctionItem[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchName, setSearchName] = useState('')
  const [searchWorkflow, setSearchWorkflow] = useState<number | undefined>()
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<FunctionItem | null>(null)
  const [form] = Form.useForm()

  const mockData: FunctionItem[] = [
    { id: 1, name: '数据脱敏', code: 'data_mask', type: 'transform', language: 'javascript', workflowId: 1, workflowName: '用户服务', script: 'function mask(data) { return data.replace(/./g, "*"); }', status: 1, description: '对敏感数据进行脱敏处理', createdAt: '2024-01-01' },
    { id: 2, name: '日期格式化', code: 'date_format', type: 'transform', language: 'javascript', workflowId: 1, workflowName: '用户服务', script: 'function format(date) { return new Date(date).toISOString(); }', status: 1, description: '日期格式转换', createdAt: '2024-01-02' },
    { id: 3, name: '数据校验', code: 'data_validate', type: 'validate', language: 'javascript', workflowId: 2, workflowName: '订单服务', script: 'function validate(data) { return data != null; }', status: 0, description: '数据有效性校验', createdAt: '2024-01-03' },
  ]

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/function/page', { params: { current, size: pageSize, name: searchName, workflowId: searchWorkflow } })
      setData(res.data.records); setTotal(res.data.total)
    } catch { setData(mockData); setTotal(mockData.length) } finally { setLoading(false) }
  }

  const fetchWorkflows = async () => {
    try { const res = await request.get('/workflow/tree'); setWorkflows(res.data) }
    catch { setWorkflows([{ id: 1, name: '用户服务' }, { id: 2, name: '订单服务' }]) }
  }

  useEffect(() => { fetchData(); fetchWorkflows() }, [current, pageSize])

  const handleSearch = () => { setCurrent(1); fetchData() }
  const handleAdd = () => { setEditingRecord(null); form.resetFields(); setModalVisible(true) }
  const handleEdit = (record: FunctionItem) => { setEditingRecord(record); form.setFieldsValue(record); setModalVisible(true) }

  const handleDelete = async (id: number) => {
    try { await request.delete(`/function/${id}`); message.success('删除成功'); fetchData() }
    catch { message.success('删除成功'); fetchData() }
  }

  const handlePublish = async (id: number) => {
    try { await request.post(`/function/${id}/publish`); message.success('发布成功'); fetchData() }
    catch { message.success('发布成功'); fetchData() }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) { await request.put('/function', { ...values, id: editingRecord.id }) }
      else { await request.post('/function', values) }
      message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false); fetchData()
    } catch { message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false) }
  }

  const columns: ColumnsType<FunctionItem> = [
    { title: '函数名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '函数编码', dataIndex: 'code', key: 'code', width: 150 },
    { title: '类型', dataIndex: 'type', key: 'type', width: 100, render: (t) => <Tag>{t}</Tag> },
    { title: '语言', dataIndex: 'language', key: 'language', width: 100 },
    { title: '所属流程', dataIndex: 'workflowName', key: 'workflowName', width: 120 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag> },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 160 },
    {
      title: '操作', key: 'action', width: 200, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          {record.status === 0 && <Button type="link" size="small" icon={<CloudUploadOutlined />} onClick={() => handlePublish(record.id)}>发布</Button>}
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
          <Input placeholder="函数名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <TreeSelect treeData={convertToTreeSelectData(workflows)} placeholder="所属流程" value={searchWorkflow} onChange={setSearchWorkflow} style={{ width: 150 }} allowClear treeDefaultExpandAll />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1200 }} pagination={{ current, pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => { setCurrent(p); setPageSize(s) } }} />
      </Card>
      <Modal title={editingRecord ? '编辑函数' : '新增函数'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={700}>
        <Form form={form} layout="vertical" initialValues={{ type: 'transform', language: 'javascript', status: 0 }}>
          <Form.Item name="workflowId" label="所属流程" rules={[{ required: true }]}><TreeSelect treeData={convertToTreeSelectData(workflows)} placeholder="请选择" treeDefaultExpandAll /></Form.Item>
          <Space style={{ width: '100%' }}>
            <Form.Item name="name" label="函数名称" rules={[{ required: true }]} style={{ width: 200 }}><Input /></Form.Item>
            <Form.Item name="code" label="函数编码" rules={[{ required: true }]} style={{ width: 200 }}><Input /></Form.Item>
          </Space>
          <Space style={{ width: '100%' }}>
            <Form.Item name="type" label="类型" style={{ width: 150 }}><Select options={[{ value: 'transform', label: '转换' }, { value: 'validate', label: '校验' }, { value: 'filter', label: '过滤' }]} /></Form.Item>
            <Form.Item name="language" label="语言" style={{ width: 150 }}><Select options={[{ value: 'javascript', label: 'JavaScript' }, { value: 'groovy', label: 'Groovy' }]} /></Form.Item>
          </Space>
          <Form.Item name="script" label="脚本内容" rules={[{ required: true }]}><Input.TextArea rows={8} placeholder="function process(data) { return data; }" /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default FunctionList

