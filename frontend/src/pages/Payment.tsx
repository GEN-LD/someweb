import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { submitPayment } from '../api/payment'
import type { Product } from '../api/products'

interface OrderItem {
  name: string
  price: number
  quantity: number
  image?: string
}

const paymentMethods = [
  { id: 'alipay', name: '支付宝', icon: '💳' },
  { id: 'wechat', name: '微信支付', icon: '💚' },
  { id: 'card', name: '银行卡', icon: '🏦' },
]

const provinces = ['北京市', '上海市', '广东省', '浙江省', '江苏省', '四川省', '湖北省']

export default function Payment() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as { product?: Product; quantity?: number } | null

  const [address, setAddress] = useState({
    name: '',
    phone: '',
    province: '北京市',
    city: '',
    district: '',
    detail: '',
  })
  const [paymentMethod, setPaymentMethod] = useState('alipay')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const item: OrderItem | null = state?.product
    ? {
        name: state.product.name,
        price: state.product.price,
        quantity: state.quantity || 1,
        image: state.product.images[0],
      }
    : null

  const total = item ? item.price * item.quantity : 0

  const handleSubmit = async () => {
    if (!item) return
    if (!address.name || !address.phone || !address.city || !address.detail) {
      alert('请填写完整的收货信息')
      return
    }
    setSubmitting(true)
    try {
      await submitPayment({
        orderId: 0,
        address,
        paymentMethod,
      })
      setSuccess(true)
    } catch {
      alert('支付失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">支付成功</h1>
        <p className="text-gray-500 mb-8">感谢您的购买，商品将尽快发货</p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate('/products')}
            className="bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary-dark transition-colors cursor-pointer"
          >
            继续购物
          </button>
          <button
            onClick={() => navigate('/my')}
            className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors cursor-pointer"
          >
            查看订单
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">确认订单</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">收货地址</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">收货人</label>
                <input
                  type="text"
                  value={address.name}
                  onChange={(e) => setAddress({ ...address, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                  placeholder="姓名"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">手机号</label>
                <input
                  type="tel"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                  placeholder="手机号码"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">省份</label>
                <select
                  value={address.province}
                  onChange={(e) => setAddress({ ...address, province: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm bg-white"
                >
                  {provinces.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">城市</label>
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                  placeholder="城市"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">详细地址</label>
                <input
                  type="text"
                  value={address.detail}
                  onChange={(e) => setAddress({ ...address, detail: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                  placeholder="街道/门牌号"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">支付方式</h2>
            <div className="space-y-3">
              {paymentMethods.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-colors cursor-pointer ${
                    paymentMethod === m.id
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={m.id}
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                    className="accent-primary"
                  />
                  <span className="text-lg">{m.icon}</span>
                  <span className="font-medium text-gray-700">{m.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4">订单明细</h2>
            {item ? (
              <>
                <div className="flex items-center gap-3 py-3 border-b border-gray-50">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {item.image && (
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">x{item.quantity}</p>
                  </div>
                  <span className="text-sm text-gray-700">¥{item.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-3 text-sm">
                  <span className="text-gray-500">商品合计</span>
                  <span className="text-gray-700">¥{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-3 text-sm border-t border-gray-50">
                  <span className="text-gray-500">运费</span>
                  <span className="text-green-500">免运费</span>
                </div>
                <div className="flex justify-between py-4 border-t border-gray-100 font-bold">
                  <span className="text-gray-800">应付总额</span>
                  <span className="text-xl text-red-500">¥{total.toFixed(2)}</span>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="w-full mt-4 bg-red-500 text-white py-3 rounded-xl font-medium hover:bg-red-600 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? '支付中...' : '立即支付'}
                </button>
              </>
            ) : (
              <div className="text-center py-8 text-gray-400">
                请在商品详情页选择商品后下单
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
