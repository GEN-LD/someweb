import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'

export default function RefreshWebSocket() {
  const [time, setTime] = useState('--:--:--')
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting')
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//${window.location.host}/api/ws/time`

    let reconnectTimer: ReturnType<typeof setTimeout>

    function connect() {
      setStatus('connecting')
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        setStatus('connected')
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.time) setTime(data.time)
        } catch {
          setTime(event.data)
        }
      }

      ws.onclose = () => {
        setStatus('disconnected')
        reconnectTimer = setTimeout(connect, 3000)
      }

      ws.onerror = () => {
        ws.close()
      }
    }

    connect()

    return () => {
      clearTimeout(reconnectTimer)
      wsRef.current?.close()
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
        服务器主动推送 WebSocket
      </h1>
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
        <p className="text-sm text-orange-700 leading-relaxed">
          浏览器与服务器建立 WebSocket 全双工长连接后，服务器每隔 10 秒主动推送当前时间到客户端。
          WebSocket 是真正的双向通信协议，延迟低、开销小，适合需要高频实时交互的场景。
          页面通过 <code className="bg-orange-100 px-1 rounded">onmessage</code> 事件接收时间更新。
        </p>
      </div>

      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs mb-6 ${sc.bg} ${sc.text_color}`}>
        <span className={`w-2 h-2 rounded-full ${status === 'connected' ? 'bg-green-500 animate-pulse' : status === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'}`} />
        {sc.text}
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-12 text-center">
        <p className="text-sm text-gray-400 mb-3">当前时间（服务器每 10 秒通过 WebSocket 推送）</p>
        <p className="text-6xl font-mono font-bold text-gray-800 tracking-wider">{time}</p>
      </div>
    </div>
  )
}
