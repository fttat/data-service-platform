import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Layout, Button, Space, Input, Select, Table, message, Switch, Card, Tooltip, Typography, Tag, Spin, TreeSelect, Form, Row, Col, Divider } from 'antd'
import { SaveOutlined, PlayCircleOutlined, SendOutlined, ArrowLeftOutlined, PlusOutlined, DeleteOutlined, QuestionCircleOutlined, SyncOutlined, LockOutlined, TableOutlined, EyeOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'
import { previewData, executeQuery, type ColumnInfo, type QueryResult } from '../../api/datasource'

const { Sider, Content } = Layout
const { Text } = Typography

interface Datasource { id: number; name: string; type: string }
interface ParamItem { name: string; type: string; required: boolean; description?: string; example?: string; defaultValue?: string }
interface ResponseField { name: string; type: string; enabled: boolean; description?: string; example?: string }
interface Workflow { id: number; name: string; parentId: number; children?: Workflow[] }

// API基本信息
interface ApiBasicInfo {
  name: string
  apiPath: string
  requestMethod: string
  protocol: string
  workflowId: number | null
  description: string
  apiMode: number
  isPaging: number
  pageSizeLimit: number
  timeout: number
  visibleRange: number
  tags: string
}

// MyBatis语法示例
const SQL_EXAMPLES = `-- MyBatis动态SQL示例

-- 1. 基础参数绑定 (使用 #{} 防止SQL注入)
SELECT * FROM users WHERE id = #{id} AND status = #{status}

-- 2. 字符串拼接 (使用 \${} 直接替换，注意SQL注入风险)
SELECT * FROM \${tableName} WHERE name LIKE '%\${keyword}%'

-- 3. 条件判断 <if>
SELECT * FROM users WHERE 1=1
<if test="name != null and name != ''">
  AND name = #{name}
</if>
<if test="age != null">
  AND age = #{age}
</if>

-- 4. 多条件选择 <choose>/<when>/<otherwise>
SELECT * FROM users WHERE status = 'ACTIVE'
<choose>
  <when test="role == 'admin'">
    AND is_admin = 1
  </when>
  <when test="role == 'user'">
    AND is_admin = 0
  </when>
  <otherwise>
    AND guest = 1
  </otherwise>
</choose>

-- 5. 集合遍历 <foreach>
SELECT * FROM users WHERE id IN
<foreach collection="ids" item="id" open="(" separator="," close=")">
  #{id}
</foreach>

-- 6. 动态SET <set>
UPDATE users
<set>
  <if test="name != null">name = #{name},</if>
  <if test="email != null">email = #{email},</if>
  <if test="age != null">age = #{age},</if>
</set>
WHERE id = #{id}

-- 7. 动态WHERE <where>
SELECT * FROM users
<where>
  <if test="name != null">AND name = #{name}</if>
  <if test="status != null">AND status = #{status}</if>
</where>

-- 8. 动态TRIM <trim>
SELECT * FROM users
<trim prefix="WHERE" prefixOverrides="AND |OR ">
  <if test="name != null">AND name = #{name}</if>
  <if test="email != null">AND email = #{email}</if>
</trim>
`

const ApiEditor = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [apiId, setApiId] = useState<number | null>(null)  // 实际的API ID
  const [saving, setSaving] = useState(false)
  const [sqlContent, setSqlContent] = useState('')
  const [datasourceId, setDatasourceId] = useState<number>()
  const [datasources, setDatasources] = useState<Datasource[]>([])
  const [workflows, setWorkflows] = useState<Workflow[]>([])

  // API基本信息
  const [basicInfo, setBasicInfo] = useState<ApiBasicInfo>({
    name: '',
    apiPath: '',
    requestMethod: 'GET',
    protocol: 'HTTP',
    workflowId: null,
    description: '',
    apiMode: 2,
    isPaging: 1,
    pageSizeLimit: 2000,
    timeout: 30000,
    visibleRange: 1,
    tags: ''
  })

  // 默认分页参数
  const defaultPageParams: ParamItem[] = [
    { name: 'pageNum', type: 'INT', required: true, description: '页码，从1开始', example: '1', defaultValue: '1' },
    { name: 'pageSize', type: 'INT', required: true, description: '每页记录数', example: '10', defaultValue: '10' },
  ]
  const [requestParams, setRequestParams] = useState<ParamItem[]>(defaultPageParams)
  const [responseFields, setResponseFields] = useState<ResponseField[]>([])
  const [rightPanelTab, setRightPanelTab] = useState<'request' | 'response' | 'help' | 'basic'>('request')

  // 数据预览相关状态
  const [tableName, setTableName] = useState<string>('')
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewResult, setPreviewResult] = useState<QueryResult | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  // 侧边栏宽度状态
  const [rightSiderWidth, setRightSiderWidth] = useState(380)
  const [isResizingRight, setIsResizingRight] = useState(false)

  // 测试相关状态
  const [testLoading, setTestLoading] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)
  const [showTestResult, setShowTestResult] = useState(false)
  const [testParams, setTestParams] = useState<Record<string, any>>({})

  // API 服务器配置
  const API_SERVER_HOST = window.location.origin.replace(/:\d+$/, ':8080')

  // 右侧拖拽调整大小
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizingRight) {
        const newWidth = window.innerWidth - e.clientX
        if (newWidth >= 300 && newWidth <= 600) {
          setRightSiderWidth(newWidth)
        }
      }
    }

    const handleMouseUp = () => {
      setIsResizingRight(false)
    }

    if (isResizingRight) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
  }, [isResizingRight])

  useEffect(() => {
    fetchDatasources()
    fetchWorkflows()
    if (id && id !== 'create') {
      setApiId(Number(id))
    } else if (id === 'create') {
      // 创建新API
      createNewApi()
    }
  }, [id])

  // 单独处理 fetchApiData，依赖 apiId
  useEffect(() => {
    if (apiId) {
      fetchApiData()
    }
  }, [apiId])

  const fetchDatasources = async () => {
    try {
      const res = await request.get('/datasource/list')
      setDatasources(res.data || [])
    } catch {
      setDatasources([
        { id: 1, name: 'MySQL主库', type: 'MySQL' },
        { id: 2, name: 'PostgreSQL数据库', type: 'PostgreSQL' }
      ])
    }
  }

  // 复制完整 API 地址
  const copyFullApiUrl = () => {
    const fullUrl = `${API_SERVER_HOST}/api/ds-api/${apiId}/invoke`
    navigator.clipboard.writeText(fullUrl)
    message.success('已复制完整 API 地址')
  }

  const fetchWorkflows = async () => {
    try {
      const res = await request.get('/workflow/tree')
      setWorkflows(res.data || [])
    } catch {
      setWorkflows([])
    }
  }

  const convertToTreeSelectData = (items: Workflow[]): any[] => {
    return items.map(item => ({
      value: item.id,
      title: item.name,
      children: item.children ? convertToTreeSelectData(item.children) : []
    }))
  }

  const createNewApi = async () => {
    try {
      const timestamp = Date.now()
      const res = await request.post('/ds-api', {
        name: `新建API_${timestamp}`,
        apiPath: `/api/v1/new_${timestamp}`,
        requestMethod: 'GET',
        protocol: 'HTTP',
        apiMode: 2,  // SQL模式
        status: 0,   // 草稿状态
        version: 1,
        description: '新建的API'
      })

      if (res.data) {
        setApiId(res.data)
        setBasicInfo(prev => ({
          ...prev,
          name: `新建API_${timestamp}`,
          apiPath: `/api/v1/new_${timestamp}`
        }))
        message.success('已创建新API，请编辑SQL和参数')
      }
    } catch (err) {
      console.error('创建API失败:', err)
      message.error('创建API失败')
    }
  }

  const fetchApiData = async () => {
    if (!apiId) return

    try {
      const res = await request.get(`/ds-api/${apiId}`)
      const { api, requestParams, responseParams } = res.data

      // 加载API基本信息
      if (api) {
        setSqlContent(api.sqlContent || '')
        setDatasourceId(api.datasourceId)
        // 加载完整的基本信息
        setBasicInfo({
          name: api.name || '',
          apiPath: api.apiPath || '',
          requestMethod: api.requestMethod || 'GET',
          protocol: api.protocol || 'HTTP',
          workflowId: api.workflowId || null,
          description: api.description || '',
          apiMode: api.apiMode || 2,
          isPaging: api.isPaging ?? 1,
          pageSizeLimit: api.pageSizeLimit || 2000,
          timeout: api.timeout || 30000,
          visibleRange: api.visibleRange || 1,
          tags: api.tags || ''
        })
      }

      // 加载请求参数
      if (requestParams && requestParams.length > 0) {
        setRequestParams(requestParams.map((p: any) => ({
          name: p.paramName,
          type: p.paramType,
          required: p.required === 1,
          description: p.description,
          example: p.exampleValue,
          defaultValue: p.defaultValue
        })))
      }

      // 加载返回字段
      if (responseParams && responseParams.length > 0) {
        setResponseFields(responseParams.map((p: any) => ({
          name: p.paramName,
          type: p.paramType,
          enabled: p.enabled === 1,
          description: p.description,
          example: p.exampleValue
        })))
      }

      message.success('加载API数据成功')
    } catch (err) {
      console.error('加载API数据失败:', err)
      message.error('加载API数据失败')
    }
  }

  const handleSave = async () => {
    if (!apiId) {
      message.warning('API ID不存在，请刷新页面重试')
      return
    }

    if (!basicInfo.name.trim()) {
      message.warning('请填写API名称')
      return
    }

    if (!basicInfo.apiPath.trim()) {
      message.warning('请填写API路径')
      return
    }

    if (!datasourceId) {
      message.warning('请选择数据源')
      return
    }

    if (!sqlContent.trim()) {
      message.warning('请输入SQL语句')
      return
    }

    setSaving(true)
    try {
      await request.post(`/ds-api/${apiId}/save`, {
        ...basicInfo,
        sqlContent,
        datasourceId,
        requestParams,
        responseFields
      })
      message.success('保存成功')
    } catch (err: any) {
      console.error('保存失败:', err)
      message.error('保存失败: ' + (err?.message || '未知错误'))
    } finally {
      setSaving(false)
    }
  }

  const handleSubmit = () => {
    message.success('提交成功')
    navigate('/dataservice/api')
  }

  // 更新基本信息
  const updateBasicInfo = (field: keyof ApiBasicInfo, value: any) => {
    setBasicInfo(prev => ({ ...prev, [field]: value }))
  }

  // 从SQL中提取表名
  const extractTableNameFromSQL = (sql: string): string => {
    // 移除注释和MyBatis标签
    let cleanSql = sql
      .replace(/--.*$/gm, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    // 匹配 FROM table_name 或 FROM database.table_name
    const fromMatch = cleanSql.match(/FROM\s+(\w+\.)?(\w+)/i)
    if (fromMatch) {
      return fromMatch[2] // 返回表名部分
    }

    // 匹配 UPDATE table_name
    const updateMatch = cleanSql.match(/UPDATE\s+(\w+\.)?(\w+)/i)
    if (updateMatch) {
      return updateMatch[2]
    }

    // 匹配 INSERT INTO table_name
    const insertMatch = cleanSql.match(/INSERT\s+INTO\s+(\w+\.)?(\w+)/i)
    if (insertMatch) {
      return insertMatch[2]
    }

    return ''
  }

  // 预览SQL执行结果
  const handlePreviewTable = async () => {
    if (!datasourceId) {
      message.warning('请先选择数据源')
      return
    }

    if (!sqlContent.trim()) {
      message.warning('请先输入SQL语句')
      return
    }

    // 清理SQL中的MyBatis动态标签，用于预览
    let previewSql = sqlContent
      .replace(/<if[^>]*>[\s\S]*?<\/if>/gi, '') // 移除 <if> 标签
      .replace(/<choose>[\s\S]*?<\/choose>/gi, '') // 移除 <choose> 标签
      .replace(/<where>[\s\S]*?<\/where>/gi, '') // 移除 <where> 标签
      .replace(/<set>[\s\S]*?<\/set>/gi, '') // 移除 <set> 标签
      .replace(/<foreach[^>]*>[\s\S]*?<\/foreach>/gi, '') // 移除 <foreach> 标签
      .replace(/<trim[^>]*>[\s\S]*?<\/trim>/gi, '') // 移除 <trim> 标签
      .replace(/#\{[^}]+\}/g, 'NULL') // 将 #{param} 替换为 NULL
      .replace(/\$\{[^}]+\}/g, 'NULL') // 将 ${param} 替换为 NULL
      .replace(/\s+/g, ' ') // 合并空白
      .trim()

    // 如果是 SELECT 语句，添加 LIMIT
    if (/^\s*SELECT/i.test(previewSql) && !/LIMIT\s+\d+/i.test(previewSql)) {
      previewSql = previewSql.replace(/;?\s*$/, '') + ' LIMIT 100'
    }

    const table = extractTableNameFromSQL(sqlContent)
    setTableName(table || 'SQL结果')
    setPreviewLoading(true)
    setShowPreview(true)

    try {
      const res = await executeQuery({ datasourceId, query: previewSql, maxRows: 100 })
      if (res.data.success) {
        setPreviewResult(res.data)
        message.success(`SQL执行成功，共 ${res.data.columns.length} 个字段，${res.data.rows.length} 行数据`)
      } else {
        message.error(`预览失败：${res.data.errorMessage}`)
        setPreviewResult(null)
      }
    } catch (error: any) {
      message.error(`预览失败：${error.message || '执行SQL出错'}`)
      setPreviewResult(null)
    } finally {
      setPreviewLoading(false)
    }
  }

  // 获取全部字段并添加到返回参数
  const handleGetAllFields = async () => {
    if (!datasourceId) {
      message.warning('请先选择数据源')
      return
    }

    // 从SQL中提取表名
    let table = extractTableNameFromSQL(sqlContent)
    if (!table) {
      message.warning('无法从SQL中提取表名，请确保SQL包含FROM/UPDATE/INSERT INTO子句')
      return
    }

    setTableName(table)
    setPreviewLoading(true)

    try {
      const res = await previewData(datasourceId, table, 1)
      if (res.data.success) {
        // 将所有字段添加到返回参数
        const newFields: ResponseField[] = res.data.columns.map((col: ColumnInfo) => ({
          name: col.name,
          type: mapColumnTypeToResponseType(col.type),
          enabled: true,
          description: col.label || col.name,
          example: ''
        }))

        setResponseFields(newFields)
        message.success(`成功获取 ${newFields.length} 个字段并添加到返回参数`)

        // 切换到返回参数标签页
        setRightPanelTab('response')
      } else {
        message.error(`获取字段失败：${res.data.errorMessage}`)
      }
    } catch (error) {
      // 错误已处理
    } finally {
      setPreviewLoading(false)
    }
  }

  // 映射数据库字段类型到返回参数类型
  const mapColumnTypeToResponseType = (dbType: string): string => {
    const typeUpper = dbType.toUpperCase()
    if (typeUpper.includes('INT') || typeUpper.includes('TINYINT') || typeUpper.includes('SMALLINT')) {
      return 'INT'
    }
    if (typeUpper.includes('BIGINT')) {
      return 'LONG'
    }
    if (typeUpper.includes('DECIMAL') || typeUpper.includes('FLOAT') || typeUpper.includes('DOUBLE') || typeUpper.includes('NUMERIC')) {
      return 'DOUBLE'
    }
    if (typeUpper.includes('BOOL')) {
      return 'BOOLEAN'
    }
    if (typeUpper.includes('DATE') && !typeUpper.includes('DATETIME') && !typeUpper.includes('TIMESTAMP')) {
      return 'DATE'
    }
    if (typeUpper.includes('DATETIME') || typeUpper.includes('TIMESTAMP')) {
      return 'DATETIME'
    }
    if (typeUpper.includes('JSON') || typeUpper.includes('OBJECT')) {
      return 'OBJECT'
    }
    return 'STRING'
  }

  // 测试API
  const handleTestApi = async () => {
    if (!datasourceId) {
      message.warning('请先选择数据源')
      return
    }
    if (!sqlContent.trim()) {
      message.warning('请输入SQL语句')
      return
    }

    setTestLoading(true)
    setShowTestResult(true)

    try {
      const res: any = await request.post('/ds-api/test', {
        datasourceId,
        sqlContent,
        params: testParams
      })

      // request拦截器返回的res已经是response.data
      // 后端返回格式: {code, message, data, total, columns, executionTime}
      if (res.code === 200) {
        setTestResult({
          success: true,
          rows: res.data,
          columns: res.columns,
          total: res.total,
          executionTime: res.executionTime
        })
        message.success('测试成功')
      } else {
        setTestResult({ success: false, errorMessage: res.message })
        message.error(`测试失败：${res.message}`)
      }
    } catch (error: any) {
      setTestResult({ success: false, errorMessage: error.message || '测试失败' })
      message.error('测试失败：' + (error.message || '未知错误'))
    } finally {
      setTestLoading(false)
    }
  }

  // 从SQL中解析请求参数 (支持 #{param} 和 ${param} 语法)
  const parseRequestParams = () => {
    const paramPattern = /[#$]\{(\w+)\}/g
    const matches = sqlContent.matchAll(paramPattern)
    const paramNames = new Set<string>()
    for (const match of matches) {
      if (!['pageNum', 'pageSize'].includes(match[1])) {
        paramNames.add(match[1])
      }
    }
    const businessParams: ParamItem[] = Array.from(paramNames).map(name => {
      const existing = requestParams.find(p => p.name === name)
      return existing || { name, type: 'STRING', required: false, description: '', example: '' }
    })
    const newParams = [...defaultPageParams, ...businessParams]
    setRequestParams(newParams)
    if (businessParams.length > 0) {
      message.success(`解析到 ${businessParams.length} 个请求参数`)
    } else {
      message.info('未解析到请求参数')
    }
  }

  // 从SQL中解析返回字段 (SELECT后的字段)
  const parseResponseFields = () => {
    // 移除注释和MyBatis标签
    let cleanSql = sqlContent
      .replace(/--.*$/gm, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    // 匹配SELECT ... FROM
    const selectMatch = cleanSql.match(/SELECT\s+(.+?)\s+FROM/i)
    if (!selectMatch) {
      message.warning('未找到SELECT语句，请检查SQL格式')
      return
    }

    const selectPart = selectMatch[1]

    // 处理 SELECT *
    if (selectPart.trim() === '*') {
      message.info('检测到 SELECT *，请手动添加返回字段或指定具体字段')
      return
    }

    // 解析字段列表
    const fieldNames: string[] = []
    const fields = selectPart.split(',')
    for (const field of fields) {
      const trimmed = field.trim()
      // 处理别名: field AS alias 或 field alias
      const aliasMatch = trimmed.match(/(?:.*\s+AS\s+|.*\s+)(\w+)$/i) || trimmed.match(/^(\w+)$/)
      if (aliasMatch) {
        fieldNames.push(aliasMatch[1])
      }
    }

    if (fieldNames.length > 0) {
      const newFields: ResponseField[] = fieldNames.map(name => {
        const existing = responseFields.find(f => f.name === name)
        return existing || { name, type: 'STRING', enabled: true, description: '', example: '' }
      })
      setResponseFields(newFields)
      message.success(`解析到 ${newFields.length} 个返回字段`)
    } else {
      message.warning('未解析到返回字段')
    }
  }

  // 插入SQL模板
  const insertTemplate = (template: string) => {
    setSqlContent(prev => prev + (prev ? '\n\n' : '') + template)
  }

  const addRequestParam = () => {
    const newParam: ParamItem = { name: '', type: 'STRING', required: false, description: '' }
    setRequestParams([...requestParams, newParam])
  }

  const addResponseField = () => {
    const newField: ResponseField = { name: '', type: 'STRING', enabled: true, description: '' }
    setResponseFields([...responseFields, newField])
  }

  const removeRequestParam = (index: number) => {
    const param = requestParams[index]
    if (param && ['pageNum', 'pageSize'].includes(param.name)) {
      message.warning('分页参数不可删除')
      return
    }
    setRequestParams(requestParams.filter((_, i) => i !== index))
  }

  const removeResponseField = (index: number) => {
    setResponseFields(responseFields.filter((_, i) => i !== index))
  }

  const updateRequestParam = (index: number, field: string, value: any) => {
    const newParams = [...requestParams]
    ;(newParams[index] as any)[field] = value
    setRequestParams(newParams)

    // 同步更新测试参数
    if (field === 'example') {
      const paramName = newParams[index].name
      if (paramName) {
        setTestParams(prev => ({ ...prev, [paramName]: value }))
      }
    }
  }

  const updateResponseField = (index: number, field: string, value: any) => {
    const newFields = [...responseFields]
    ;(newFields[index] as any)[field] = value
    setResponseFields(newFields)
  }

  // 请求参数表格列
  const requestParamColumns: ColumnsType<ParamItem> = [
    { title: '参数名', dataIndex: 'name', width: 100, render: (_, r, i) => <Input size="small" value={r.name} onChange={e => updateRequestParam(i, 'name', e.target.value)} placeholder="参数名" disabled={['pageNum', 'pageSize'].includes(r.name)} /> },
    { title: '类型', dataIndex: 'type', width: 90, render: (_, r, i) => <Select size="small" value={r.type} onChange={v => updateRequestParam(i, 'type', v)} style={{ width: '100%' }} options={[{ value: 'STRING' }, { value: 'INT' }, { value: 'LONG' }, { value: 'DOUBLE' }, { value: 'BOOLEAN' }, { value: 'LIST' }]} /> },
    { title: '必填', dataIndex: 'required', width: 50, render: (_, r, i) => <Switch size="small" checked={r.required} onChange={v => updateRequestParam(i, 'required', v)} disabled={['pageNum', 'pageSize'].includes(r.name)} /> },
    { title: '示例', dataIndex: 'example', width: 70, render: (_, r, i) => <Input size="small" value={r.example} onChange={e => updateRequestParam(i, 'example', e.target.value)} placeholder="示例" /> },
    { title: '描述', dataIndex: 'description', render: (_, r, i) => <Input size="small" value={r.description} onChange={e => updateRequestParam(i, 'description', e.target.value)} placeholder="描述" /> },
    { title: '', width: 36, render: (_, r, i) => ['pageNum', 'pageSize'].includes(r.name) ? <Tooltip title="分页参数"><LockOutlined style={{ color: '#999' }} /></Tooltip> : <Button type="text" danger size="small" icon={<DeleteOutlined />} onClick={() => removeRequestParam(i)} /> },
  ]

  // 返回字段表格列
  const responseFieldColumns: ColumnsType<ResponseField> = [
    { title: '字段名', dataIndex: 'name', width: 100, render: (_, r, i) => <Input size="small" value={r.name} onChange={e => updateResponseField(i, 'name', e.target.value)} placeholder="字段名" /> },
    { title: '类型', dataIndex: 'type', width: 90, render: (_, r, i) => <Select size="small" value={r.type} onChange={v => updateResponseField(i, 'type', v)} style={{ width: '100%' }} options={[{ value: 'STRING' }, { value: 'INT' }, { value: 'LONG' }, { value: 'DOUBLE' }, { value: 'BOOLEAN' }, { value: 'DATE' }, { value: 'DATETIME' }, { value: 'OBJECT' }, { value: 'LIST' }]} /> },
    { title: '返回', dataIndex: 'enabled', width: 50, render: (_, r, i) => <Switch size="small" checked={r.enabled} onChange={v => updateResponseField(i, 'enabled', v)} /> },
    { title: '示例', dataIndex: 'example', width: 70, render: (_, r, i) => <Input size="small" value={r.example} onChange={e => updateResponseField(i, 'example', e.target.value)} placeholder="示例" /> },
    { title: '描述', dataIndex: 'description', render: (_, r, i) => <Input size="small" value={r.description} onChange={e => updateResponseField(i, 'description', e.target.value)} placeholder="描述" /> },
    { title: '', width: 36, render: (_, __, i) => <Button type="text" danger size="small" icon={<DeleteOutlined />} onClick={() => removeResponseField(i)} /> },
  ]

  return (
    <Layout style={{ height: '100%', background: '#fff' }}>
      {/* 顶部工具栏 */}
      <div style={{ height: 48, background: '#fff', borderBottom: '1px solid #e8e8e8', display: 'flex', alignItems: 'center', padding: '0 16px', justifyContent: 'space-between' }}>
        <Space>
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/dataservice/api')}>返回</Button>
          <span style={{ fontWeight: 600, fontSize: 16 }}>API编辑器</span>
        </Space>
        <Space>
          <Button icon={<SaveOutlined />} onClick={handleSave} loading={saving}>保存</Button>
          <Button type="primary" icon={<SendOutlined />} onClick={handleSubmit}>提交</Button>
        </Space>
      </div>

      <Layout style={{ flex: 1, background: '#f5f5f5' }}>
        {/* 中间面板 - SQL编辑和数据预览 */}
        <Content style={{ display: 'flex', flexDirection: 'column', padding: 16, gap: 16, overflow: 'auto' }}>

          {/* SQL编辑区域 */}
          <Card size="small"
            title={<Space>
              <span style={{ fontWeight: 600 }}>SQL语句</span>
              <Select
                placeholder="请选择数据源"
                value={datasourceId}
                onChange={setDatasourceId}
                size="small"
                style={{ width: 200, marginLeft: 16 }}
                options={datasources.map(d => ({ value: d.id, label: `${d.name} (${d.type})` }))}
              />
            </Space>}
            extra={
              <Space split={<Divider type="vertical" style={{ margin: '0 4px' }} />}>
                <Tooltip title="解析请求参数和返回字段"><Button size="small" icon={<SyncOutlined />} onClick={() => { parseRequestParams(); parseResponseFields(); }}>解析</Button></Tooltip>
                <Tooltip title="执行SQL预览数据"><Button size="small" icon={<EyeOutlined />} onClick={handlePreviewTable} loading={previewLoading}>预览</Button></Tooltip>
                <Tooltip title="获取全部字段"><Button size="small" icon={<TableOutlined />} onClick={handleGetAllFields} loading={previewLoading}>字段</Button></Tooltip>
                <Tooltip title="测试API"><Button size="small" type="primary" icon={<PlayCircleOutlined />} onClick={handleTestApi} loading={testLoading}>测试</Button></Tooltip>
                <Select size="small" placeholder="模板" style={{ width: 90 }} onChange={(v) => { insertTemplate(v); }} allowClear
                  options={[
                    { value: 'SELECT id, name, status, create_time FROM users WHERE id = #{id}', label: '基础查询' },
                    { value: '<if test="name != null">\n  AND name = #{name}\n</if>', label: 'IF条件' },
                    { value: '<foreach collection="ids" item="id" open="(" separator="," close=")">\n  #{id}\n</foreach>', label: 'FOREACH' },
                    { value: '<where>\n  <if test="name != null">AND name = #{name}</if>\n</where>', label: 'WHERE' },
                    { value: '<set>\n  <if test="name != null">name = #{name},</if>\n</set>', label: 'SET' },
                  ]} />
              </Space>
            }>
            <Input.TextArea value={sqlContent} onChange={e => setSqlContent(e.target.value)}
              style={{ border: 'none', resize: 'none', fontFamily: 'Consolas, Monaco, monospace', fontSize: 13, minHeight: 180 }}
              placeholder={`-- 支持MyBatis动态SQL语法
-- 参数绑定: #{param} (预编译，防SQL注入) 或 \${param} (直接替换)
-- 动态标签: <if>, <choose>, <when>, <otherwise>, <foreach>, <where>, <set>, <trim>

SELECT * FROM users
WHERE 1=1
<if test="name != null and name != ''">
  AND name LIKE CONCAT('%', #{name}, '%')
</if>
<if test="status != null">
  AND status = #{status}
</if>`} />
          </Card>

          {/* 数据预览区域 */}
          {showPreview && (
            <Card
              size="small"
              title={
                <Space>
                  <TableOutlined />
                  <span>数据预览</span>
                  {tableName && <Tag color="blue">{tableName}</Tag>}
                  {previewResult && (
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      共 {previewResult.columns.length} 个字段，{previewResult.rows.length} 行数据
                    </Text>
                  )}
                </Space>
              }
              extra={
                <Button
                  size="small"
                  type="text"
                  onClick={() => setShowPreview(false)}
                >
                  收起
                </Button>
              }
            >
              <Spin spinning={previewLoading}>
                {previewResult && previewResult.success ? (
                  <div style={{ maxHeight: 400, overflow: 'auto' }}>
                    <Table
                      size="small"
                      columns={previewResult.columns.map((col: ColumnInfo) => ({
                        title: (
                          <Tooltip title={`${col.name} (${col.type})`}>
                            <div style={{ fontSize: 12 }}>
                              <div style={{ fontWeight: 600 }}>{col.label || col.name}</div>
                              <div style={{ fontSize: 11, color: '#999', fontWeight: 'normal' }}>{col.type}</div>
                            </div>
                          </Tooltip>
                        ),
                        dataIndex: col.name,
                        key: col.name,
                        ellipsis: true,
                        width: 150,
                        render: (value: any) => {
                          if (value === null) return <Tag color="default">NULL</Tag>
                          if (value === undefined) return <Tag color="default">-</Tag>
                          return <span style={{ fontSize: 12 }}>{String(value)}</span>
                        }
                      }))}
                      dataSource={previewResult.rows}
                      rowKey={(_, index) => String(index)}
                      pagination={false}
                      scroll={{ x: 'max-content', y: 300 }}
                      bordered
                    />
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    <TableOutlined style={{ fontSize: 48, marginBottom: 16, color: '#d9d9d9' }} />
                    <div>暂无数据</div>
                  </div>
                )}
              </Spin>
            </Card>
          )}

          {/* 测试结果区域 */}
          {showTestResult && (
            <Card
              size="small"
              title={
                <Space>
                  <PlayCircleOutlined />
                  <span>测试结果</span>
                  {testResult && (
                    <Tag color={testResult.success ? 'success' : 'error'}>
                      {testResult.success ? '成功' : '失败'}
                    </Tag>
                  )}
                </Space>
              }
              extra={
                <Button
                  size="small"
                  type="text"
                  onClick={() => setShowTestResult(false)}
                >
                  收起
                </Button>
              }
            >
              <Spin spinning={testLoading}>
                {testResult ? (
                  testResult.success ? (
                    <div>
                      {/* 测试参数 */}
                      <div style={{ marginBottom: 16 }}>
                        <Text strong style={{ fontSize: 12 }}>请求参数：</Text>
                        <pre style={{
                          background: '#f5f5f5',
                          padding: 8,
                          borderRadius: 4,
                          fontSize: 12,
                          marginTop: 8,
                          maxHeight: 150,
                          overflow: 'auto'
                        }}>
                          {JSON.stringify(testParams, null, 2)}
                        </pre>
                      </div>

                      {/* 返回数据 - JSON格式 */}
                      <div>
                        <Text strong style={{ fontSize: 12 }}>
                          响应数据 (共 {testResult.rows?.length || 0} 条)：
                        </Text>
                        <pre style={{
                          background: '#1e1e1e',
                          color: '#d4d4d4',
                          padding: 12,
                          borderRadius: 4,
                          fontSize: 12,
                          marginTop: 8,
                          maxHeight: 400,
                          overflow: 'auto',
                          fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, monospace'
                        }}>
                          {JSON.stringify({
                            code: 200,
                            message: 'success',
                            data: testResult.rows || [],
                            total: testResult.total || testResult.rows?.length || 0,
                            executionTime: testResult.executionTime
                          }, null, 2)}
                        </pre>
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: '20px', textAlign: 'center' }}>
                      <Text type="danger" style={{ fontSize: 13 }}>
                        {testResult.errorMessage || '测试失败'}
                      </Text>
                    </div>
                  )
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    <PlayCircleOutlined style={{ fontSize: 48, marginBottom: 16, color: '#d9d9d9' }} />
                    <div>点击"测试"按钮执行API测试</div>
                  </div>
                )}
              </Spin>
            </Card>
          )}
        </Content>

        {/* 右侧参数面板 */}
        <Sider
          width={rightSiderWidth}
          style={{ background: '#fff', position: 'relative' }}
          collapsible={false}
          trigger={null}
        >
          {/* 右侧拖拽手柄 */}
          <div
            onMouseDown={() => setIsResizingRight(true)}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 4,
              cursor: 'col-resize',
              background: isResizingRight ? '#1890ff' : 'transparent',
              transition: 'background 0.2s',
              zIndex: 10
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#e8e8e8'}
            onMouseLeave={(e) => !isResizingRight && (e.currentTarget.style.background = 'transparent')}
          >
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 2,
              height: 40,
              background: '#bbb',
              borderRadius: 1,
              pointerEvents: 'none'
            }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Tab切换 */}
            <div style={{ display: 'flex', borderBottom: '1px solid #e8e8e8' }}>
              <div onClick={() => setRightPanelTab('basic')} style={{ flex: 1, padding: '12px 0', textAlign: 'center', cursor: 'pointer', fontWeight: 500, color: rightPanelTab === 'basic' ? '#1890ff' : '#666', borderBottom: rightPanelTab === 'basic' ? '2px solid #1890ff' : '2px solid transparent' }}>
                <SettingOutlined /> 基本信息
              </div>
              <div onClick={() => setRightPanelTab('request')} style={{ flex: 1, padding: '12px 0', textAlign: 'center', cursor: 'pointer', fontWeight: 500, color: rightPanelTab === 'request' ? '#1890ff' : '#666', borderBottom: rightPanelTab === 'request' ? '2px solid #1890ff' : '2px solid transparent' }}>请求参数</div>
              <div onClick={() => setRightPanelTab('response')} style={{ flex: 1, padding: '12px 0', textAlign: 'center', cursor: 'pointer', fontWeight: 500, color: rightPanelTab === 'response' ? '#1890ff' : '#666', borderBottom: rightPanelTab === 'response' ? '2px solid #1890ff' : '2px solid transparent' }}>返回参数</div>
              <div onClick={() => setRightPanelTab('help')} style={{ flex: 1, padding: '12px 0', textAlign: 'center', cursor: 'pointer', fontWeight: 500, color: rightPanelTab === 'help' ? '#1890ff' : '#666', borderBottom: rightPanelTab === 'help' ? '2px solid #1890ff' : '2px solid transparent' }}>
                <QuestionCircleOutlined /> 帮助
              </div>
            </div>

            {rightPanelTab === 'basic' ? (
              <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
                <Form layout="vertical" size="small">
                  <Form.Item label="API名称" required>
                    <Input value={basicInfo.name} onChange={e => updateBasicInfo('name', e.target.value)} placeholder="请输入API名称" />
                  </Form.Item>
                  <Form.Item label="API路径" required>
                    <Input value={basicInfo.apiPath} onChange={e => updateBasicInfo('apiPath', e.target.value)} placeholder="/api/v1/xxx" prefix={basicInfo.protocol.toLowerCase() + "://"} />
                  </Form.Item>
                  {apiId && (
                    <Form.Item label="完整地址">
                      <Space.Compact style={{ width: '100%' }}>
                        <Input
                          style={{ flex: 1 }}
                          value={`${API_SERVER_HOST}/api/ds-api/${apiId}/invoke`}
                          readOnly
                        />
                        <Tooltip title="复制完整地址">
                          <Button icon={<CopyOutlined />} onClick={copyFullApiUrl} />
                        </Tooltip>
                      </Space.Compact>
                    </Form.Item>
                  )}
                  <Row gutter={12}>
                    <Col span={12}>
                      <Form.Item label="请求方式">
                        <Select value={basicInfo.requestMethod} onChange={v => updateBasicInfo('requestMethod', v)} options={[{ value: 'GET' }, { value: 'POST' }, { value: 'PUT' }, { value: 'DELETE' }]} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item label="协议">
                        <Select value={basicInfo.protocol} onChange={v => updateBasicInfo('protocol', v)} options={[{ value: 'HTTP' }, { value: 'HTTPS' }]} />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item label="所属业务流程">
                    <TreeSelect
                      value={basicInfo.workflowId}
                      onChange={v => updateBasicInfo('workflowId', v)}
                      treeData={convertToTreeSelectData(workflows)}
                      placeholder="请选择业务流程"
                      treeDefaultExpandAll
                      allowClear
                    />
                  </Form.Item>
                  <Divider style={{ margin: '12px 0' }} />
                  <Row gutter={12}>
                    <Col span={12}>
                      <Form.Item label="是否分页">
                        <Select value={basicInfo.isPaging} onChange={v => updateBasicInfo('isPaging', v)} options={[{ value: 1, label: '是' }, { value: 0, label: '否' }]} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item label="单页条数上限">
                        <Input type="number" value={basicInfo.pageSizeLimit} onChange={e => updateBasicInfo('pageSizeLimit', Number(e.target.value))} />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={12}>
                    <Col span={12}>
                      <Form.Item label="超时时间(ms)">
                        <Input type="number" value={basicInfo.timeout} onChange={e => updateBasicInfo('timeout', Number(e.target.value))} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item label="可见范围">
                        <Select value={basicInfo.visibleRange} onChange={v => updateBasicInfo('visibleRange', v)} options={[{ value: 1, label: '工作空间' }, { value: 2, label: '私有' }]} />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item label="标签">
                    <Input value={basicInfo.tags} onChange={e => updateBasicInfo('tags', e.target.value)} placeholder="多个标签用逗号分隔" />
                  </Form.Item>
                  <Form.Item label="描述">
                    <Input.TextArea value={basicInfo.description} onChange={e => updateBasicInfo('description', e.target.value)} rows={3} placeholder="API描述" />
                  </Form.Item>
                </Form>
              </div>
            ) : rightPanelTab === 'help' ? (
              <div style={{ flex: 1, overflow: 'auto', padding: 12 }}>
                <pre style={{ fontSize: 12, lineHeight: 1.6, whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'Consolas, Monaco, monospace' }}>{SQL_EXAMPLES}</pre>
              </div>
            ) : rightPanelTab === 'request' ? (
              <>
                {/* 请求参数操作栏 */}
                <div style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Button size="small" icon={<PlusOutlined />} onClick={addRequestParam}>添加参数</Button>
                  <Button size="small" type="link" icon={<SyncOutlined />} onClick={parseRequestParams}>从SQL解析</Button>
                </div>
                {/* 请求参数表格 */}
                <div style={{ flex: 1, overflow: 'auto' }}>
                  <Table columns={requestParamColumns} dataSource={requestParams}
                    rowKey={(_, i) => `req-${i}`} size="small" pagination={false}
                    locale={{ emptyText: <div style={{ color: '#999', padding: 40 }}>暂无请求参数<br/>点击"从SQL解析"自动提取</div> }} />
                </div>
              </>
            ) : (
              <>
                {/* 返回字段操作栏 */}
                <div style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Button size="small" icon={<PlusOutlined />} onClick={addResponseField}>添加字段</Button>
                  <Button size="small" type="link" icon={<SyncOutlined />} onClick={parseResponseFields}>从SQL解析</Button>
                </div>
                {/* 返回字段表格 */}
                <div style={{ flex: 1, overflow: 'auto' }}>
                  <Table columns={responseFieldColumns} dataSource={responseFields}
                    rowKey={(_, i) => `res-${i}`} size="small" pagination={false}
                    locale={{ emptyText: <div style={{ color: '#999', padding: 40 }}>暂无返回字段<br/>点击"从SQL解析"自动提取</div> }} />
                </div>
              </>
            )}
          </div>
        </Sider>
      </Layout>
    </Layout>
  )
}

export default ApiEditor

