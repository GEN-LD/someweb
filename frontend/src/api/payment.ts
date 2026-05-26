import client from './client'

export interface PaymentRequest {
  orderId: number
  address: {
    name: string
    phone: string
    province: string
    city: string
    district: string
    detail: string
  }
  paymentMethod: string
}

export interface PaymentResponse {
  paymentNo: string
  amount: number
  status: string
  payUrl?: string
}

export async function submitPayment(data: PaymentRequest): Promise<PaymentResponse> {
  const res = await client.post<PaymentResponse>('/payment/submit', data)
  return res.data
}

export async function getPaymentStatus(orderId: number): Promise<PaymentResponse> {
  const res = await client.get<PaymentResponse>(`/payment/status/${orderId}`)
  return res.data
}
