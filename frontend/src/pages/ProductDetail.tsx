import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProductById } from '../api/products'
import type { Product } from '../api/products'
import { useAuth } from '../store/AuthContext'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true)
      try {
        const res = await getProductById(Number(id))
        setProduct(res)
      } catch {
        setProduct(null)
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [id])

  const handleBuy = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    navigate(`/payment`, { state: { product, quantity } })
  }

  if (loading) {
    return <div className="text-center py-20 text-gray-400">加载中...</div>
  }

  if (!product) {
    return <div className="text-center py-20 text-gray-400">商品不存在</div>
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden mb-4">
            {product.images[activeImage] ? (
              <img
                src={product.images[activeImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                暂无图片
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors cursor-pointer ${
                    i === activeImage ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-800">{product.name}</h1>
          <p className="mt-2 text-sm text-gray-400">{product.description}</p>

          <div className="mt-6 bg-red-50 rounded-xl p-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-red-500">
                ¥{product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-gray-400 line-through">
                  ¥{product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <div className="flex gap-4 mt-2 text-xs text-gray-500">
              <span>库存: {product.stock}</span>
              <span>已售: {product.sales}</span>
              <span>评分: {product.rating}/5</span>
            </div>
          </div>

          <div className="mt-6">
            <span className="text-sm text-gray-600">数量</span>
            <div className="flex items-center gap-3 mt-2">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 cursor-pointer"
              >
                -
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))
                }
                className="w-16 text-center border border-gray-200 rounded-lg py-1"
              />
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <button className="flex-1 bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 transition-colors cursor-pointer">
              加入购物车
            </button>
            <button
              onClick={handleBuy}
              className="flex-1 bg-red-500 text-white py-3 rounded-xl font-medium hover:bg-red-600 transition-colors cursor-pointer"
            >
              立即购买
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
