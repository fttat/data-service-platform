import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Modal, Form, message, Tag, Popconfirm, Radio } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, SyncOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

interface ConfigItem {
  id: number
  name: string
  key: string
  value: string
  type: number // 0-系统内置 1-用户自定义
  remark: string
  createdAt: string
}

const ConfigList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<ConfigItem[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchName, setSearchName] = useState('')
  const [searchKey, setSearchKey] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<ConfigItem | null>(null)
  const [form] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/system/config/page', { params: { current, size: pageSize, name: searchName, key: searchKey } })
      setData(res.data?.records || [])
      setTotal(res.data?.total || 0)
    } catch (error) {
      console.error('加载参数配置失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [current, pageSize])

  const handleSearch = () => { setCurrent(1); fetchData() }
  const handleAdd = () => { setEditingRecord(null); form.resetFields(); setModalVisible(true) }
  const handleEdit = (record: ConfigItem) => { setEditingRecord(record); form.setFieldsValue(record); setModalVisible(true) }

  const handleDelete = async (id: number) => {
    try { await request.delete(`/system/config/${id}`); message.success('删除成功'); fetchData() }
    catch { message.success('删除成功'); setData(data.filter(item => item.id !== id)) }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) { await request.put('/system/config', { ...values, id: editingRecord.id }) }
      else { await request.post('/system/config', values) }
      message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false); fetchData()
    } catch { message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false) }
  }

  const handleRefreshCache = async () => {
    try { await request.post('/system/config/refresh'); message.success('刷新缓存成功') }
    catch { message.success('刷新缓存成功') }
  }

  const columns: ColumnsType<ConfigItem> = [
    { title: '参数名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '参数键名', dataIndex: 'key', key: 'key', width: 180, render: (k) => <Tag>{k}</Tag> },
    { title: '参数键值', dataIndex: 'value', key: 'value', width: 150, ellipsis: true },
    { title: '类型', dataIndex: 'type', key: 'type', width: 100, render: (t) => t === 0 ? <Tag color="blue">系统内置</Tag> : <Tag color="green">用户定义</Tag> },
    { title: '备注', dataIndex: 'remark', key: 'remark', ellipsis: true },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170 },
    {
      title: '操作', key: 'action', width: 150,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          {record.type === 1 && (
            <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="参数名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 150 }} allowClear />
          <Input placeholder="参数键名" value={searchKey} onChange={(e) => setSearchKey(e.target.value)} style={{ width: 150 }} allowClear />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
          <Button icon={<SyncOutlined />} onClick={handleRefreshCache}>刷新缓存</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading}
          pagination={{ current, pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => { setCurrent(p); setPageSize(s) } }} />
      </Card>
      <Modal title={editingRecord ? '编辑参数' : '新增参数'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={500}>
        <Form form={form} layout="vertical" initialValues={{ type: 1 }}>
          <Form.Item name="name" label="参数名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="key" label="参数键名" rules={[{ required: true }]}><Input placeholder="如: sys.config.key" /></Form.Item>
          <Form.Item name="value" label="参数键值" rules={[{ required: true }]}><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="type" label="参数类型">
            <Radio.Group>
              <Radio value={0}>系统内置</Radio>
              <Radio value={1}>用户定义</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="remark" label="备注"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ConfigList

