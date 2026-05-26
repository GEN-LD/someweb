# ShopApp

基于 React + TypeScript + Vite 的前端电商项目，Nginx 443 端口 TLS 证书卸载。

## 技术栈

| 类别 | 选型 |
|------|------|
| 框架 | React 19 + TypeScript 6 |
| 构建 | Vite 8 |
| 路由 | React Router v7 |
| HTTP | axios (拦截器注入 JWT) |
| 状态 | React Context (Auth) |
| 样式 | Tailwind CSS v4 |
| 反向代理 | Nginx (443 HTTPS → 3000 前端 / 8080 后端) |

## 目录结构

```
someweb/
├── nginx/
│   ├── nginx.conf              # Nginx 主配置 (443 证书卸载 + 反向代理)
│   └── certs/                  # SSL 证书目录 (gitignore)
│       ├── server.crt
│       └── server.key
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts          # Vite 配置 + API 代理
│   └── src/
│       ├── main.tsx            # 入口
│       ├── App.tsx             # 路由定义
│       ├── index.css           # Tailwind 入口
│       ├── api/                # API 层
│       │   ├── client.ts       # axios 实例 + 拦截器
│       │   ├── auth.ts         # 登录 / 登出
│       │   ├── products.ts     # 商品列表 / 详情
│       │   ├── user.ts         # 用户信息 / 订单
│       │   └── payment.ts      # 支付提交 / 状态
│       ├── store/
│       │   └── AuthContext.tsx  # 认证上下文
│       ├── components/
│       │   ├── Layout.tsx       # 全局布局 (Header + Nav + Footer)
│       │   ├── PrivateRoute.tsx # 路由守卫
│       │   └── ProductCard.tsx  # 商品卡片
│       └── pages/
│           ├── Login.tsx        # 登录页
│           ├── Home.tsx         # 首页
│           ├── ProductList.tsx  # 商品列表
│           ├── ProductDetail.tsx # 商品详情
│           ├── MyInfo.tsx       # 个人信息 + 订单
│           └── Payment.tsx      # 支付页
└── scripts/
    └── gen-ssl.sh               # 生成自签 SSL 证书
```

## 路由

| 路径 | 页面 | 权限 |
|------|------|------|
| `/` | 首页 | 公开 |
| `/login` | 登录 | 公开 |
| `/products` | 商品列表 (搜索 / 筛选 / 分页) | 公开 |
| `/products/:id` | 商品详情 | 公开 |
| `/my` | 个人信息 + 订单 | 需登录 |
| `/payment` | 支付页 | 需登录 |

## 启动

```bash
# 1. 生成自签 SSL 证书
./scripts/gen-ssl.sh

# 2. 安装依赖
cd frontend && npm install

# 3. 启动开发服务器 (默认 3000 端口)
npm run dev

# 4. 生产构建
npm run build

# 5. 配置 Nginx 并启动
#    将 nginx/nginx.conf 链接到 /etc/nginx/ 或通过 -c 指定
#    nginx -c /path/to/someweb/nginx/nginx.conf
```

## 配置要点

### 前端 API 地址

通过环境变量 `VITE_API_BASE_URL` 配置后端地址：

```bash
# .env.local 或启动时指定
VITE_API_BASE_URL=https://api.example.com
```

开发模式下默认通过 Vite 代理转发 `/api` → `http://localhost:8080`，在 `vite.config.ts` 中可修改：

```ts
proxy: {
  '/api': {
    target: process.env.VITE_API_TARGET || 'http://localhost:8080',
  },
}
```

### Nginx SSL 证书

```
ssl_certificate     /etc/nginx/certs/server.crt;
ssl_certificate_key /etc/nginx/certs/server.key;
```

替换为 CA 签发的真实证书，或使用 `scripts/gen-ssl.sh` 生成自签证书。

### Nginx 代理策略

| 路径 | 目标 | 说明 |
|------|------|------|
| `/api/` | `http://127.0.0.1:8080` | 后端 API 服务 |
| `/` (其他) | `http://127.0.0.1:3000` | 前端 Vite 开发服务器 |

生产部署时可将前端代理改为静态文件：

```nginx
location / {
    root /usr/share/nginx/html;
    try_files $uri $uri/ /index.html;
}
```

### 认证流程

1. 用户 `/login` 提交用户名密码
2. 后端返回 `{ token, user }`
3. axios 拦截器自动在请求头注入 `Authorization: Bearer <token>`
4. 401 响应自动清除 token 并跳转登录页
5. 路由守卫 `PrivateRoute` 拦截未认证用户访问 `/my`、`/payment`
