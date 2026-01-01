import { useState, useEffect } from 'react'
import { Table, Button, Space, Input, Card, Select, Tag, DatePicker, Drawer, Descriptions, Statistic, Row, Col } from 'antd'
import { SearchOutlined, EyeOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import request from '../../utils/request'

const { RangePicker } = DatePicker

interface CallLogItem {
  id: number; apiId: number; apiName: string; apiPath: string; appId: number; appName: string
  requestParams: string; responseData: string; status: number; costTime: number
  clientIp: string; errorMsg?: string; createdAt: string
}

const statusMap: Record<number, { text: string; color: string }> = { 0: { text: '失败', color: 'red' }, 1: { text: '成功', color: 'green' } }

const ApiCallLogList = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<CallLogItem[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchApiName, setSearchApiName] = useState('')
  const [searchAppName, setSearchAppName] = useState('')
  const [searchStatus, setSearchStatus] = useState<number | undefined>()
  const [detailDrawerVisible, setDetailDrawerVisible] = useState(false)
  const [selectedLog, setSelectedLog] = useState<CallLogItem | null>(null)
  const [statistics, setStatistics] = useState({ totalCalls: 0, successCalls: 0, failedCalls: 0, successRate: 0 })

  const mockData: CallLogItem[] = [
    { id: 1, apiId: 1, apiName: '获取用户列表', apiPath: '/api/v1/users', appId: 1, appName: '移动端APP', requestParams: '{"page":1,"size":10}', responseData: '{"code":0,"data":[...]}', status: 1, costTime: 45, clientIp: '192.168.1.100', createdAt: '2024-01-15 10:30:00' },
    { id: 2, apiId: 2, apiName: '获取用户详情', apiPath: '/api/v1/users/1', appId: 1, appName: '移动端APP', requestParams: '{}', responseData: '{"code":0,"data":{...}}', status: 1, costTime: 23, clientIp: '192.168.1.100', createdAt: '2024-01-15 10:29:00' },
    { id: 3, apiId: 3, apiName: '创建订单', apiPath: '/api/v1/orders', appId: 2, appName: '第三方系统', requestParams: '{"productId":1}', responseData: '{"code":500,"msg":"error"}', status: 0, costTime: 1500, clientIp: '10.0.0.50', errorMsg: '数据库连接超时', createdAt: '2024-01-15 10:28:00' },
  ]

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await request.get('/api-call-log/page', { params: { current, size: pageSize, status: searchStatus } })
      setData(res.data.records); setTotal(res.data.total)
    } catch { setData(mockData); setTotal(mockData.length) } finally { setLoading(false) }
  }

  const fetchStatistics = async () => {
    try {
      const res = await request.get('/api-call-log/statistics/api/0')
      setStatistics(res.data)
    } catch { setStatistics({ totalCalls: 15680, successCalls: 15234, failedCalls: 446, successRate: 97.16 }) }
  }

  useEffect(() => { fetchData(); fetchStatistics() }, [current, pageSize])

  const handleSearch = () => { setCurrent(1); fetchData() }
  const handleViewDetail = (record: CallLogItem) => { setSelectedLog(record); setDetailDrawerVisible(true) }

  const columns: ColumnsType<CallLogItem> = [
    { title: 'API名称', dataIndex: 'apiName', key: 'apiName', width: 150 },
    { title: 'API路径', dataIndex: 'apiPath', key: 'apiPath', width: 180 },
    { title: '应用名称', dataIndex: 'appName', key: 'appName', width: 120 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag> },
    { title: '耗时(ms)', dataIndex: 'costTime', key: 'costTime', width: 100, render: (t) => <span style={{ color: t > 1000 ? 'red' : t > 500 ? 'orange' : 'green' }}>{t}</span> },
    { title: '客户端IP', dataIndex: 'clientIp', key: 'clientIp', width: 130 },
    { title: '错误信息', dataIndex: 'errorMsg', key: 'errorMsg', width: 150, ellipsis: true },
    { title: '调用时间', dataIndex: 'createdAt', key: 'createdAt', width: 160 },
    {
      title: '操作', key: 'action', width: 80, fixed: 'right',
      render: (_, record) => <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>详情</Button>
    },
  ]

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card><Statistic title="总调用次数" value={statistics.totalCalls} /></Card></Col>
        <Col span={6}><Card><Statistic title="成功次数" value={statistics.successCalls} valueStyle={{ color: '#3f8600' }} /></Card></Col>
        <Col span={6}><Card><Statistic title="失败次数" value={statistics.failedCalls} valueStyle={{ color: '#cf1322' }} /></Card></Col>
        <Col span={6}><Card><Statistic title="成功率" value={statistics.successRate} suffix="%" precision={2} /></Card></Col>
      </Row>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="API名称" value={searchApiName} onChange={(e) => setSearchApiName(e.target.value)} style={{ width: 150 }} allowClear />
          <Input placeholder="应用名称" value={searchAppName} onChange={(e) => setSearchAppName(e.target.value)} style={{ width: 150 }} allowClear />
          <Select placeholder="状态" value={searchStatus} onChange={setSearchStatus} style={{ width: 100 }} allowClear options={[{ value: 0, label: '失败' }, { value: 1, label: '成功' }]} />
          <RangePicker showTime />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
        </Space>
      </Card>
      <Card bordered={false}>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1200 }} pagination={{ current, pageSize, total, showSizeChanger: true, showTotal: (t) => `共 ${t} 条`, onChange: (p, s) => { setCurrent(p); setPageSize(s) } }} />
      </Card>
      <Drawer title="调用详情" open={detailDrawerVisible} onClose={() => setDetailDrawerVisible(false)} width={600}>
        {selectedLog && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="API名称">{selectedLog.apiName}</Descriptions.Item>
            <Descriptions.Item label="API路径">{selectedLog.apiPath}</Descriptions.Item>
            <Descriptions.Item label="应用名称">{selectedLog.appName}</Descriptions.Item>
            <Descriptions.Item label="状态"><Tag color={statusMap[selectedLog.status]?.color}>{statusMap[selectedLog.status]?.text}</Tag></Descriptions.Item>
            <Descriptions.Item label="耗时">{selectedLog.costTime} ms</Descriptions.Item>
            <Descriptions.Item label="客户端IP">{selectedLog.clientIp}</Descriptions.Item>
            <Descriptions.Item label="调用时间">{selectedLog.createdAt}</Descriptions.Item>
            <Descriptions.Item label="请求参数"><pre style={{ margin: 0, maxHeight: 200, overflow: 'auto' }}>{JSON.stringify(JSON.parse(selectedLog.requestParams || '{}'), null, 2)}</pre></Descriptions.Item>
            <Descriptions.Item label="响应数据"><pre style={{ margin: 0, maxHeight: 200, overflow: 'auto' }}>{JSON.stringify(JSON.parse(selectedLog.responseData || '{}'), null, 2)}</pre></Descriptions.Item>
            {selectedLog.errorMsg && <Descriptions.Item label="错误信息"><span style={{ color: 'red' }}>{selectedLog.errorMsg}</span></Descriptions.Item>}
          </Descriptions>
        )}
      </Drawer>
    </div>
  )
}

export default ApiCallLogList

