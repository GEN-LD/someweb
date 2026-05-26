import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { getProducts } from '../api/products'
import type { Product } from '../api/products'

const categories = ['全部', '电子产品', '服装', '食品', '家居', '运动']

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')

  const pageSize = 12

  useEffect(() => {
    setPage(1)
  }, [keyword, category])

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      try {
        const res = await getProducts({
          page,
          pageSize,
          keyword: keyword || undefined,
          category: category || undefined,
        })
        setProducts(res.list)
        setTotal(res.total)
      } catch {
        setProducts([])
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [page, keyword, category, pageSize])

  const handleSearch = () => {
    const params: Record<string, string> = {}
    if (keyword) params.keyword = keyword
    if (category) params.category = category
    setSearchParams(params)
    setPage(1)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">商品列表</h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat === '全部' ? '' : cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                (cat === '全部' && !category) || category === cat
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex gap-2 ml-auto">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="搜索商品..."
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary w-48"
          />
          <button
            onClick={handleSearch}
            className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition-colors cursor-pointer"
          >
            搜索
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400">加载中...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">暂无商品</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-30 cursor-pointer"
            >
              上一页
            </button>
            <span className="text-sm text-gray-500">
              第 {page} 页 / 共 {Math.ceil(total / pageSize)} 页
            </span>
            <button
              disabled={page >= Math.ceil(total / pageSize)}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-30 cursor-pointer"
            >
              下一页
            </button>
          </div>
        </>
      )}
    </div>
  )
}
