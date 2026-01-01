import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Form, Input, Select, Checkbox, Radio, Button, Card, Space, message, TreeSelect, Divider } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import request from '../../utils/request'

interface Workflow { id: number; name: string; parentId: number; children?: Workflow[] }
interface Datasource { id: number; name: string; type: string }

const ApiCreate = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const workflowId = searchParams.get('workflowId')
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [apiMode, setApiMode] = useState<'wizard' | 'script'>('wizard')
  const [sqlMode, setSqlMode] = useState<'basic' | 'advanced'>('advanced')
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [datasources, setDatasources] = useState<Datasource[]>([])

  useEffect(() => {
    fetchWorkflows()
    fetchDatasources()
    if (workflowId) form.setFieldsValue({ workflowId: parseInt(workflowId) })
  }, [workflowId])

  const fetchWorkflows = async () => {
    try {
      const res = await request.get('/workflow/tree')
      setWorkflows(res.data || [])
    } catch { setWorkflows([{ id: 1, name: '数据同步', parentId: 0 }, { id: 2, name: '测试', parentId: 0 }]) }
  }

  const fetchDatasources = async () => {
    try {
      const res = await request.get('/datasource/list')
      setDatasources(res.data || [])
    } catch { setDatasources([{ id: 1, name: 'MySQL主库', type: 'MySQL' }]) }
  }

  const convertToTreeData = (items: Workflow[]): any[] => items.map(item => ({
    value: item.id, title: item.name, children: item.children ? convertToTreeData(item.children) : undefined
  }))

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)

      // 将字符串模式转换为数字：wizard=1, script=2
      const apiModeNum = apiMode === 'wizard' ? 1 : 2

      const data = {
        ...values,
        apiMode: apiModeNum,
        protocol: values.protocol?.join(',') || 'HTTP',
        status: 0
      }

      const res = await request.post('/ds-api', data)
      message.success('API创建成功')
      // 创建成功后跳转到编辑器页面
      const apiId = res.data || Date.now()
      navigate(`/dataservice/api/edit/${apiId}`)
    } catch (err: any) {
      if (err?.errorFields) return
      console.error('创建API失败:', err)
      message.error('创建API失败: ' + (err?.response?.data?.message || err?.message || '未知错误'))
    } finally { setLoading(false) }
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>
      {/* 顶部标题栏 */}
      <div style={{ padding: '16px 24px', background: '#fff', borderBottom: '1px solid #e8e8e8', display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/dataservice/api')}>返回</Button>
        <Divider type="vertical" />
        <span style={{ fontSize: 16, fontWeight: 600 }}>生成API</span>
      </div>

      {/* 表单内容 */}
      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <Card style={{ maxWidth: 800, margin: '0 auto' }}>
          <Form form={form} layout="horizontal" labelCol={{ span: 5 }} wrapperCol={{ span: 17 }}
            initialValues={{ protocol: ['HTTP'], requestMethod: 'GET', responseType: 'JSON', visibility: 'workspace' }}>
            
            <Form.Item label="API模式" required>
              <Radio.Group value={apiMode} onChange={e => setApiMode(e.target.value)}>
                <Radio value="wizard">向导模式</Radio>
                <Radio value="script">脚本模式</Radio>
              </Radio.Group>
            </Form.Item>

            {apiMode === 'script' && (
              <Form.Item label="SQL模式" required extra={<span>Basic SQL &nbsp;&nbsp; Advanced SQL</span>}>
                <Radio.Group value={sqlMode} onChange={e => setSqlMode(e.target.value)}>
                  <Radio value="basic">基础SQL</Radio>
                  <Radio value="advanced">高级SQL</Radio>
                </Radio.Group>
              </Form.Item>
            )}

            <Form.Item name="name" label="API名称" rules={[{ required: true, message: '请输入API名称' }, { max: 50, message: '最多50个字符' }]}
              extra="支持中文、英文、数字、下划线（_），且只能以英文或中文开头，长度为4-50个字符">
              <Input placeholder="请输入API名称" maxLength={50} showCount />
            </Form.Item>

            <Form.Item name="apiPath" label="API Path" rules={[{ required: true, message: '请输入API路径' }, { pattern: /^\//, message: '必须以/开头' }]}
              extra="支持英文、数字、下划线（_）、连字符（-），且只能以正斜线（/）开头">
              <Input placeholder="/" maxLength={200} showCount />
            </Form.Item>

            <Form.Item name="protocol" label="协议" rules={[{ required: true, message: '请选择协议' }]}>
              <Checkbox.Group options={[{ label: 'HTTP', value: 'HTTP' }, { label: 'HTTPS', value: 'HTTPS' }]} />
            </Form.Item>

            <Form.Item name="requestMethod" label="请求方式" rules={[{ required: true }]}>
              <Select style={{ width: 200 }} options={[{ value: 'GET', label: 'GET' }, { value: 'POST', label: 'POST' }, { value: 'PUT', label: 'PUT' }, { value: 'DELETE', label: 'DELETE' }]} />
            </Form.Item>

            <Form.Item name="responseType" label="返回类型" rules={[{ required: true }]}>
              <Select style={{ width: 200 }} options={[{ value: 'JSON', label: 'JSON' }, { value: 'XML', label: 'XML' }]} />
            </Form.Item>

            <Form.Item name="visibility" label="可见范围" rules={[{ required: true }]} extra="设置API的可见范围">
              <Select style={{ width: 200 }} options={[{ value: 'workspace', label: '工作空间' }, { value: 'private', label: '仅自己' }, { value: 'public', label: '公开' }]} />
            </Form.Item>

            <Form.Item name="tags" label="标签" extra="最多可设置0-5个标签；支持汉字、英文、数字、下划线（_）；每个标签不超过20字符">
              <Select mode="tags" placeholder="请输入或选择标签" tokenSeparators={[',']} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="description" label="描述">
              <Input.TextArea rows={4} placeholder="请输入描述" maxLength={2000} showCount />
            </Form.Item>

            <Form.Item name="workflowId" label="目标文件夹" rules={[{ required: true, message: '请选择目标文件夹' }]} extra="选择API所属的业务流程">
              <TreeSelect placeholder="请选择" treeData={convertToTreeData(workflows)} treeDefaultExpandAll style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="datasourceId" label="数据源" extra="选择API关联的数据源">
              <Select placeholder="请选择数据源" allowClear style={{ width: '100%' }}
                options={datasources.map(d => ({ value: d.id, label: `${d.name} (${d.type})` }))} />
            </Form.Item>

            <Form.Item name="resourceGroup" label="资源组" rules={[{ required: true, message: '请选择资源组' }]}
              extra={<span>若在列表中无法选中目标资源组名称，请进入<a href="/system/config" target="_blank">管理控制台</a>，通过"修改归属工作空间"将资源组与工作空间进行绑定。</span>}>
              <Select placeholder="请选择" style={{ width: '100%' }}
                options={[{ value: 'default', label: '默认资源组' }, { value: 'high', label: '高性能资源组' }]} />
            </Form.Item>

            <Divider />
            <Form.Item wrapperCol={{ offset: 5 }}>
              <Space>
                <Button type="primary" onClick={handleSubmit} loading={loading}>确定</Button>
                <Button onClick={() => navigate('/dataservice/api')}>取消</Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  )
}

export default ApiCreate

