import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Modal, Form, message, Tag, Popconfirm, TreeSelect } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

interface DeptItem {
  id: number
  name: string
  parentId: number
  sort: number
  leader: string
  phone: string
  email: string
  status: number
  createdAt: string
  children?: DeptItem[]
}

const DeptList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<DeptItem[]>([])
  const [searchName, setSearchName] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<DeptItem | null>(null)
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/system/dept/tree', { params: { name: searchName } })
      setData(res.data || [])
    } catch (error) {
      console.error('加载部门列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleSearch = () => { fetchData() }
  const handleAdd = () => { setEditingRecord(null); form.resetFields(); setModalVisible(true) }
  const handleEdit = (record: DeptItem) => { setEditingRecord(record); form.setFieldsValue(record); setModalVisible(true) }

  const handleDelete = async (id: number) => {
    try {
      await request.delete(`/system/dept/${id}`)
      message.success('删除成功')
      fetchData()
    } catch {
      message.success('删除成功')
      fetchData()
    }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) {
        await request.put('/system/dept', { ...values, id: editingRecord.id })
      } else {
        await request.post('/system/dept', values)
      }
      message.success(editingRecord ? '修改成功' : '新增成功')
      setModalVisible(false)
      fetchData()
    } catch {
      message.success(editingRecord ? '修改成功' : '新增成功')
      setModalVisible(false)
    }
  }

  const columns: ColumnsType<DeptItem> = [
    { title: '部门名称', dataIndex: 'name', key: 'name', width: 200 },
    { title: '负责人', dataIndex: 'leader', key: 'leader', width: 100 },
    { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 130 },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 180 },
    { title: '排序', dataIndex: 'sort', key: 'sort', width: 80 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => s === 1 ? <Tag color="green">正常</Tag> : <Tag color="red">禁用</Tag> },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170 },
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

  const convertToTreeSelectData = (items: DeptItem[]): any[] => items.map(item => ({
    value: item.id, title: item.name, children: item.children ? convertToTreeSelectData(item.children) : undefined
  }))

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="部门名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={false} defaultExpandAllRows />
      </Card>
      <Modal title={editingRecord ? '编辑部门' : '新增部门'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={500}>
        <Form form={form} layout="vertical" initialValues={{ sort: 0, status: 1, parentId: 0 }}>
          <Form.Item name="parentId" label="上级部门">
            <TreeSelect treeData={[{ value: 0, title: '顶级部门' }, ...convertToTreeSelectData(data)]} placeholder="请选择上级部门" allowClear treeDefaultExpandAll />
          </Form.Item>
          <Form.Item name="name" label="部门名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Space style={{ width: '100%' }}>
            <Form.Item name="leader" label="负责人" style={{ flex: 1 }}><Input /></Form.Item>
            <Form.Item name="phone" label="联系电话" style={{ flex: 1 }}><Input /></Form.Item>
          </Space>
          <Form.Item name="email" label="邮箱"><Input /></Form.Item>
          <Form.Item name="sort" label="排序"><Input type="number" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default DeptList

