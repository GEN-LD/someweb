import { Link } from 'react-router-dom'
import { useAuth } from '../store/AuthContext'

const categories = ['电子产品', '服装', '食品', '家居', '运动']

const banners = [
  { id: 1, title: '新品首发', subtitle: '全场上新 低至5折', bg: 'from-indigo-500 to-purple-600' },
  { id: 2, title: '限时秒杀', subtitle: '每日10点 准时开抢', bg: 'from-orange-400 to-red-500' },
  { id: 3, title: '品牌特卖', subtitle: '大牌好物 一折起', bg: 'from-emerald-400 to-teal-600' },
]

export default function Home() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex gap-4 overflow-x-auto pb-4">
        {banners.map((b) => (
          <div
            key={b.id}
            className={`flex-shrink-0 w-full md:w-2/3 lg:w-1/2 rounded-2xl bg-gradient-to-r ${b.bg} p-8 text-white`}
          >
            <h2 className="text-3xl font-bold">{b.title}</h2>
            <p className="mt-2 text-white/80">{b.subtitle}</p>
            <Link
              to="/products"
              className="inline-block mt-6 bg-white text-gray-800 px-6 py-2 rounded-full text-sm font-medium hover:bg-white/90 transition-colors"
            >
              立即选购
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <h2 className="text-xl font-bold text-gray-800 mb-6">商品分类</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat}
              to={`/products?category=${cat}`}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="w-12 h-12 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-3">
                <span className="text-primary text-xl">icon</span>
              </div>
              <span className="text-sm font-medium text-gray-700">{cat}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-12 text-center">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          {isAuthenticated ? '欢迎回来' : '首次访问？'}
        </h2>
        <p className="text-gray-500 mb-6">
          {isAuthenticated
            ? '前往商品列表发现更多好物'
            : '登录后享受更多专属优惠'}
        </p>
        <Link
          to={isAuthenticated ? '/products' : '/login'}
          className="inline-block bg-primary text-white px-8 py-3 rounded-full font-medium hover:bg-primary-dark transition-colors"
        >
          {isAuthenticated ? '浏览商品' : '立即登录'}
        </Link>
      </div>
    </div>
  )
}
