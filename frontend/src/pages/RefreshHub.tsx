import { Link } from 'react-router-dom'

const methods = [
  {
    path: '/refresh/meta',
    title: 'HTML Meta 标签',
    desc: '通过 HTML <meta http-equiv="refresh"> 标签实现浏览器整页自动刷新',
    color: 'border-l-indigo-500',
  },
  {
    path: '/refresh/js',
    title: 'JavaScript 定时刷新',
    desc: '通过 JavaScript setInterval 定时器局部更新页面时钟，无需整页重载',
    color: 'border-l-emerald-500',
  },
  {
    path: '/refresh/websocket',
    title: '服务器主动推送 WebSocket',
    desc: '浏览器与服务器建立 WebSocket 全双工长连接，服务器主动推送时间',
    color: 'border-l-orange-500',
  },
  {
    path: '/refresh/sse',
    title: '服务器主动推送 SSE',
    desc: '浏览器通过 EventSource API 建立单向长连接，服务器通过 SSE 协议推送时间',
    color: 'border-l-purple-500',
  },
]

export default function RefreshHub() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-800 text-center mb-2">
        定时刷新能力演示
      </h1>
      <p className="text-gray-500 text-center mb-10">
        选择一种方式，体验不同的浏览器页面定时刷新技术
      </p>
      <div className="space-y-4">
        {methods.map((m) => (
          <Link
            key={m.path}
            to={m.path}
            className={`block bg-white rounded-xl shadow-sm border border-gray-100 border-l-4 ${m.color} p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`}
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-1">{m.title}</h2>
            <p className="text-sm text-gray-500">{m.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
