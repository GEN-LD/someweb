import client from './client'
import type { User } from './auth'

export interface Order {
  id: number
  orderNo: string
  totalAmount: number
  status: string
  createdAt: string
  items: {
    id: number
    productName: string
    price: number
    quantity: number
    image: string
  }[]
}

export async function getUserInfo(): Promise<User> {
  const res = await client.get<User>('/user/info')
  return res.data
}

export async function updateUserInfo(data: Partial<User>): Promise<User> {
  const res = await client.put<User>('/user/info', data)
  return res.data
}

export async function getOrders(): Promise<Order[]> {
  const res = await client.get<Order[]>('/user/orders')
  return res.data
}
