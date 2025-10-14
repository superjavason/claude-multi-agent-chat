# 🚀 快速使用指南 - Claude Multi-Agent Chat

## 第一步：设置 API Key

```bash
cp env.example .env.local
```

编辑 `.env.local` 文件，添加您的 Claude API Key：
```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx
```

## 第二步：安装并启动

```bash
# 安装依赖
pnpm install

# 启动所有服务
pnpm dev:all

# 或使用启动脚本
./start.sh
```

## 第三步：访问应用

打开浏览器：http://localhost:3000

## 第四步：测试系统

在新终端窗口运行测试：
```bash
pnpm test
```

## 💡 测试示例

在聊天窗口输入以下任意命令：

### 代码任务
- "写一个快速排序算法"
- "创建一个 React Todo List 组件"
- "调试这段代码：[粘贴代码]"

### 研究任务
- "研究最新的 AI 技术发展"
- "分析加密货币市场趋势"

### 分析任务
- "分析这组数据：[1, 2, 3, 4, 5]"
- "创建数据可视化图表"

### 文件操作
- "创建一个配置文件"
- "读取并处理文本文件"

### 系统任务
- "检查系统状态"
- "执行性能监控"

### 综合任务
- "创建一个网页爬虫，分析数据，生成报告"
- "开发一个完整的用户认证系统"

## 🎯 界面功能

- **左侧**：聊天对话窗口
- **右侧**：Agent 活动实时展示
  - **Activities**：所有 Agent 活动日志
  - **Thinking**：Agent 思考过程
  - **Tool Calls**：工具调用详情
  - **Metrics**：性能统计数据

## ⚡ 快捷键

- `Enter`: 发送消息
- `Shift + Enter`: 换行

## 📊 系统架构

### 已实现的 Agents
- **OrchestratorAgent**: 任务协调和分配
- **CodeAgent**: 代码生成和执行
- **ResearchAgent**: 信息搜索和研究
- **AnalysisAgent**: 数据分析和可视化
- **FileAgent**: 文件操作管理
- **SystemAgent**: 系统操作和监控

### 支持的工具
- ✅ Web Search - 网络搜索
- ✅ Code Execution - 代码执行
- ✅ Memory - 跨会话记忆
- ✅ File Operations - 文件操作
- ✅ Text Editor - 文本编辑
- ✅ Bash Commands - 命令执行
- ✅ Data Analysis - 数据分析
- ✅ System Monitor - 系统监控

## 🐛 故障排除

### 问题：WebSocket 连接失败
```bash
# 检查端口是否被占用
lsof -i :3001
# 如需更改端口，编辑 .env.local
```

### 问题：API Key 无效
```bash
# 确认 API Key 设置正确
cat .env.local | grep ANTHROPIC_API_KEY
```

### 问题：服务未启动
```bash
# 使用启动脚本自动检查
./start.sh
```

## 📞 需要帮助？

- 查看 `README.md` 了解详细文档
- 查看 `test.js` 了解测试示例
- 查看 `lib/agents/` 了解 Agent 实现

---
**提示**: 首次运行可能需要等待依赖安装完成。系统会自动使用 Mock 数据演示工具调用效果。

