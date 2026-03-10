# 🎨 你画我猜 - 在线多人绘画猜词游戏

一个功能完整的实时多人在线"你画我猜"游戏，使用 React、Node.js 和 Socket.io 构建。

## ✨ 功能特性

### 🖌️ 绘画界面
- **画笔工具** - 支持多种画笔大小和颜色
- **颜色选择器** - 15种预设颜色可选
- **橡皮擦** - 快速擦除错误
- **清除画布** - 一键清空画布
- **流畅绘画** - 支持鼠标和触摸屏操作

### 🎯 猜词系统
- **随机词汇** - 100+精选中文词汇
- **计时器** - 60秒倒计时
- **实时提示** - 显示当前绘画者和剩余时间

### 👥 多人在线互动
- **房间创建** - 创建专属游戏房间
- **房间加入** - 通过房间号加入游戏
- **实时通信** - 基于Socket.io的实时双向通信
- **玩家管理** - 支持最多8名玩家同时游戏

### 🏆 计分系统
- **基础分** - 猜对获得100分
- **时间奖励** - 根据猜测速度获得额外奖励（最高600分）
- **排行榜** - 实时显示玩家排名

### 🎮 游戏流程
- **自动轮换** - 绘画者自动轮换
- **回合制** - 每回合结束后自动开始新回合
- **游戏状态** - 实时同步游戏状态
- **结果展示** - 显示正确答案和玩家得分

## 📁 项目结构

```
draw-and-guess-game/
├── client/                 # 前端 React 应用
│   ├── public/
│   │   └── index.html     # HTML 模板
│   ├── src/
│   │   ├── components/    # React 组件
│   │   │   ├── Canvas.js      # 画布组件
│   │   │   ├── Chat.js        # 聊天组件
│   │   │   ├── PlayerList.js  # 玩家列表组件
│   │   │   └── GameInfo.js    # 游戏信息组件
│   │   ├── App.js         # 主应用组件
│   │   ├── App.css        # 应用样式
│   │   ├── index.js       # 入口文件
│   │   └── index.css      # 全局样式
│   ├── package.json       # 前端依赖
│   └── build/             # 构建输出目录
├── server/                # 后端 Node.js 服务器
│   └── index.js          # 服务器入口文件
├── package.json          # 项目配置
├── .gitignore           # Git 忽略文件
└── README.md            # 项目文档
```

## 🚀 快速开始

### 环境要求

- **Node.js** >= 14.0.0
- **npm** >= 6.0.0
- **现代浏览器** (Chrome, Firefox, Safari, Edge)

### 安装步骤

1. **克隆项目**
```bash
git clone https://github.com/wispy007/MyFirstProject.git
cd MyFirstProject/draw-and-guess-game
```

2. **安装依赖**
```bash
# 安装所有依赖（前端和后端）
npm run install-all

# 或者分别安装
npm install
cd client
npm install
cd ..
```

3. **启动开发服务器**
```bash
# 同时启动前端和后端
npm run dev

# 或者分别启动
npm run server  # 后端服务器 (端口 3001)
npm run client  # 前端开发服务器 (端口 3000)
```

4. **访问应用**
打开浏览器访问: [http://localhost:3000](http://localhost:3000)

### 生产环境部署

1. **构建前端**
```bash
npm run build
```

2. **启动生产服务器**
```bash
npm start
```

服务器将在端口 3001 上运行，同时提供前端静态文件服务。

## 🎮 使用说明

### 创建房间
1. 输入用户名
2. 点击"创建房间"按钮
3. 系统会自动生成房间号
4. 分享房间号给其他玩家

### 加入房间
1. 输入用户名
2. 输入房间号
3. 点击"加入房间"按钮

### 开始游戏
1. 等待至少2名玩家加入房间
2. 点击"开始游戏"按钮
3. 游戏将自动开始

### 游戏规则
- **绘画者** - 根据随机生成的词语进行绘画，不能使用文字或符号
- **猜测者** - 通过绘画猜测词语，在聊天框输入猜测
- **计分** - 猜对获得100分 + 时间奖励（剩余秒数 × 10）
- **轮换** - 每回合结束后，绘画者自动轮换

## 🔧 技术栈

### 前端
- **React 18** - UI 框架
- **Socket.io Client** - 实时通信客户端
- **HTML5 Canvas** - 绘图功能
- **CSS3** - 样式和动画

### 后端
- **Node.js** - 运行时环境
- **Express** - Web 框架
- **Socket.io** - 实时通信服务器
- **HTTP Server** - 静态文件服务

### 通信协议
- **WebSocket** - 实时双向通信
- **HTTP** - 静态资源加载
- **Socket.io** - 事件驱动的实时通信

## 📡 API 事件

### 客户端 → 服务器

| 事件名 | 参数 | 描述 |
|--------|------|------|
| `createRoom` | `{ username, roomName }` | 创建新房间 |
| `joinRoom` | `{ username, roomId }` | 加入房间 |
| `startGame` | `{ roomId }` | 开始游戏 |
| `draw` | `{ roomId, data }` | 发送绘画数据 |
| `clearCanvas` | `{ roomId }` | 清除画布 |
| `guess` | `{ roomId, guess }` | 提交猜测 |

### 服务器 → 客户端

| 事件名 | 参数 | 描述 |
|--------|------|------|
| `roomCreated` | `{ roomId, players }` | 房间创建成功 |
| `playerJoined` | `{ players, newPlayer }` | 玩家加入房间 |
| `playerLeft` | `{ players, leftPlayer }` | 玩家离开房间 |
| `gameState` | `{ currentDrawer, timeLeft, canvasData }` | 游戏状态更新 |
| `newRound` | `{ currentDrawer, drawerUsername, word, timeLeft }` | 新回合开始 |
| `timerUpdate` | `timeLeft` | 计时器更新 |
| `correctGuess` | `{ playerId, username, score, word }` | 猜测正确 |
| `wrongGuess` | `{ playerId, username, guess }` | 猜测错误 |
| `roundEnded` | `{ word, players }` | 回合结束 |
| `gameEnded` | `{ reason }` | 游戏结束 |
| `draw` | `data` | 接收绘画数据 |
| `clearCanvas` | - | 清除画布 |
| `error` | `{ message }` | 错误消息 |

## 🎨 自定义配置

### 修改端口
在 `server/index.js` 中修改：
```javascript
const PORT = process.env.PORT || 3001;
```

### 修改词汇库
在 `server/index.js` 中修改 `words` 数组：
```javascript
const words = [
  '你的词汇1',
  '你的词汇2',
  // 添加更多词汇...
];
```

### 修改游戏时间
在 `server/index.js` 中修改：
```javascript
roundTime: 60,  // 回合时间（秒）
```

### 修改最大玩家数
在 `server/index.js` 中修改：
```javascript
if (rooms[roomId].players.length >= 8) {  // 最大玩家数
```

## 🐛 故障排除

### 前端无法连接服务器
- 检查后端服务器是否运行
- 检查端口是否被占用
- 检查防火墙设置

### 绘画不流畅
- 确保使用现代浏览器
- 检查网络连接
- 尝试减少画笔大小

### 玩家无法加入房间
- 检查房间号是否正确
- 确保房间未满（最多8人）
- 检查网络连接

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 详见 LICENSE 文件

## 👨‍💻 作者

- **GitHub**: [wispy007](https://github.com/wispy007)

## 🙏 致谢

感谢所有使用和支持本项目的用户！

---

**享受游戏！** 🎉
