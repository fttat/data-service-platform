import request from '../utils/request'

export interface RoleItem {
  id?: number
  name: string
  code: string
  sortOrder?: number
  status?: number
  remark?: string
  createdAt?: string
}

export interface RolePageParams {
  current?: number
  size?: number
  name?: string
}

// 分页查询角色
export function getRolePage(params: RolePageParams) {
  return request.get('/system/role/page', { params })
}

// 获取所有角色
export function getRoleList() {
  return request.get('/system/role/list')
}

// 获取角色详情
export function getRoleById(id: number) {
  return request.get(`/system/role/${id}`)
}

// 新增角色
export function createRole(data: RoleItem) {
  return request.post('/system/role', data)
}

// 修改角色
export function updateRole(data: RoleItem) {
  return request.put('/system/role', data)
}

// 删除角色
export function deleteRole(id: number) {
  return request.delete(`/system/role/${id}`)
}

