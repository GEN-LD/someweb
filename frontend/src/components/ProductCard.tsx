import { Link } from 'react-router-dom'
import type { Product } from '../api/products'

interface Props {
  product: Product
}

export function ProductCard({ product }: Props) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="aspect-square bg-gray-100 flex items-center justify-center">
        {product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-gray-400 text-4xl">No Image</span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium text-gray-800 truncate">{product.name}</h3>
        <p className="text-sm text-gray-400 mt-1 truncate">{product.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-red-500">
              ¥{product.price.toFixed(2)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-gray-400 line-through">
                ¥{product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400">已售 {product.sales}</span>
        </div>
      </div>
    </Link>
  )
}
