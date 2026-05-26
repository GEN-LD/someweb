import { useState, useEffect } from 'react'
import { useAuth } from '../store/AuthContext'
import { getOrders } from '../api/user'
import type { Order } from '../api/user'

interface Address {
  id: number
  name: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  isDefault: boolean
}

interface PaymentMethod {
  id: number
  type: 'alipay' | 'wechat' | 'card'
  name: string
  account: string
  isDefault: boolean
}

const DEFAULT_ADDRESSES: Address[] = [
  { id: 1, name: '张三', phone: '13800000001', province: '北京市', city: '朝阳区', district: '', detail: '建国路88号SOHO现代城A座1208', isDefault: true },
  { id: 2, name: '张三', phone: '13800000001', province: '上海市', city: '浦东新区', district: '', detail: '张江高科技园区博云路2号', isDefault: false },
]

const DEFAULT_PAYMENTS: PaymentMethod[] = [
  { id: 1, type: 'alipay', name: '支付宝', account: '138****0001', isDefault: true },
  { id: 2, type: 'wechat', name: '微信支付', account: 'zhangsan_wx', isDefault: false },
  { id: 3, type: 'card', name: '招商银行储蓄卡', account: '**** **** **** 9012', isDefault: false },
]

const paymentIcons: Record<string, string> = {
  alipay: '💳',
  wechat: '💚',
  card: '🏦',
}

const provinces = ['北京市', '上海市', '广东省', '浙江省', '江苏省', '四川省', '湖北省']

export default function MyInfo() {
  const { user, updateUser } = useAuth()
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [username, setUsername] = useState(user?.username || '')
  const [editing, setEditing] = useState(false)

  const [balance] = useState(12580.50)
  const [addresses, setAddresses] = useState<Address[]>(DEFAULT_ADDRESSES)
  const [payments, setPayments] = useState<PaymentMethod[]>(DEFAULT_PAYMENTS)
  const [editingAddress, setEditingAddress] = useState<number | null>(null)
  const [addingAddress, setAddingAddress] = useState(false)
  const [addressForm, setAddressForm] = useState<Omit<Address, 'id'>>({
    name: '', phone: '', province: '北京市', city: '', district: '', detail: '', isDefault: false,
  })
  const [addingPayment, setAddingPayment] = useState(false)
  const [paymentForm, setPaymentForm] = useState({ type: 'alipay' as PaymentMethod['type'], name: '', account: '' })

  const [orders, setOrders] = useState<Order[]>([])
  const [tab, setTab] = useState<'profile' | 'address' | 'payment' | 'orders'>('profile')

  useEffect(() => {
    if (tab === 'orders') {
      getOrders().then(setOrders).catch(() => setOrders([]))
    }
  }, [tab])

  const handleSaveProfile = async () => {
    const demoUser = { ...user!, email, phone, username }
    updateUser(demoUser as typeof user & { username: string })
    setEditing(false)
  }

  const handleSetDefaultAddress = (id: number) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    )
  }

  const handleDeleteAddress = (id: number) => {
    if (addresses.length <= 1) return
    setAddresses((prev) => prev.filter((a) => a.id !== id))
  }

  const handleAddAddress = () => {
    if (!addressForm.name || !addressForm.phone || !addressForm.city || !addressForm.detail) {
      alert('请填写完整的地址信息')
      return
    }
    const newId = Math.max(0, ...addresses.map((a) => a.id)) + 1
    setAddresses((prev) => [...prev, { ...addressForm, id: newId }])
    setAddingAddress(false)
    setAddressForm({ name: '', phone: '', province: '北京市', city: '', district: '', detail: '', isDefault: false })
  }

  const handleSaveAddress = (id: number) => {
    setAddresses((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...addressForm } : a))
    )
    setEditingAddress(null)
  }

  const handleSetDefaultPayment = (id: number) => {
    setPayments((prev) =>
      prev.map((p) => ({ ...p, isDefault: p.id === id }))
    )
  }

  const handleDeletePayment = (id: number) => {
    if (payments.length <= 1) return
    setPayments((prev) => prev.filter((p) => p.id !== id))
  }

  const handleAddPayment = () => {
    if (!paymentForm.name || !paymentForm.account) {
      alert('请填写完整的支付方式信息')
      return
    }
    const newId = Math.max(0, ...payments.map((p) => p.id)) + 1
    setPayments((prev) => [...prev, { ...paymentForm, id: newId, isDefault: false }])
    setAddingPayment(false)
    setPaymentForm({ type: 'alipay', name: '', account: '' })
  }

  const statusLabels: Record<string, string> = {
    pending: '待付款',
    paid: '已付款',
    shipped: '已发货',
    delivered: '已送达',
    cancelled: '已取消',
  }

  const tabs = [
    { key: 'profile', label: '个人资料' },
    { key: 'address', label: '收货地址' },
    { key: 'payment', label: '支付方式' },
    { key: 'orders', label: '我的订单' },
  ] as const

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">我的信息</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              tab === t.key
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ======== 个人资料 ======== */}
      {tab === 'profile' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="p-8">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-primary text-2xl font-bold">
                  {user?.username?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">{user?.username}</h2>
                <p className="text-sm text-gray-400">ID: {user?.id}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1.5">用户名</label>
                {editing ? (
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                ) : (
                  <p className="text-gray-800">{user?.username}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1.5">邮箱</label>
                {editing ? (
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                ) : (
                  <p className="text-gray-800">{email || '未设置'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1.5">手机号</label>
                {editing ? (
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                ) : (
                  <p className="text-gray-800">{phone || '未设置'}</p>
                )}
              </div>
            </div>

            <div className="mt-6">
              {editing ? (
                <div className="flex gap-3">
                  <button onClick={handleSaveProfile} className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-dark transition-colors cursor-pointer">
                    保存
                  </button>
                  <button onClick={() => setEditing(false)} className="bg-gray-100 text-gray-600 px-6 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors cursor-pointer">
                    取消
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setEmail(user?.email || '')
                    setPhone(user?.phone || '')
                    setUsername(user?.username || '')
                    setEditing(true)
                  }}
                  className="border border-primary text-primary px-6 py-2 rounded-lg font-medium hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  编辑资料
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 p-8">
            <h3 className="text-lg font-bold text-gray-800 mb-6">账户余额</h3>
            <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
              <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white text-lg">¥</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">可用余额</p>
                <p className="text-3xl font-bold text-gray-800">¥{balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</p>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors cursor-pointer">
                充值
              </button>
              <button className="border border-gray-200 text-gray-600 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer">
                明细
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======== 收货地址 ======== */}
      {tab === 'address' && (
        <div className="space-y-4">
          {addresses.map((addr) => (
            <div key={addr.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              {editingAddress === addr.id ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">收货人</label>
                      <input
                        type="text"
                        value={addressForm.name}
                        onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">手机号</label>
                      <input
                        type="tel"
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">省份</label>
                      <select
                        value={addressForm.province}
                        onChange={(e) => setAddressForm({ ...addressForm, province: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm bg-white"
                      >
                        {provinces.map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">城市/区</label>
                      <input
                        type="text"
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm text-gray-600 mb-1">详细地址</label>
                      <input
                        type="text"
                        value={addressForm.detail}
                        onChange={(e) => setAddressForm({ ...addressForm, detail: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => handleSaveAddress(addr.id)} className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors cursor-pointer">保存</button>
                    <button onClick={() => setEditingAddress(null)} className="bg-gray-100 text-gray-600 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors cursor-pointer">取消</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-gray-800">{addr.name}</span>
                      <span className="text-sm text-gray-400">{addr.phone}</span>
                      {addr.isDefault && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">默认</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingAddress(addr.id)
                          setAddressForm({ name: addr.name, phone: addr.phone, province: addr.province, city: addr.city, district: addr.district, detail: addr.detail, isDefault: addr.isDefault })
                        }}
                        className="text-sm text-gray-400 hover:text-primary transition-colors cursor-pointer"
                      >
                        编辑
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500">{addr.province} {addr.city} {addr.district} {addr.detail}</p>
                  <div className="flex gap-3 mt-3">
                    {!addr.isDefault && (
                      <button onClick={() => handleSetDefaultAddress(addr.id)} className="text-xs text-primary hover:underline cursor-pointer">
                        设为默认
                      </button>
                    )}
                    <button onClick={() => handleDeleteAddress(addr.id)} className="text-xs text-red-400 hover:text-red-500 hover:underline cursor-pointer">
                      删除
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
          {addingAddress ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-medium text-gray-800 mb-4">新增地址</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">收货人</label>
                  <input type="text" value={addressForm.name} onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="收货人姓名" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">手机号</label>
                  <input type="tel" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="手机号码" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">省份</label>
                  <select value={addressForm.province} onChange={(e) => setAddressForm({ ...addressForm, province: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm bg-white">
                    {provinces.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">城市/区</label>
                  <input type="text" value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="城市" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-gray-600 mb-1">详细地址</label>
                  <input type="text" value={addressForm.detail} onChange={(e) => setAddressForm({ ...addressForm, detail: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="街道/门牌号" />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={handleAddAddress} className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors cursor-pointer">确认添加</button>
                <button onClick={() => { setAddingAddress(false); setAddressForm({ name: '', phone: '', province: '北京市', city: '', district: '', detail: '', isDefault: false }) }} className="bg-gray-100 text-gray-600 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors cursor-pointer">取消</button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setAddingAddress(true)}
              className="w-full border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center text-sm text-gray-400 hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              + 添加新地址
            </button>
          )}
        </div>
      )}

      {/* ======== 支付方式 ======== */}
      {tab === 'payment' && (
        <div className="space-y-4">
          {payments.map((pm) => (
            <div key={pm.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{paymentIcons[pm.type]}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800">{pm.name}</span>
                      {pm.isDefault && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">默认</span>
                      )}
                    </div>
                    <span className="text-sm text-gray-400">{pm.account}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {!pm.isDefault && (
                    <button onClick={() => handleSetDefaultPayment(pm.id)} className="text-xs text-primary hover:underline cursor-pointer">
                      设为默认
                    </button>
                  )}
                  <button onClick={() => handleDeletePayment(pm.id)} className="text-xs text-red-400 hover:text-red-500 hover:underline cursor-pointer">
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
          {addingPayment ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-medium text-gray-800 mb-4">新增支付方式</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">类型</label>
                  <div className="flex gap-3">
                    {([['alipay', '支付宝'], ['wechat', '微信支付'], ['card', '银行卡']] as const).map(([val, label]) => (
                      <label key={val} className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 cursor-pointer transition-colors ${
                        paymentForm.type === val ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                      }`}>
                        <input type="radio" name="paytype" value={val} checked={paymentForm.type === val}
                          onChange={(e) => setPaymentForm({ ...paymentForm, type: e.target.value as PaymentMethod['type'] })}
                          className="accent-primary"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">名称</label>
                  <input type="text" value={paymentForm.name} onChange={(e) => setPaymentForm({ ...paymentForm, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="如：我的支付宝" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">账号</label>
                  <input type="text" value={paymentForm.account} onChange={(e) => setPaymentForm({ ...paymentForm, account: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="账号/卡号" />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={handleAddPayment} className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors cursor-pointer">确认添加</button>
                <button onClick={() => { setAddingPayment(false); setPaymentForm({ type: 'alipay', name: '', account: '' }) }} className="bg-gray-100 text-gray-600 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors cursor-pointer">取消</button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setAddingPayment(true)}
              className="w-full border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center text-sm text-gray-400 hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              + 添加支付方式
            </button>
          )}
        </div>
      )}

      {/* ======== 我的订单 ======== */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center text-gray-400">
              暂无订单
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-gray-500">订单号: {order.orderNo}</span>
                  <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                    order.status === 'delivered' ? 'bg-green-50 text-green-600'
                    : order.status === 'cancelled' ? 'bg-gray-50 text-gray-500'
                    : 'bg-blue-50 text-blue-600'
                  }`}>
                    {statusLabels[order.status] || order.status}
                  </span>
                </div>
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 py-3 border-t border-gray-50">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {item.image && <img src={item.image} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{item.productName}</p>
                      <p className="text-xs text-gray-400">x{item.quantity}</p>
                    </div>
                    <span className="text-sm text-gray-700">¥{item.price.toFixed(2)}</span>
                  </div>
                ))}
                <div className="mt-3 pt-3 border-t border-gray-100 text-right">
                  <span className="text-sm text-gray-500">合计: </span>
                  <span className="text-lg font-bold text-red-500">¥{order.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
