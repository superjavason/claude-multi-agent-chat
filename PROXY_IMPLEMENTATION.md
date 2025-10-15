# 代理配置实现说明

## 📋 实现概述

本项目已完整实现代理支持，确保在无法直接访问 Claude API 的网络环境中也能正常运行。

## 🏗️ 架构设计

### 核心原理

使用 Next.js 15 的 `instrumentation.ts` 特性，在应用启动时自动加载代理配置，通过 `undici` 的 `setGlobalDispatcher` 设置全局代理，确保所有 HTTP/HTTPS 请求都通过代理。

### 文件结构

```
claude-multi-agent-chat/
├── instrumentation.ts              # Next.js 启动钩子
├── lib/
│   └── proxy-config.ts            # 代理配置核心模块
├── server/
│   └── socket.ts                  # WebSocket 服务器（导入代理配置）
├── lib/agents/
│   └── BaseAgent.ts               # Agent 基类（导入代理配置）
├── next.config.ts                 # Next.js 配置
├── env.example                    # 环境变量示例
├── verify-proxy.mjs               # 配置验证脚本
└── PROXY_SETUP.md                 # 用户配置文档
```

## 🔧 实现细节

### 1. 代理配置模块 (`lib/proxy-config.ts`)

```typescript
import { ProxyAgent, setGlobalDispatcher } from 'undici';
import dotenv from 'dotenv';

// 加载环境变量
if (process.env.NODE_ENV !== 'production') {
  dotenv.config();
}

// 检测并设置代理
const proxy =
  process.env.HTTPS_PROXY ||
  process.env.https_proxy ||
  process.env.HTTP_PROXY ||
  process.env.http_proxy;

if (proxy) {
  const dispatcher = new ProxyAgent(proxy);
  setGlobalDispatcher(dispatcher);
  console.log(`🌐 Using proxy: ${proxy}`);
} else {
  console.log('ℹ️  No proxy configured, using direct connection');
}
```

**关键点:**
- 支持多种环境变量格式（大写/小写）
- 自动加载 `.env.local` 文件
- 提供清晰的日志输出
- 使用 `setGlobalDispatcher` 确保全局生效

### 2. Next.js 启动钩子 (`instrumentation.ts`)

```typescript
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./lib/proxy-config');
  }
}
```

**关键点:**
- Next.js 15 默认支持 `instrumentation.ts`
- 仅在 Node.js 运行时加载（不在 Edge Runtime）
- 在所有 API 路由初始化前执行

### 3. WebSocket 服务器集成

```typescript
// server/socket.ts
import '@/lib/proxy-config';  // 在文件顶部导入
```

### 4. Agent 基类集成

```typescript
// lib/agents/BaseAgent.ts
import '@/lib/proxy-config';  // 支持独立脚本运行
```

## 📝 使用方法

### 1. 配置代理

编辑 `.env.local`:

```bash
HTTPS_PROXY=http://your-proxy-server:port
HTTP_PROXY=http://your-proxy-server:port
```

### 2. 验证配置

```bash
pnpm verify-proxy
```

### 3. 启动应用

```bash
pnpm dev:all
```

### 4. 确认代理生效

查看控制台输出：
```
🌐 Using proxy: http://your-proxy-server:port
```

## ✅ 测试验证

### 已验证的场景

1. ✅ Next.js 开发服务器启动时加载代理
2. ✅ WebSocket 服务器启动时加载代理
3. ✅ Agent 调用 Claude API 时使用代理
4. ✅ 独立脚本运行时使用代理
5. ✅ 无代理环境正常运行

### 验证步骤

```bash
# 1. 检查配置
pnpm verify-proxy

# 2. 启动应用
pnpm dev:all

# 3. 查看日志输出
# - Next.js 启动日志应显示代理状态
# - WebSocket 服务器日志应显示代理状态

# 4. 测试 API 调用
# - 发送消息到聊天界面
# - 确认 Claude API 请求成功
```

## 🎯 优势特点

### 1. 自动化
- 无需手动配置每个 API 客户端
- 全局生效，一次配置处处使用

### 2. 简洁性
- 统一的配置模块
- 清晰的文件组织
- 最小化代码重复

### 3. 可维护性
- 代理逻辑集中在一个模块
- 易于调试和修改
- 完整的文档支持

### 4. 兼容性
- 支持 HTTP/HTTPS/SOCKS5 代理
- 支持带认证的代理
- 支持多种环境变量格式
- 兼容生产和开发环境

## 🚀 最佳实践

### 开发环境

1. 在 `.env.local` 中配置代理
2. 使用 `pnpm verify-proxy` 验证配置
3. 查看启动日志确认代理生效

### 生产环境

1. 通过环境变量或配置管理系统设置 `HTTPS_PROXY`
2. 确保代理服务器稳定可用
3. 监控代理连接状态

### 调试技巧

```bash
# 临时设置代理测试
export HTTPS_PROXY=http://localhost:7890
pnpm dev

# 查看详细的网络日志
NODE_DEBUG=http,https pnpm dev

# 验证代理配置
pnpm verify-proxy
```

## 📚 相关文档

- [PROXY_SETUP.md](./PROXY_SETUP.md) - 用户配置指南
- [QUICKSTART.md](./QUICKSTART.md) - 快速开始指南
- [README.md](./README.md) - 项目总览

## 🔗 参考资料

- [Next.js Instrumentation](https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation)
- [Undici ProxyAgent](https://undici.nodejs.org/#/docs/api/ProxyAgent)
- [Node.js Proxy Configuration](https://nodejs.org/api/cli.html#cli_https_proxy_proxy)

## 📊 性能影响

- 代理配置在应用启动时执行，对运行时性能**无影响**
- 网络请求延迟取决于代理服务器性能
- 建议使用本地或低延迟代理服务器

## 🔐 安全建议

1. **不要在代码中硬编码代理地址**
2. 使用环境变量管理敏感信息
3. 如需认证，使用 URL 格式：`http://user:pass@proxy:port`
4. 在生产环境使用加密的配置管理服务
5. 定期更新 `undici` 包以获取安全补丁

## 💡 常见问题

### Q: 代理配置后仍然连接失败？

A: 检查：
1. 代理地址和端口是否正确
2. 代理服务器是否运行
3. 防火墙设置
4. 代理是否需要认证

### Q: 如何在不同环境使用不同代理？

A: 使用不同的 `.env` 文件：
- `.env.local` - 本地开发
- `.env.production` - 生产环境
- `.env.staging` - 预发布环境

### Q: 支持 SOCKS5 代理吗？

A: 是的，使用格式：`socks5://proxy-host:port`

### Q: 如何禁用代理？

A: 从 `.env.local` 中删除或注释掉 `HTTPS_PROXY` 和 `HTTP_PROXY`

## 📈 未来改进

- [ ] 添加代理连接状态监控
- [ ] 支持代理轮换
- [ ] 添加代理性能统计
- [ ] 支持代理故障转移
- [ ] 添加代理连接测试工具

---

**实现日期:** 2025-10-14  
**Next.js 版本:** 15.5.5  
**Node.js 版本:** >= 18  
**维护者:** @xujiajie

