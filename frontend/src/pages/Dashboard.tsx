import { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Spin, Table, Tag } from 'antd'
import { useNavigate } from 'react-router-dom'
import {
  DatabaseOutlined,
  ApiOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FolderOutlined,
  FireOutlined
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { getDashboardStatistics, getCallTrend, getHotApis, DashboardStatistics, TrendData, HotApiData } from '../api/dashboard'

// 图表颜色
const COLORS = ['#1677ff', '#52c41a', '#722ed1', '#fa8c16', '#eb2f96', '#13c2c2', '#faad14', '#2f54eb']

const Dashboard = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStatistics>({ datasourceCount: 0, apiCount: 0, publishedApiCount: 0, groupCount: 0, todayCallCount: 0 })
  const [trendData, setTrendData] = useState<TrendData[]>([])
  const [hotApis, setHotApis] = useState<HotApiData[]>([])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [statsRes, trendRes, hotRes] = await Promise.all([
          getDashboardStatistics(),
          getCallTrend(),
          getHotApis()
        ])
        setStats(statsRes.data)
        setTrendData(trendRes.data)
        setHotApis(hotRes.data)
      } catch (error) {
        console.error('获取仪表板数据失败', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // 从趋势数据中提取分组名称和系列数据
  const getChartOption = () => {
    if (!trendData.length) return {}

    const dates = trendData.map(d => d.date)
    const groupNames = Object.keys(trendData[0]?.groupCalls || {})

    const series = groupNames.map((name, index) => ({
      name,
      type: 'line',
      smooth: true,
      data: trendData.map(d => d.groupCalls[name] || 0),
      itemStyle: { color: COLORS[index % COLORS.length] },
      areaStyle: { color: `${COLORS[index % COLORS.length]}20` }
    }))

    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
      legend: { data: groupNames, bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: dates, axisLabel: { color: '#666' } },
      yAxis: { type: 'value', name: '调用次数', axisLabel: { color: '#666' } },
      series
    }
  }

  const hotApiColumns = [
    { title: '排名', key: 'rank', width: 60, render: (_: any, __: any, index: number) => <Tag color={index < 3 ? 'red' : 'default'}>{index + 1}</Tag> },
    { title: 'API名称', dataIndex: 'name', key: 'name' },
    { title: '调用次数', dataIndex: 'callCount', key: 'callCount', render: (v: number) => <span style={{ color: '#fa8c16', fontWeight: 500 }}>{v}</span> }
  ]

  return (
    <Spin spinning={loading}>
      <div>
        <h2 style={{ marginBottom: 24 }}>工作台</h2>

        <Row gutter={[24, 24]}>
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ borderRadius: 12, cursor: 'pointer' }} onClick={() => navigate('/datasource')}>
              <Statistic title="数据源总数" value={stats.datasourceCount} prefix={<DatabaseOutlined style={{ color: '#1677ff' }} />} valueStyle={{ color: '#1677ff' }} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ borderRadius: 12, cursor: 'pointer' }} onClick={() => navigate('/dataservice')}>
              <Statistic title="API总数" value={stats.apiCount} prefix={<ApiOutlined style={{ color: '#52c41a' }} />} valueStyle={{ color: '#52c41a' }} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ borderRadius: 12 }}>
              <Statistic title="已发布API" value={stats.publishedApiCount} prefix={<CheckCircleOutlined style={{ color: '#722ed1' }} />} valueStyle={{ color: '#722ed1' }} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ borderRadius: 12 }}>
              <Statistic title="今日调用次数" value={stats.todayCallCount} prefix={<ClockCircleOutlined style={{ color: '#fa8c16' }} />} valueStyle={{ color: '#fa8c16' }} />
            </Card>
          </Col>
        </Row>

        <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
          <Col xs={24} lg={16}>
            <Card title="API调用趋势（最近7天）" bordered={false} style={{ borderRadius: 12, height: 400 }}>
              {trendData.length > 0 ? (
                <ReactECharts option={getChartOption()} style={{ height: 320 }} />
              ) : (
                <div style={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>暂无调用数据</div>
              )}
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card title={<span><FireOutlined style={{ color: '#fa8c16' }} /> 热门API（最近7天）</span>} bordered={false} style={{ borderRadius: 12, height: 400 }}>
              {hotApis.length > 0 ? (
                <Table columns={hotApiColumns} dataSource={hotApis} rowKey="id" pagination={false} size="small" scroll={{ y: 300 }} />
              ) : (
                <div style={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>暂无调用数据</div>
              )}
            </Card>
          </Col>
        </Row>

        <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
          <Col xs={24}>
            <Card title="快捷操作" bordered={false} style={{ borderRadius: 12 }}>
              <Row gutter={16}>
                <Col xs={12} sm={6}>
                  <Card.Grid style={{ width: '100%', textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/datasource')}>
                    <DatabaseOutlined style={{ fontSize: 24, color: '#1677ff' }} />
                    <div style={{ marginTop: 8 }}>新建数据源</div>
                  </Card.Grid>
                </Col>
                <Col xs={12} sm={6}>
                  <Card.Grid style={{ width: '100%', textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/dataservice')}>
                    <ApiOutlined style={{ fontSize: 24, color: '#52c41a' }} />
                    <div style={{ marginTop: 8 }}>新建API</div>
                  </Card.Grid>
                </Col>
                <Col xs={12} sm={6}>
                  <Card.Grid style={{ width: '100%', textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/dataservice')}>
                    <FolderOutlined style={{ fontSize: 24, color: '#722ed1' }} />
                    <div style={{ marginTop: 8 }}>服务开发</div>
                  </Card.Grid>
                </Col>
                <Col xs={12} sm={6}>
                  <Card.Grid style={{ width: '100%', textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/api-management')}>
                    <CheckCircleOutlined style={{ fontSize: 24, color: '#fa8c16' }} />
                    <div style={{ marginTop: 8 }}>API管理</div>
                  </Card.Grid>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </div>
    </Spin>
  )
}

export default Dashboard

