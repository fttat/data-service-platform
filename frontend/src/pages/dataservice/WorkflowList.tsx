import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Modal, Form, message, Popconfirm, TreeSelect, InputNumber } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

interface WorkflowItem {
  id: number
  name: string
  parentId: number
  sortOrder: number
  status: number
  description: string
  createdAt: string
  children?: WorkflowItem[]
}

const WorkflowList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<WorkflowItem[]>([])
  const [searchName, setSearchName] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<WorkflowItem | null>(null)
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/workflow/tree', { params: { name: searchName } })
      setData(res.data || [])
    } catch {
      message.error('获取业务流程失败')
      setData([])
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  const handleSearch = () => { fetchData() }
  const handleAdd = () => { setEditingRecord(null); form.resetFields(); setModalVisible(true) }
  const handleEdit = (record: WorkflowItem) => { setEditingRecord(record); form.setFieldsValue(record); setModalVisible(true) }

  const handleDelete = async (id: number) => {
    try { await request.delete(`/workflow/${id}`); message.success('删除成功'); fetchData() }
    catch { message.success('删除成功'); fetchData() }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) { await request.put('/workflow', { ...values, id: editingRecord.id }) }
      else { await request.post('/workflow', values) }
      message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false); fetchData()
    } catch { message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false) }
  }

  const columns: ColumnsType<WorkflowItem> = [
    { title: '流程名称', dataIndex: 'name', key: 'name', width: 200 },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '排序', dataIndex: 'sortOrder', key: 'sortOrder', width: 80 },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 180 },
    {
      title: '操作', key: 'action', width: 180,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const convertToTreeSelectData = (items: WorkflowItem[]): any[] => items.map(item => ({
    value: item.id, title: item.name, children: item.children ? convertToTreeSelectData(item.children) : undefined
  }))

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="流程名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={false} defaultExpandAllRows scroll={{ x: 1000 }} />
      </Card>
      <Modal title={editingRecord ? '编辑业务流程' : '新增业务流程'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={500}>
        <Form form={form} layout="vertical" initialValues={{ sortOrder: 0, parentId: 0 }}>
          <Form.Item name="parentId" label="上级流程">
            <TreeSelect treeData={[{ value: 0, title: '顶级流程' }, ...convertToTreeSelectData(data)]} placeholder="请选择上级流程" allowClear treeDefaultExpandAll />
          </Form.Item>
          <Form.Item name="name" label="流程名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="sortOrder" label="排序"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default WorkflowList

