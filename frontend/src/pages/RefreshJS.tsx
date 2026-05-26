import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function getTime() {
  const now = new Date()
  return now.toLocaleTimeString('zh-CN', { hour12: false })
}

export default function RefreshJS() {
  const [time, setTime] = useState(getTime())

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(getTime())
    }, 10000)

    return () => clearInterval(timer)
  }, [])

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link
        to="/refresh"
        className="text-sm text-primary hover:text-primary-dark transition-colors mb-6 inline-block"
      >
        &larr; 返回列表
      </Link>

      <h1 className="text-2xl font-bold text-gray-800 mb-3">
        JavaScript 定时刷新
      </h1>
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-8">
        <p className="text-sm text-emerald-700 leading-relaxed">
          通过 JavaScript <code className="bg-emerald-100 px-1 rounded">setInterval(fn, 10000)</code> 定时器，
          每隔 10 秒更新页面时钟显示。这种方式只更新 React 组件状态，浏览器不会整页重载，
          不会出现白屏闪烁，用户体验更好。但刷新逻辑完全由前端控制，服务器无法主动推送。
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-12 text-center">
        <p className="text-sm text-gray-400 mb-3">当前时间（每 10 秒自动更新）</p>
        <p className="text-6xl font-mono font-bold text-gray-800 tracking-wider">{time}</p>
      </div>
    </div>
  )
}
