import request from '../utils/request'

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  userId: number
  username: string
  nickname: string
  avatar?: string
}

export const login = (params: LoginParams) => {
  return request.post<any, { data: LoginResult }>('/auth/login', params)
}

export const logout = () => {
  return request.post('/auth/logout')
}

export const getCurrentUser = () => {
  return request.get('/auth/info')
}

