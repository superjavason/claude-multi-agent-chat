# WebSocket 重连问题修复说明

## 问题描述
- WebSocket 客户端不断地连接和断开
- 浏览器控制台和服务器日志显示重复的 connect/disconnect

## 修复内容

### 1. 禁用 React StrictMode
**文件**: `next.config.ts`
```typescript
const nextConfig: NextConfig = {
  reactStrictMode: false, // 防止开发环境双重渲染
};
```

### 2. 实现 Socket 单例管理器
**文件**: `lib/websocket/socketManager.ts`
- 创建了单例模式的 SocketManager
- 确保全局只有一个 Socket 连接实例
- 避免多个组件创建重复连接

### 3. 更新 useWebSocket Hook
**文件**: `lib/hooks/useWebSocket.ts`
- 使用 SocketManager 单例
- 添加 mountedRef 防止重复初始化
- 改进事件监听器管理

### 4. 修复事件名称冲突
**文件**: `lib/types/index.ts`
- 将 `EventType.CONNECT` 改为 `EventType.CONNECTED`
- 避免与 Socket.IO 保留事件名冲突

### 5. 优化 ChatInterface 组件
**文件**: `components/chat/ChatInterface.tsx`
- 移除 useEffect 的依赖项
- 确保事件监听器只注册一次

## 使用说明

### 重启服务
```bash
# 1. 停止当前服务 (Ctrl+C)

# 2. 清理缓存（可选）
rm -rf .next

# 3. 重新启动
pnpm dev:all
```

### 验证修复
1. 打开浏览器开发工具（F12）
2. 查看 Console 标签
3. 应该只看到：
   - `Creating new socket connection...`
   - `Socket connected: [socket_id]`
   - `Hook: WebSocket connected`
   
4. 不应该看到重复的连接/断开日志

### 故障排除

如果问题仍然存在：

1. **清理浏览器缓存**
   - 打开开发工具
   - 右键点击刷新按钮
   - 选择"清空缓存并硬性重新加载"

2. **检查端口占用**
   ```bash
   lsof -i :3000
   lsof -i :3001
   # 如果有占用，杀死进程
   kill -9 <PID>
   ```

3. **完全重启**
   ```bash
   # 删除 node_modules 和缓存
   rm -rf node_modules .next
   pnpm install
   pnpm dev:all
   ```

## 技术说明

### 为什么会出现这个问题？

1. **React StrictMode**: 在开发环境下会故意双重渲染组件来检测副作用
2. **Hook 依赖**: useEffect 的依赖项变化导致重复执行
3. **多实例**: 没有单例管理导致多个 Socket 实例

### 解决方案原理

1. **单例模式**: 确保全局只有一个 Socket 连接
2. **生命周期管理**: 正确管理组件挂载/卸载时的连接
3. **事件监听器清理**: 避免内存泄漏和重复监听

## 性能优化建议

1. 生产环境可以重新启用 StrictMode：
   ```typescript
   const nextConfig: NextConfig = {
     reactStrictMode: process.env.NODE_ENV === 'production',
   };
   ```

2. 添加连接重试逻辑和断线重连
3. 实现心跳检测确保连接稳定性

---

**注意**: 这些修复主要针对开发环境的问题。在生产环境中，Next.js 不会进行双重渲染，问题可能不会出现。
