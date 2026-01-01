import request from '../utils/request'

export interface DeptItem {
  id?: number
  name: string
  parentId?: number
  sortOrder?: number
  leader?: string
  phone?: string
  email?: string
  status?: number
  createdAt?: string
  children?: DeptItem[]
}

// 获取部门树
export function getDeptTree(name?: string) {
  return request.get('/system/dept/tree', { params: { name } })
}

// 获取部门详情
export function getDeptById(id: number) {
  return request.get(`/system/dept/${id}`)
}

// 新增部门
export function createDept(data: DeptItem) {
  return request.post('/system/dept', data)
}

// 修改部门
export function updateDept(data: DeptItem) {
  return request.put('/system/dept', data)
}

// 删除部门
export function deleteDept(id: number) {
  return request.delete(`/system/dept/${id}`)
}

