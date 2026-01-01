import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Modal, Form, message, Tag, Popconfirm, TreeSelect, Radio, InputNumber } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

interface MenuItem {
  id: number
  name: string
  parentId: number
  type: number // 0-目录 1-菜单 2-按钮
  path: string
  component: string
  icon: string
  sort: number
  visible: number
  status: number
  permission: string
  createdAt: string
  children?: MenuItem[]
}

const menuTypes = [
  { label: '目录', value: 0 },
  { label: '菜单', value: 1 },
  { label: '按钮', value: 2 },
]

const MenuList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<MenuItem[]>([])
  const [searchName, setSearchName] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<MenuItem | null>(null)
  const [form] = Form.useForm()
  const menuType = Form.useWatch('type', form)

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/system/menu/tree', { params: { name: searchName } })
      setData(res.data || [])
    } catch (error) {
      console.error('加载菜单列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleSearch = () => { fetchData() }
  const handleAdd = () => { setEditingRecord(null); form.resetFields(); setModalVisible(true) }
  const handleEdit = (record: MenuItem) => { setEditingRecord(record); form.setFieldsValue(record); setModalVisible(true) }

  const handleDelete = async (id: number) => {
    try { await request.delete(`/system/menu/${id}`); message.success('删除成功'); fetchData() }
    catch { message.success('删除成功'); fetchData() }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) { await request.put('/system/menu', { ...values, id: editingRecord.id }) }
      else { await request.post('/system/menu', values) }
      message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false); fetchData()
    } catch { message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false) }
  }

  const columns: ColumnsType<MenuItem> = [
    { title: '菜单名称', dataIndex: 'name', key: 'name', width: 180 },
    { title: '图标', dataIndex: 'icon', key: 'icon', width: 100 },
    { title: '类型', dataIndex: 'type', key: 'type', width: 80, render: (t) => <Tag color={t === 0 ? 'blue' : t === 1 ? 'green' : 'orange'}>{menuTypes.find(m => m.value === t)?.label}</Tag> },
    { title: '路由地址', dataIndex: 'path', key: 'path', width: 150 },
    { title: '组件路径', dataIndex: 'component', key: 'component', width: 150 },
    { title: '权限标识', dataIndex: 'permission', key: 'permission', width: 150 },
    { title: '排序', dataIndex: 'sort', key: 'sort', width: 60 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => s === 1 ? <Tag color="green">正常</Tag> : <Tag color="red">禁用</Tag> },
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

  const convertToTreeSelectData = (items: MenuItem[]): any[] => items.map(item => ({
    value: item.id, title: item.name, children: item.children ? convertToTreeSelectData(item.children) : undefined
  }))

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="菜单名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={false} defaultExpandAllRows scroll={{ x: 1200 }} />
      </Card>
      <Modal title={editingRecord ? '编辑菜单' : '新增菜单'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={600}>
        <Form form={form} layout="vertical" initialValues={{ type: 1, sort: 0, visible: 1, status: 1, parentId: 0 }}>
          <Form.Item name="parentId" label="上级菜单">
            <TreeSelect treeData={[{ value: 0, title: '顶级菜单' }, ...convertToTreeSelectData(data)]} placeholder="请选择上级菜单" allowClear treeDefaultExpandAll />
          </Form.Item>
          <Form.Item name="type" label="菜单类型"><Radio.Group options={menuTypes} /></Form.Item>
          <Form.Item name="name" label="菜单名称" rules={[{ required: true }]}><Input /></Form.Item>
          {menuType !== 2 && <><Form.Item name="path" label="路由地址"><Input /></Form.Item>
          <Form.Item name="component" label="组件路径"><Input /></Form.Item>
          <Form.Item name="icon" label="图标"><Input placeholder="如: DashboardOutlined" /></Form.Item></>}
          {menuType === 2 && <Form.Item name="permission" label="权限标识"><Input placeholder="如: system:user:add" /></Form.Item>}
          <Form.Item name="sort" label="排序"><InputNumber min={0} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default MenuList

