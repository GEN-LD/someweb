import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function getTime() {
  const now = new Date()
  return now.toLocaleTimeString('zh-CN', { hour12: false })
}

export default function RefreshMeta() {
  const [time, setTime] = useState(getTime())

  useEffect(() => {
    setTime(getTime())

    const meta = document.createElement('meta')
    meta.httpEquiv = 'refresh'
    meta.content = '10'
    document.head.appendChild(meta)

    return () => {
      const el = document.querySelector('meta[http-equiv="refresh"][content="10"]')
      if (el) el.remove()
    }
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
        HTML Meta 标签定时刷新
      </h1>
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-8">
        <p className="text-sm text-indigo-700 leading-relaxed">
          通过 HTML <code className="bg-indigo-100 px-1 rounded">{'<meta http-equiv="refresh" content="10">'}</code> 标签实现浏览器页面自动刷新。
          该标签告诉浏览器每隔 10 秒自动重新加载整个页面。每次页面重载时，React 组件重新挂载，
          时钟自然更新为当前时间。这是最原始的页面自动刷新方式，缺点是会整页重载，带来短暂白屏。
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-12 text-center">
        <p className="text-sm text-gray-400 mb-3">当前时间（每 10 秒整页刷新）</p>
        <p className="text-6xl font-mono font-bold text-gray-800 tracking-wider">{time}</p>
      </div>
    </div>
  )
}
