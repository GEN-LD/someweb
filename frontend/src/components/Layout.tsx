import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/AuthContext'

export function Layout() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-primary">
            ShopApp
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/news" className="text-gray-600 hover:text-primary transition-colors">
              资讯
            </Link>
            <Link to="/products" className="text-gray-600 hover:text-primary transition-colors">
              商品列表
            </Link>
            <Link to="/refresh" className="text-primary font-medium hover:text-primary-dark transition-colors">
              定时刷新
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/my" className="text-gray-600 hover:text-primary transition-colors">
                  我的
                </Link>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500">{user?.username}</span>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    退出
                  </button>
                </div>
              </>
            ) : (
              <Link
                to="/login"
                className="bg-primary text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-dark transition-colors"
              >
                登录
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-sm text-gray-400">
        &copy; {new Date().getFullYear()} ShopApp. All rights reserved.
      </footer>
    </div>
  )
}
