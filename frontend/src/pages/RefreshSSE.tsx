import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'

export default function RefreshSSE() {
  const [time, setTime] = useState('--:--:--')
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting')
  const esRef = useRef<EventSource | null>(null)

  useEffect(() => {
    let reconnectTimer: ReturnType<typeof setTimeout>

    function connect() {
      setStatus('connecting')
      const es = new EventSource('/api/sse/time')
      esRef.current = es

      es.onopen = () => {
        setStatus('connected')
      }

      es.addEventListener('time', (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.time) setTime(data.time)
        } catch {
          setTime(event.data)
        }
      })

      es.onerror = () => {
        setStatus('disconnected')
        es.close()
        reconnectTimer = setTimeout(connect, 3000)
      }
    }

    connect()

    return () => {
      clearTimeout(reconnectTimer)
      esRef.current?.close()
    }
  }, [])

  const statusConfig = {
    connecting: { text: '连接中...', bg: 'bg-yellow-100', text_color: 'text-yellow-700' },
    connected: { text: '已连接', bg: 'bg-green-100', text_color: 'text-green-700' },
    disconnected: { text: '已断开，重连中...', bg: 'bg-red-100', text_color: 'text-red-700' },
  }

  const sc = statusConfig[status]

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link
        to="/refresh"
        className="text-sm text-primary hover:text-primary-dark transition-colors mb-6 inline-block"
      >
        &larr; 返回列表
      </Link>

      <h1 className="text-2xl font-bold text-gray-800 mb-3">
        服务器主动推送 SSE
      </h1>
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
        <p className="text-sm text-purple-700 leading-relaxed">
          浏览器通过 <code className="bg-purple-100 px-1 rounded">EventSource</code> API 与服务器建立单向 HTTP 长连接，
          服务器每隔 10 秒通过 SSE (Server-Sent Events) 协议推送当前时间到客户端。
          SSE 基于标准 HTTP，天然支持自动重连和事件 ID，比 WebSocket 更轻量，适合服务器向客户端单向推送数据的场景。
        </p>
      </div>

      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs mb-6 ${sc.bg} ${sc.text_color}`}>
        <span className={`w-2 h-2 rounded-full ${status === 'connected' ? 'bg-green-500 animate-pulse' : status === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'}`} />
        {sc.text}
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-12 text-center">
        <p className="text-sm text-gray-400 mb-3">当前时间（服务器每 10 秒通过 SSE 推送）</p>
        <p className="text-6xl font-mono font-bold text-gray-800 tracking-wider">{time}</p>
      </div>
    </div>
  )
}
