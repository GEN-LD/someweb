import client from './client'

export interface LoginRequest {
  username: string
  password: string
}

export interface User {
  id: number
  username: string
  email: string
  phone: string
  avatar: string
}

export interface AuthResponse {
  token: string
  user: User
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const res = await client.post<AuthResponse>('/auth/login', data)
  return res.data
}

export async function logout(): Promise<void> {
  await client.post('/auth/logout')
}
