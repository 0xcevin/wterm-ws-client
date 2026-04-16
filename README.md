# wterm WebSocket Terminal Client

基于 [wterm](https://github.com/vercel-labs/wterm) 的 WebSocket 终端客户端。

## 功能

- 🔌 WebSocket 连接远程终端
- 🎨 内置主题（Monokai、Solarized Dark、Light）
- 📐 自动调整终端大小
- 💻 支持二进制和文本数据传输
- 🔔 连接状态实时显示

## 安装

```bash
cd wterm-ws-client
pnpm install
```

## 开发

```bash
pnpm dev
```

打开 http://localhost:3000

## 使用

1. 在输入框填入 WebSocket URL
2. 点击 "Connect" 连接
3. 开始输入命令

### WebSocket URL 格式

```
ws://localhost:8080/terminal
wss://your-server.com/ssh
```

## 后端示例

### 使用 ttyd（最简单）

[ttyd](https://github.com/tsl0922/ttyd) 是一个将本地 shell 暴露为 WebSocket 的工具：

```bash
# 安装
brew install ttyd    # macOS
apt install ttyd     # Ubuntu

# 运行（将本地 bash 暴露到 ws://localhost:7681/ws）
ttyd -p 7681 bash
```

然后客户端连接：`ws://localhost:7681/ws`

### 使用 webssh

[webssh](https://github.com/huashengdun/webssh) 提供浏览器 SSH 客户端：

```bash
pip install webssh
wssh --port=8888
```

连接：`ws://localhost:8888/ws/ssh`

### 自定义后端（Node.js）

```javascript
const WebSocket = require('ws');
const { spawn } = require('node-pty');

const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', (ws) => {
  // 启动本地 shell
  const shell = spawn(process.platform === 'win32' ? 'cmd.exe' : 'bash', [], {
    name: 'xterm-color',
    cols: 80,
    rows: 24,
  });

  // shell -> WebSocket
  shell.onData((data) => ws.send(data));
  
  // WebSocket -> shell
  ws.on('message', (data) => {
    if (data.toString().startsWith('{')) {
      // JSON 控制消息（如 resize）
      const msg = JSON.parse(data);
      if (msg.type === 'resize') {
        shell.resize(msg.cols, msg.rows);
      }
    } else {
      shell.write(data);
    }
  });

  ws.on('close', () => shell.kill());
});
```

## 项目结构

```
wterm-ws-client/
├── components/
│   └── WSTerminal.tsx    # 封装 wterm 的 WebSocket 终端组件
├── pages/
│   └── index.tsx         # 主页面（连接控制 + 终端显示）
└── package.json
```

## 技术栈

- **@wterm/react** - wterm React 组件
- **Next.js** - 框架
- **WebSocket** - 实时通信

## 许可证

MIT