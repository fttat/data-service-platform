import request from '../utils/request'

export interface UserItem {
  id?: number
  username: string
  password?: string
  nickname?: string
  email?: string
  phone?: string
  gender?: number
  status?: number
  deptId?: number
  deptName?: string
  createdAt?: string
}

export interface UserPageParams {
  current?: number
  size?: number
  username?: string
  phone?: string
  status?: number
}

// 分页查询用户
export function getUserPage(params: UserPageParams) {
  return request.get('/system/user/page', { params })
}

// 获取用户详情
export function getUserById(id: number) {
  return request.get(`/system/user/${id}`)
}

// 新增用户
export function createUser(data: UserItem) {
  return request.post('/system/user', data)
}

// 修改用户
export function updateUser(data: UserItem) {
  return request.put('/system/user', data)
}

// 删除用户
export function deleteUser(id: number) {
  return request.delete(`/system/user/${id}`)
}

// 导出用户
export function exportUsers(params: UserPageParams) {
  return request.get('/system/user/export', {
    params,
    responseType: 'blob'
  })
}

