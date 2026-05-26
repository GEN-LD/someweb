import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './store/AuthContext'
import { Layout } from './components/Layout'
import { PrivateRoute } from './components/PrivateRoute'
import Login from './pages/Login'
import Home from './pages/Home'
import News from './pages/News'
import ProductList from './pages/ProductList'
import ProductDetail from './pages/ProductDetail'
import MyInfo from './pages/MyInfo'
import Payment from './pages/Payment'
import RefreshHub from './pages/RefreshHub'
import RefreshMeta from './pages/RefreshMeta'
import RefreshJS from './pages/RefreshJS'
import RefreshWebSocket from './pages/RefreshWebSocket'
import RefreshSSE from './pages/RefreshSSE'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/news" element={<News />} />
            <Route path="/news/car.html" element={<News />} />
            <Route path="/login" element={<Login />} />
            <Route path="/products" element={<ProductList />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route element={<PrivateRoute />}>
              <Route path="/my" element={<MyInfo />} />
              <Route path="/payment" element={<Payment />} />
            </Route>
            <Route path="/refresh" element={<RefreshHub />} />
            <Route path="/refresh/meta" element={<RefreshMeta />} />
            <Route path="/refresh/js" element={<RefreshJS />} />
            <Route path="/refresh/websocket" element={<RefreshWebSocket />} />
            <Route path="/refresh/sse" element={<RefreshSSE />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
