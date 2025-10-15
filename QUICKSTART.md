# 🚀 Claude Multi-Agent Chat - 快速开始指南

## 📋 系统要求

- Node.js 18 或更高版本
- pnpm 包管理器
- Claude API Key（从 [Anthropic Console](https://console.anthropic.com/) 获取）

## 🛠️ 安装步骤

### 1. 进入项目目录
```bash
cd claude-multi-agent-chat
```

### 2. 安装依赖
```bash
pnpm install
```

### 3. 配置 API Key
```bash
cp env.example .env.local
```

编辑 `.env.local` 文件，添加您的 Anthropic API Key：
```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx
```

### 4. 配置代理（可选）

如果您的网络环境无法直接访问 Claude API，需要配置代理：

编辑 `.env.local` 文件，添加代理配置：
```
HTTPS_PROXY=http://your-proxy-server:port
HTTP_PROXY=http://your-proxy-server:port
```

详细的代理配置说明请参考 [PROXY_SETUP.md](./PROXY_SETUP.md)

### 5. 验证配置（推荐）

在启动应用前，可以运行验证脚本检查配置：

```bash
pnpm verify-proxy
```

## 🚀 启动应用

### 方法 1：使用启动脚本（推荐）
```bash
./start.sh
```

### 方法 2：手动启动
```bash
# 同时启动所有服务
pnpm dev:all

# 或者分别启动
# 终端 1
pnpm dev

# 终端 2
pnpm dev:socket
```

## 🌐 访问应用

打开浏览器访问：http://localhost:3000

## 💡 测试示例

### 代码相关任务
- "写一个快速排序算法并测试它"
- "帮我调试这段代码：[粘贴代码]"
- "分析这段代码的性能并优化"
- "创建一个 React 组件实现 Todo List"

### 研究任务
- "研究最新的 AI 发展趋势"
- "比较 Next.js 和 Remix 框架"
- "分析当前的加密货币市场"

### 综合任务
- "创建一个天气预报应用的完整代码"
- "设计一个用户认证系统的架构"
- "实现一个简单的聊天机器人"

## 🎯 功能特点

### 多 Agent 协作
- **OrchestratorAgent**：任务分解和协调
- **CodeAgent**：代码生成和执行
- **ResearchAgent**：信息搜索和研究

### 实时可视化
- 左侧：聊天对话窗口
- 右侧：Agent 活动面板
  - **Activities**：实时活动日志
  - **Thinking**：思考过程展示
  - **Tool Calls**：工具调用详情
  - **Metrics**：性能统计

### 支持的工具
- ✅ Web Search - 网络搜索
- ✅ Code Execution - 代码执行
- ✅ Memory - 跨会话记忆
- ✅ File Operations - 文件操作
- ✅ Text Editor - 文本编辑
- ✅ Bash Commands - 命令执行
- 🚧 Computer Use - 计算机控制（开发中）
- 🚧 MCP Connector - MCP 连接（开发中）

## 🔧 常见问题

### Q: WebSocket 连接失败？
A: 确保端口 3001 未被占用，或修改 `.env.local` 中的 `NEXT_PUBLIC_WEBSOCKET_URL`

### Q: API Key 无效？
A: 检查 `.env.local` 中的 `ANTHROPIC_API_KEY` 是否正确设置

### Q: 如何添加新的 Agent？
A: 参考 `lib/agents/CodeAgent.ts` 创建新的 Agent 类，并在 `app/api/chat/route.ts` 中注册

### Q: 如何自定义工具？
A: 在 `lib/tools/index.ts` 中添加新的工具定义

## 📊 性能监控

在右侧面板的 **Metrics** 标签页可以查看：
- Agent 活动统计
- 工具调用成功率
- 平均响应时间
- 消息统计

## 🎨 界面定制

修改 `tailwind.config.js` 和 `app/globals.css` 可以自定义界面样式

## 🐛 调试模式

在浏览器控制台查看详细日志：
```javascript
localStorage.setItem('debug', 'true');
```

## 📝 反馈与支持

遇到问题或有建议？请创建 GitHub Issue 或联系开发团队。

---

**提示**：首次运行时可能需要等待依赖安装完成。如果遇到问题，请尝试删除 `node_modules` 目录并重新安装。
