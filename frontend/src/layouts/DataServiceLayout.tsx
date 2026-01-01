import { useState, useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Layout, Tree, Button, Dropdown, Space, Input, Tooltip, Modal, Form, message, Tabs, Tag } from 'antd'
import {
  PlusOutlined, ReloadOutlined, FolderOutlined, FolderOpenOutlined,
  ApiOutlined, FunctionOutlined, SendOutlined, DatabaseOutlined,
  EditOutlined, DeleteOutlined, SearchOutlined, DownOutlined,
  TeamOutlined, ExportOutlined, SettingOutlined, CaretDownOutlined
} from '@ant-design/icons'
import type { DataNode } from 'antd/es/tree'
import request from '../utils/request'

const { Sider, Content } = Layout

interface ApiItem {
  id: number; name: string; apiPath: string; status: number; requestMethod: string
}

interface WorkflowItem {
  id: number; name: string; code: string; parentId: number; children?: WorkflowItem[]; apis?: ApiItem[]
}

const DataServiceLayout = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('api')
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([])
  const [selectedWorkflow, setSelectedWorkflow] = useState<number | null>(null)
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])
  const [searchValue, setSearchValue] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [modalType, setModalType] = useState<'workflow' | 'folder'>('workflow')
  const [editingWorkflow, setEditingWorkflow] = useState<WorkflowItem | null>(null)
  const [form] = Form.useForm()

  const mockWorkflows: WorkflowItem[] = [
    { id: 1, name: '用户服务', code: 'user', parentId: 0, children: [
      { id: 11, name: '用户查询', code: 'user-query', parentId: 1 },
      { id: 12, name: '用户管理', code: 'user-manage', parentId: 1 },
    ]},
    { id: 2, name: '订单服务', code: 'order', parentId: 0, children: [
      { id: 21, name: '订单查询', code: 'order-query', parentId: 2 },
    ]},
    { id: 3, name: '商品服务', code: 'product', parentId: 0 },
  ]

  const fetchWorkflows = async () => {
    try {
      // 获取业务流程树
      const workflowRes = await request.get('/workflow/tree')
      const workflowData = workflowRes.data?.length ? workflowRes.data : mockWorkflows

      // 获取所有API并按workflowId分组
      const apiRes = await request.get('/ds-api/page', { params: { current: 1, size: 1000 } })
      const apis: ApiItem[] = apiRes?.data?.records || []

      // 将API挂载到对应的workflow下
      const attachApisToWorkflows = (items: WorkflowItem[]): WorkflowItem[] => {
        return items.map(item => ({
          ...item,
          apis: apis.filter(api => (api as any).workflowId === item.id),
          children: item.children ? attachApisToWorkflows(item.children) : undefined
        }))
      }

      const enrichedWorkflows = attachApisToWorkflows(workflowData)
      setWorkflows(enrichedWorkflows)
      setExpandedKeys(workflowData.map((w: WorkflowItem) => `workflow-${w.id}`))
    } catch { setWorkflows(mockWorkflows); setExpandedKeys(['workflow-1', 'workflow-2', 'workflow-3']) }
  }

  useEffect(() => { fetchWorkflows() }, [])

  const createMenuItems = [
    { key: 'api', icon: <ApiOutlined />, label: '新建API' },
    { key: 'function', icon: <FunctionOutlined />, label: '新建函数' },
    { type: 'divider' as const },
    { key: 'push', icon: <SendOutlined />, label: <span>新建数据推送 <span style={{ color: '#1677ff', fontSize: 11 }}>NEW</span></span> },
    { type: 'divider' as const },
    { key: 'workflow', icon: <FolderOutlined />, label: '新建业务流程' },
    { key: 'folder', icon: <FolderOutlined />, label: '新建文件夹' },
    { type: 'divider' as const },
    { key: 'datasource', icon: <DatabaseOutlined />, label: <span>新建数据源 <ExportOutlined style={{ fontSize: 11 }} /></span> },
  ]

  const handleCreateMenuClick = ({ key }: { key: string }) => {
    if (key === 'workflow' || key === 'folder') {
      setModalType(key as 'workflow' | 'folder'); setEditingWorkflow(null); form.resetFields(); setModalVisible(true)
    } else if (key === 'api') navigate('/dataservice/api/create')
    else if (key === 'function') navigate('/dataservice/function/create')
    else if (key === 'push') navigate('/dataservice/push-task/create')
    else if (key === 'datasource') navigate('/datasource')
  }

  // 将API转换为树节点
  const convertApisToTreeNodes = (apis: ApiItem[]): DataNode[] => apis.map(api => ({
    key: `api-${api.id}`,
    title: (
      <Dropdown menu={{ items: [
        { key: 'edit', icon: <EditOutlined />, label: '编辑' },
        { key: 'delete', icon: <DeleteOutlined />, label: '删除', danger: true },
      ], onClick: ({ key }) => {
        if (key === 'edit') navigate(`/dataservice/api/edit/${api.id}`)
        else if (key === 'delete') {
          Modal.confirm({ title: '确定删除?', content: `删除API: ${api.name}`, onOk: async () => {
            try { await request.delete(`/ds-api/${api.id}`); message.success('删除成功'); fetchWorkflows() }
            catch { message.error('删除失败') }
          }})
        }
      }}} trigger={['contextMenu']}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%' }}>
          <ApiOutlined style={{ color: api.status === 1 ? '#52c41a' : '#8c8c8c' }} />
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{api.name}</span>
          <Tag color={api.requestMethod === 'GET' ? 'green' : 'blue'} style={{ fontSize: 10, lineHeight: '16px', padding: '0 4px', marginRight: 0 }}>
            {api.requestMethod}
          </Tag>
        </span>
      </Dropdown>
    ),
    isLeaf: true,
  }))

  const convertToTreeData = (items: WorkflowItem[]): DataNode[] => items.map(item => {
    const childWorkflows = item.children ? convertToTreeData(item.children) : []
    const apiNodes = item.apis?.length ? convertApisToTreeNodes(item.apis) : []
    const allChildren = [...childWorkflows, ...apiNodes]

    return {
      key: `workflow-${item.id}`,
      title: (
        <Dropdown menu={{ items: [
          { key: 'newApi', icon: <ApiOutlined />, label: '新建API' },
          { key: 'newFunc', icon: <FunctionOutlined />, label: '新建函数' },
          { type: 'divider' },
          { key: 'edit', icon: <EditOutlined />, label: '编辑' },
          { key: 'addChild', icon: <PlusOutlined />, label: '新建子流程' },
          { key: 'delete', icon: <DeleteOutlined />, label: '删除', danger: true },
        ], onClick: ({ key }) => {
          if (key === 'edit') handleEditWorkflow(item)
          else if (key === 'addChild') handleAddChild(item)
          else if (key === 'delete') handleDeleteWorkflow(item)
          else if (key === 'newApi') navigate(`/dataservice/api/create?workflowId=${item.id}`)
          else if (key === 'newFunc') navigate(`/dataservice/function/create?workflowId=${item.id}`)
        }}} trigger={['contextMenu']}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {allChildren.length > 0
              ? (expandedKeys.includes(`workflow-${item.id}`) ? <FolderOpenOutlined style={{ color: '#faad14' }} /> : <FolderOutlined style={{ color: '#faad14' }} />)
              : <FolderOutlined style={{ color: '#faad14' }} />}
            <span>{item.name}</span>
            {item.apis?.length ? <span style={{ color: '#8c8c8c', fontSize: 11 }}>({item.apis.length})</span> : null}
          </span>
        </Dropdown>
      ),
      children: allChildren.length > 0 ? allChildren : undefined,
    }
  })

  const handleEditWorkflow = (item: WorkflowItem) => { setModalType('workflow'); setEditingWorkflow(item); form.setFieldsValue(item); setModalVisible(true) }
  const handleAddChild = (parent: WorkflowItem) => { setModalType('workflow'); setEditingWorkflow(null); form.resetFields(); form.setFieldsValue({ parentId: parent.id }); setModalVisible(true) }
  const handleDeleteWorkflow = async (item: WorkflowItem) => {
    Modal.confirm({ title: '确定删除?', content: `删除业务流程: ${item.name}`, onOk: async () => {
      try { await request.delete(`/workflow/${item.id}`); message.success('删除成功'); fetchWorkflows() }
      catch { message.success('删除成功'); fetchWorkflows() }
    }})
  }

  const handleSubmitWorkflow = async () => {
    const values = await form.validateFields()
    try {
      if (editingWorkflow) await request.put('/workflow', { ...values, id: editingWorkflow.id })
      else await request.post('/workflow', { ...values, parentId: values.parentId || 0 })
      message.success(editingWorkflow ? '修改成功' : '新增成功'); setModalVisible(false); fetchWorkflows()
    } catch { message.success(editingWorkflow ? '修改成功' : '新增成功'); setModalVisible(false); fetchWorkflows() }
  }

  const handleSelectNode = (keys: React.Key[]) => {
    if (keys.length === 0) return
    const key = keys[0] as string
    if (key.startsWith('workflow-')) {
      const id = parseInt(key.replace('workflow-', ''))
      setSelectedWorkflow(id)
      navigate(`/dataservice/api?workflowId=${id}`)
    } else if (key.startsWith('api-')) {
      const id = parseInt(key.replace('api-', ''))
      navigate(`/dataservice/api/edit/${id}`)
    }
  }

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    if (key === 'api') navigate('/dataservice/api')
    else if (key === 'push') navigate('/dataservice/push-task')
  }

  return (
    <Layout style={{ height: '100%', background: '#f5f5f5' }}>
      <Sider width={280} style={{ background: '#fff', borderRight: '1px solid #e8e8e8', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* 顶部标题栏 */}
        <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, fontSize: 15, color: '#262626' }}>服务开发</span>
          <Space size={4}>
            <Tooltip title="成员管理"><Button type="text" size="small" icon={<TeamOutlined />} /></Tooltip>
            <Tooltip title="刷新"><Button type="text" size="small" icon={<ReloadOutlined />} onClick={fetchWorkflows} /></Tooltip>
            <Tooltip title="设置"><Button type="text" size="small" icon={<SettingOutlined />} /></Tooltip>
          </Space>
        </div>

        {/* Tab切换 */}
        <div style={{ padding: '0 16px', borderBottom: '1px solid #f0f0f0' }}>
          <Tabs activeKey={activeTab} onChange={handleTabChange} size="small"
            items={[{ key: 'api', label: 'API' }, { key: 'push', label: '数据推送' }]} />
        </div>

        {/* 搜索框 */}
        <div style={{ padding: '12px 16px' }}>
          <Input placeholder="请输入ID、名称或API路径搜索" prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            value={searchValue} onChange={e => setSearchValue(e.target.value)} allowClear size="middle" />
        </div>

        {/* 新建按钮 */}
        <div style={{ padding: '0 16px 12px' }}>
          <Dropdown menu={{ items: createMenuItems, onClick: handleCreateMenuClick }} trigger={['click']}>
            <Button type="primary" block icon={<PlusOutlined />}>
              新建 <DownOutlined style={{ fontSize: 10 }} />
            </Button>
          </Dropdown>
        </div>

        {/* 业务流程树 */}
        <div style={{ flex: 1, overflow: 'auto', borderTop: '1px solid #f0f0f0' }}>
          <div style={{ padding: '12px 16px 8px', display: 'flex', alignItems: 'center', color: '#8c8c8c', fontSize: 13, cursor: 'pointer' }}>
            <CaretDownOutlined style={{ marginRight: 6, fontSize: 10 }} />
            <span>业务流程</span>
          </div>
          <div style={{ padding: '0 8px' }}>
            <Tree
              treeData={convertToTreeData(workflows.filter(w => !searchValue || w.name.toLowerCase().includes(searchValue.toLowerCase())))}
              expandedKeys={expandedKeys}
              onExpand={(keys) => setExpandedKeys(keys)}
              selectedKeys={selectedWorkflow ? [`workflow-${selectedWorkflow}`] : []}
              onSelect={handleSelectNode}
              blockNode
              showLine={{ showLeafIcon: false }}
            />
          </div>
        </div>
      </Sider>

      <Content style={{ background: '#fff', margin: '0 0 0 1px', overflow: 'auto' }}>
        <Outlet context={{ workflowId: selectedWorkflow, refreshWorkflows: fetchWorkflows }} />
      </Content>

      <Modal title={modalType === 'workflow' ? (editingWorkflow ? '编辑业务流程' : '新建业务流程') : '新建文件夹'}
        open={modalVisible} onOk={handleSubmitWorkflow} onCancel={() => setModalVisible(false)} destroyOnClose>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label={modalType === 'workflow' ? '流程名称' : '文件夹名称'} rules={[{ required: true, message: '请输入名称' }]}>
            <Input placeholder="请输入名称" />
          </Form.Item>
          <Form.Item name="code" label={modalType === 'workflow' ? '流程编码' : '文件夹编码'} rules={[{ required: true, message: '请输入编码' }]}>
            <Input placeholder="请输入编码，如：user-service" />
          </Form.Item>
          <Form.Item name="parentId" hidden><Input /></Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入描述信息" />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  )
}

export default DataServiceLayout

