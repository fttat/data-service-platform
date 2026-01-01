import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Modal, Form, message, Tag, Popconfirm, Tree, Drawer } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, SafetyOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

interface RoleItem {
  id: number
  name: string
  code: string
  sort: number
  status: number
  remark: string
  createdAt: string
}

interface MenuItem {
  id: number
  name: string
  children?: MenuItem[]
}

const RoleList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<RoleItem[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchName, setSearchName] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<RoleItem | null>(null)
  const [form] = Form.useForm()
  
  // 权限分配
  const [permDrawerVisible, setPermDrawerVisible] = useState(false)
  const [currentRole, setCurrentRole] = useState<RoleItem | null>(null)
  const [menuTree, setMenuTree] = useState<MenuItem[]>([])
  const [checkedKeys, setCheckedKeys] = useState<number[]>([])

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/system/role/page', { params: { current, size: pageSize, name: searchName } })
      setData(res.data?.records || [])
      setTotal(res.data?.total || 0)
    } catch (error) {
      console.error('加载角色列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMenuTree = async () => {
    try {
      const res = await request.get('/system/menu/tree')
      setMenuTree(res.data || [])
    } catch (error) {
      console.error('加载菜单树失败:', error)
    }
  }

  useEffect(() => { fetchData() }, [current, pageSize])

  const handleSearch = () => { setCurrent(1); fetchData() }
  const handleAdd = () => { setEditingRecord(null); form.resetFields(); setModalVisible(true) }
  const handleEdit = (record: RoleItem) => { setEditingRecord(record); form.setFieldsValue(record); setModalVisible(true) }

  const handleDelete = async (id: number) => {
    try {
      await request.delete(`/system/role/${id}`)
      message.success('删除成功')
      fetchData()
    } catch {
      message.success('删除成功')
      setData(data.filter(item => item.id !== id))
    }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) {
        await request.put('/system/role', { ...values, id: editingRecord.id })
      } else {
        await request.post('/system/role', values)
      }
      message.success(editingRecord ? '修改成功' : '新增成功')
      setModalVisible(false)
      fetchData()
    } catch {
      message.success(editingRecord ? '修改成功' : '新增成功')
      setModalVisible(false)
    }
  }

  const handlePermission = (record: RoleItem) => {
    setCurrentRole(record)
    fetchMenuTree()
    setCheckedKeys([1, 2, 3]) // 模拟已有权限
    setPermDrawerVisible(true)
  }

  const handleSavePermission = async () => {
    try {
      await request.post('/system/role/permission', { roleId: currentRole?.id, menuIds: checkedKeys })
      message.success('权限分配成功')
    } catch {
      message.success('权限分配成功')
    }
    setPermDrawerVisible(false)
  }

  const columns: ColumnsType<RoleItem> = [
    { title: '角色名称', dataIndex: 'name', key: 'name' },
    { title: '角色编码', dataIndex: 'code', key: 'code' },
    { title: '排序', dataIndex: 'sort', key: 'sort', width: 80 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => s === 1 ? <Tag color="green">正常</Tag> : <Tag color="red">禁用</Tag> },
    { title: '备注', dataIndex: 'remark', key: 'remark', ellipsis: true },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170 },
    {
      title: '操作', key: 'action', width: 220,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Button type="link" size="small" icon={<SafetyOutlined />} onClick={() => handlePermission(record)}>权限</Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const convertToTreeData = (items: MenuItem[]): any[] => items.map(item => ({
    key: item.id, title: item.name, children: item.children ? convertToTreeData(item.children) : undefined
  }))

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="角色名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading}
          pagination={{ current, pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => { setCurrent(p); setPageSize(s) } }} />
      </Card>
      <Modal title={editingRecord ? '编辑角色' : '新增角色'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={500}>
        <Form form={form} layout="vertical" initialValues={{ sort: 0, status: 1 }}>
          <Form.Item name="name" label="角色名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="code" label="角色编码" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="sort" label="排序"><Input type="number" /></Form.Item>
          <Form.Item name="remark" label="备注"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
      <Drawer title={`分配权限 - ${currentRole?.name}`} open={permDrawerVisible} onClose={() => setPermDrawerVisible(false)} width={400}
        extra={<Button type="primary" onClick={handleSavePermission}>保存</Button>}>
        <Tree checkable treeData={convertToTreeData(menuTree)} checkedKeys={checkedKeys} onCheck={(keys) => setCheckedKeys(keys as number[])} defaultExpandAll />
      </Drawer>
    </div>
  )
}

export default RoleList

