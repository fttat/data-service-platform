import request from '../utils/request'

// 仪表板统计数据
export interface DashboardStatistics {
  datasourceCount: number
  apiCount: number
  publishedApiCount: number
  groupCount: number
  todayCallCount: number
}

// 趋势数据
export interface TrendData {
  date: string
  groupCalls: Record<string, number>
}

// 热门API数据
export interface HotApiData {
  id: number
  name: string
  path: string
  callCount: number
}

// 获取仪表板统计数据
export const getDashboardStatistics = () => {
  return request.get<any, { data: DashboardStatistics }>('/dashboard/statistics')
}

// 获取最近7天API调用趋势
export const getCallTrend = () => {
  return request.get<any, { data: TrendData[] }>('/dashboard/trend')
}

// 获取热门API列表
export const getHotApis = () => {
  return request.get<any, { data: HotApiData[] }>('/dashboard/hot-apis')
}

