import request from '../utils/request'

export interface Datasource {
  id?: number
  name: string
  type: string
  host: string
  port: number
  databaseName?: string
  username?: string
  password?: string
  description?: string
  status?: number
  createdAt?: string
  updatedAt?: string
}

export interface PageParams {
  current: number
  size: number
  name?: string
  type?: string
}

export interface PageResult<T> {
  records: T[]
  total: number
  size: number
  current: number
  pages: number
}

export const getDatasourcePage = (params: PageParams) => {
  return request.get<any, { data: PageResult<Datasource> }>('/datasource/page', { params })
}

export const getDatasourceList = () => {
  return request.get<any, { data: Datasource[] }>('/datasource/list')
}

export const getDatasourceById = (id: number) => {
  return request.get<any, { data: Datasource }>(`/datasource/${id}`)
}

export const createDatasource = (data: Datasource) => {
  return request.post('/datasource', data)
}

export const updateDatasource = (data: Datasource) => {
  return request.put('/datasource', data)
}

export const deleteDatasource = (id: number) => {
  return request.delete(`/datasource/${id}`)
}

export const testDatasourceConnection = (data: Datasource) => {
  return request.post<any, { data: boolean }>('/datasource/test', data)
}

export interface DriverTypeInfo {
  label: string
  value: string
  category: string
  icon: string
  defaultPort: number
  hasDriver: boolean
  driverAvailable: boolean
}

export interface FieldOption {
  label: string
  value: string
}

export interface FormField {
  name: string
  label: string
  type: string  // text, password, number, select, textarea
  required: boolean
  placeholder: string
  defaultValue: string
  options?: FieldOption[]
}

export interface DriverConfig {
  type: string
  label: string
  icon: string
  category: string
  defaultPort: number
  connectionType: string
  formFields?: FormField[]
}

export const getDriverTypes = () => {
  return request.get<any, { data: DriverTypeInfo[] }>('/driver/types')
}

export const getDriverConfig = (type: string) => {
  return request.get<any, { data: DriverConfig }>(`/driver/config/${type}`)
}

export interface QueryRequest {
  datasourceId: number
  query: string
  current?: number
  size?: number
  maxRows?: number
}

export interface ColumnInfo {
  name: string
  type: string
  label: string
}

export interface QueryResult {
  columns: ColumnInfo[]
  rows: Record<string, any>[]
  total: number
  executionTime: number
  success: boolean
  errorMessage?: string
}

export const executeQuery = (data: QueryRequest) => {
  return request.post<any, { data: QueryResult }>('/datasource/query', data)
}

export const previewData = (datasourceId: number, tableName: string, maxRows: number = 100) => {
  return request.get<any, { data: QueryResult }>('/datasource/preview', {
    params: { datasourceId, tableName, maxRows }
  })
}

// 表信息
export interface TableInfo {
  name: string
  type: string
  remarks?: string
}

// 字段信息
export interface ColumnInfoDetail {
  name: string
  type: string
  size: string
  nullable: string
  remarks?: string
}

// 获取数据库表列表
export const getDatasourceTables = (datasourceId: number) => {
  return request.get<any, { data: TableInfo[] }>(`/datasource/${datasourceId}/tables`)
}

// 获取表字段列表
export const getTableColumns = (datasourceId: number, tableName: string) => {
  return request.get<any, { data: ColumnInfoDetail[] }>(`/datasource/${datasourceId}/tables/${tableName}/columns`)
}
