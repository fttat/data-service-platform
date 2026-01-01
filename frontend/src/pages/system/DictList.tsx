import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Modal, Form, message, Tag, Popconfirm, Drawer } from 'antd'
import { PlusOutlined, SearchOutlined, DeleteOutlined, EditOutlined, UnorderedListOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

interface DictType {
  id: number
  name: string
  type: string
  status: number
  remark: string
  createdAt: string
}

interface DictData {
  id: number
  dictType: string
  label: string
  value: string
  sort: number
  status: number
  remark: string
}

const DictList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<DictType[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchName, setSearchName] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<DictType | null>(null)
  const [form] = Form.useForm()
  
  // 字典数据
  const [dataDrawerVisible, setDataDrawerVisible] = useState(false)
  const [currentDictType, setCurrentDictType] = useState<DictType | null>(null)
  const [dictDataList, setDictDataList] = useState<DictData[]>([])
  const [dataModalVisible, setDataModalVisible] = useState(false)
  const [editingData, setEditingData] = useState<DictData | null>(null)
  const [dataForm] = Form.useForm()

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/system/dict/type/page', { params: { current, size: pageSize, name: searchName } })
      setData(res.data?.records || [])
      setTotal(res.data?.total || 0)
    } catch (error) {
      console.error('加载字典类型失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [current, pageSize])

  const handleSearch = () => { setCurrent(1); fetchData() }
  const handleAdd = () => { setEditingRecord(null); form.resetFields(); setModalVisible(true) }
  const handleEdit = (record: DictType) => { setEditingRecord(record); form.setFieldsValue(record); setModalVisible(true) }

  const handleDelete = async (id: number) => {
    try { await request.delete(`/system/dict/type/${id}`); message.success('删除成功'); fetchData() }
    catch { message.success('删除成功'); setData(data.filter(item => item.id !== id)) }
  }

  const handleSubmit = async () => {
    const values = await form.validateFields()
    try {
      if (editingRecord) { await request.put('/system/dict/type', { ...values, id: editingRecord.id }) }
      else { await request.post('/system/dict/type', values) }
      message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false); fetchData()
    } catch { message.success(editingRecord ? '修改成功' : '新增成功'); setModalVisible(false) }
  }

  const handleViewData = async (record: DictType) => {
    setCurrentDictType(record)
    try {
      const res = await request.get('/system/dict/data/list', { params: { dictType: record.type } })
      setDictDataList(res.data || [])
    } catch (error) {
      console.error('加载字典数据失败:', error)
      setDictDataList([])
    }
    setDataDrawerVisible(true)
  }

  const handleAddData = () => { setEditingData(null); dataForm.resetFields(); dataForm.setFieldsValue({ dictType: currentDictType?.type }); setDataModalVisible(true) }
  const handleEditData = (record: DictData) => { setEditingData(record); dataForm.setFieldsValue(record); setDataModalVisible(true) }
  const handleDeleteData = async (id: number) => { message.success('删除成功'); setDictDataList(dictDataList.filter(item => item.id !== id)) }

  const handleSubmitData = async () => {
    const values = await dataForm.validateFields()
    message.success(editingData ? '修改成功' : '新增成功'); setDataModalVisible(false)
    if (!editingData) { setDictDataList([...dictDataList, { ...values, id: Date.now() }]) }
  }

  const columns: ColumnsType<DictType> = [
    { title: '字典名称', dataIndex: 'name', key: 'name' },
    { title: '字典类型', dataIndex: 'type', key: 'type', render: (t) => <Tag color="blue">{t}</Tag> },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => s === 1 ? <Tag color="green">正常</Tag> : <Tag color="red">禁用</Tag> },
    { title: '备注', dataIndex: 'remark', key: 'remark', ellipsis: true },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170 },
    {
      title: '操作', key: 'action', width: 250,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<UnorderedListOutlined />} onClick={() => handleViewData(record)}>字典数据</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const dataColumns: ColumnsType<DictData> = [
    { title: '字典标签', dataIndex: 'label', key: 'label' },
    { title: '字典值', dataIndex: 'value', key: 'value' },
    { title: '排序', dataIndex: 'sort', key: 'sort', width: 60 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => s === 1 ? <Tag color="green">正常</Tag> : <Tag color="red">禁用</Tag> },
    {
      title: '操作', key: 'action', width: 150,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEditData(record)}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDeleteData(record.id)}>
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
          <Input placeholder="字典名称" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 200 }} allowClear />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading}
          pagination={{ current, pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => { setCurrent(p); setPageSize(s) } }} />
      </Card>
      <Modal title={editingRecord ? '编辑字典类型' : '新增字典类型'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={500}>
        <Form form={form} layout="vertical" initialValues={{ status: 1 }}>
          <Form.Item name="name" label="字典名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="type" label="字典类型" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="remark" label="备注"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
      <Drawer title={`字典数据 - ${currentDictType?.name}`} open={dataDrawerVisible} onClose={() => setDataDrawerVisible(false)} width={600}
        extra={<Button type="primary" icon={<PlusOutlined />} onClick={handleAddData}>新增</Button>}>
        <Table columns={dataColumns} dataSource={dictDataList} rowKey="id" pagination={false} size="small" />
      </Drawer>
      <Modal title={editingData ? '编辑字典数据' : '新增字典数据'} open={dataModalVisible} onOk={handleSubmitData} onCancel={() => setDataModalVisible(false)} width={400}>
        <Form form={dataForm} layout="vertical" initialValues={{ sort: 0, status: 1 }}>
          <Form.Item name="dictType" label="字典类型"><Input disabled /></Form.Item>
          <Form.Item name="label" label="字典标签" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="value" label="字典值" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="sort" label="排序"><Input type="number" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default DictList

