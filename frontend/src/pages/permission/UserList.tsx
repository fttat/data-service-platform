import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Select, Card, Tag, Avatar, Popconfirm, message, Modal, Form } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, UserOutlined, DownloadOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { getUserPage, createUser, updateUser, deleteUser, exportUsers, UserItem } from '../../api/user'

const statusOptions = [
  { label: '正常', value: 1 },
  { label: '禁用', value: 0 },
]

const genderOptions = [
  { label: '男', value: 1 },
  { label: '女', value: 2 },
]

const UserList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<UserItem[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchUsername, setSearchUsername] = useState('')
  const [searchPhone, setSearchPhone] = useState('')
  const [searchStatus, setSearchStatus] = useState<number>()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState<UserItem | null>(null)
  const [form] = Form.useForm()

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getUserPage({
        current,
        size: pageSize,
        username: searchUsername || undefined,
        phone: searchPhone || undefined,
        status: searchStatus
      })
      // 响应拦截器已经返回了 response.data，所以直接访问 res.data
      setData(res.data?.records || [])
      setTotal(res.data?.total || 0)
    } catch (error) {
      console.error('加载用户列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [current, pageSize])

  const handleSearch = () => {
    setCurrent(1)
    loadData()
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteUser(id)
      message.success('删除成功')
      loadData()
    } catch {
      message.error('删除失败')
    }
  }

  const handleAdd = () => {
    setEditingUser(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: UserItem) => {
    setEditingUser(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields()
      if (editingUser) {
        await updateUser({ ...values, id: editingUser.id })
        message.success('修改成功')
      } else {
        await createUser(values)
        message.success('新增成功')
      }
      setModalVisible(false)
      loadData()
    } catch {
      // 表单验证失败
    }
  }

  const handleExport = async () => {
    try {
      const res = await exportUsers({
        username: searchUsername || undefined,
        phone: searchPhone || undefined,
        status: searchStatus
      })
      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = '用户列表.xlsx'
      a.click()
      window.URL.revokeObjectURL(url)
      message.success('导出成功')
    } catch {
      message.error('导出失败')
    }
  }

  const columns: ColumnsType<UserItem> = [
    { 
      title: '用户', key: 'user', width: 200,
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1677ff' }} />
          <div>
            <div style={{ fontWeight: 500 }}>{record.nickname}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{record.username}</div>
          </div>
        </Space>
      )
    },
    { title: '所属部门', dataIndex: 'deptName', key: 'deptName', width: 120 },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 180 },
    { title: '手机号', dataIndex: 'phone', key: 'phone', width: 130 },
    { 
      title: '性别', dataIndex: 'gender', key: 'gender', width: 80,
      render: (gender) => gender === 1 ? '男' : '女'
    },
    { 
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (status) => status === 1 ? <Tag color="green">正常</Tag> : <Tag color="red">禁用</Tag>
    },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170 },
    {
      title: '操作', key: 'action', width: 150, fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id!)}>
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
          <Input placeholder="用户名" value={searchUsername} onChange={(e) => setSearchUsername(e.target.value)} style={{ width: 150 }} allowClear />
          <Input placeholder="手机号" value={searchPhone} onChange={(e) => setSearchPhone(e.target.value)} style={{ width: 150 }} allowClear />
          <Select placeholder="状态" value={searchStatus} onChange={setSearchStatus} options={statusOptions} style={{ width: 100 }} allowClear />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
          <Button icon={<DownloadOutlined />} onClick={handleExport}>导出</Button>
        </Space>
      </Card>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1100 }}
          pagination={{
            current,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (t) => `共 ${t} 条`,
            onChange: (page, size) => {
              setCurrent(page)
              setPageSize(size)
            }
          }}
        />
      </Card>

      <Modal
        title={editingUser ? '编辑用户' : '新增用户'}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 20 }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input placeholder="请输入用户名" disabled={!!editingUser} />
          </Form.Item>
          {!editingUser && (
            <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
              <Input.Password placeholder="请输入密码" />
            </Form.Item>
          )}
          <Form.Item name="nickname" label="昵称">
            <Input placeholder="请输入昵称" />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ type: 'email', message: '请输入正确的邮箱' }]}>
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item name="gender" label="性别">
            <Select placeholder="请选择性别" options={genderOptions} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="请选择状态" options={statusOptions} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserList

