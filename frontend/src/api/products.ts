import client from './client'

export interface Product {
  id: number
  name: string
  description: string
  price: number
  originalPrice?: number
  images: string[]
  category: string
  stock: number
  sales: number
  rating: number
}

export interface ProductListParams {
  page?: number
  pageSize?: number
  keyword?: string
  category?: string
}

export interface ProductListResponse {
  list: Product[]
  total: number
  page: number
  pageSize: number
}

export async function getProducts(params: ProductListParams): Promise<ProductListResponse> {
  const res = await client.get<ProductListResponse>('/products', { params })
  return res.data
}

export async function getProductById(id: number): Promise<Product> {
  const res = await client.get<Product>(`/products/${id}`)
  return res.data
}
