# 代理配置说明 (Proxy Setup Guide)

## 概述

在无法直接访问 Claude API 的网络环境中，可以通过配置代理服务器来访问 API。本项目已经内置了代理支持。

## 配置方法

### 1. 编辑环境变量文件

编辑 `.env.local` 文件（如果不存在，可从 `env.example` 复制），添加以下配置：

```bash
# 代理配置（根据你的代理服务器地址修改）
HTTPS_PROXY=http://your-proxy-server:port
HTTP_PROXY=http://your-proxy-server:port

# 或者使用 SOCKS 代理
# HTTPS_PROXY=socks5://your-proxy-server:port
# HTTP_PROXY=socks5://your-proxy-server:port
```

### 2. 代理格式说明

支持以下代理格式：

- HTTP 代理: `http://proxy-host:port`
- HTTPS 代理: `https://proxy-host:port`
- SOCKS5 代理: `socks5://proxy-host:port`
- 带认证的代理: `http://username:password@proxy-host:port`

### 3. 示例配置

```bash
# 示例 1: HTTP 代理
HTTPS_PROXY=http://127.0.0.1:7890
HTTP_PROXY=http://127.0.0.1:7890

# 示例 2: SOCKS5 代理
HTTPS_PROXY=socks5://127.0.0.1:1080
HTTP_PROXY=socks5://127.0.0.1:1080

# 示例 3: 带认证的代理
HTTPS_PROXY=http://user:pass@proxy.example.com:8080
HTTP_PROXY=http://user:pass@proxy.example.com:8080
```

## 验证配置

### 方法 1: 使用验证脚本（推荐）

在启动应用前，运行验证脚本：

```bash
pnpm verify-proxy
```

这个脚本会检查：
- 必要的配置文件是否存在
- 代理环境变量是否配置
- 给出配置建议

### 方法 2: 查看启动日志

启动应用后，如果代理配置成功，控制台会显示：

```
🌐 Using proxy: http://your-proxy-server:port
```

如果没有配置代理，会显示：

```
ℹ️  No proxy configured, using direct connection
```

## 技术细节

### 架构设计

代理配置采用统一的配置模块，在应用启动时自动加载：

1. **`lib/proxy-config.ts`** - 核心代理配置模块
   - 负责加载环境变量
   - 检测并设置全局代理
   - 输出代理状态日志

2. **`instrumentation.ts`** - Next.js 启动钩子
   - Next.js 服务器启动时自动执行
   - 导入并初始化代理配置
   - 确保所有 API 路由都使用代理

3. **`server/socket.ts`** - WebSocket 服务器
   - 在文件顶部导入代理配置
   - 确保 WebSocket 服务器也使用代理

4. **`lib/agents/BaseAgent.ts`** - Agent 基类
   - 导入代理配置以支持独立脚本运行

### 技术实现

- 使用 `undici` 库的 `ProxyAgent` 来实现代理功能
- 代理配置通过 `setGlobalDispatcher` 全局生效
- Next.js 15 的 `instrumentationHook` 确保代理在应用启动时初始化

## 常见问题

### Q: 代理不工作怎么办？

A: 请检查：
1. 代理服务器地址和端口是否正确
2. 代理服务器是否正常运行
3. 是否需要认证（如需要，请在 URL 中包含用户名和密码）
4. 控制台是否显示 "Using proxy" 消息

### Q: 支持哪些环境变量？

A: 按优先级排序：
1. `HTTPS_PROXY`
2. `https_proxy`
3. `HTTP_PROXY`
4. `http_proxy`

建议使用大写的 `HTTPS_PROXY` 和 `HTTP_PROXY`。

### Q: 生产环境需要代理吗？

A: 取决于你的部署环境。如果生产环境可以直接访问 Claude API，则不需要配置代理。

## 相关文件

- `lib/proxy-config.ts` - 核心代理配置模块
- `instrumentation.ts` - Next.js 启动钩子
- `next.config.ts` - Next.js 配置（启用 instrumentationHook）
- `server/socket.ts` - WebSocket 服务器
- `lib/agents/BaseAgent.ts` - Agent 基类
- `env.example` - 环境变量示例文件
- `package.json` - 依赖配置（包含 `undici` 包）

