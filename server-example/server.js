const WebSocket = require('ws');
const { spawn } = require('node-pty');
const http = require('http');
const fs = require('fs');
const path = require('path');

// 简单的 HTTP 服务器（用于测试）
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('WebSocket PTY Server Running\n');
});

// WebSocket 服务器
const wss = new WebSocket.Server({ server, path: '/terminal' });

wss.on('connection', (ws, req) => {
  console.log('Client connected from', req.socket.remoteAddress);

  // 启动本地 shell
  const shell = spawn(
    process.platform === 'win32' ? 'powershell.exe' : 'bash',
    [],
    {
      name: 'xterm-256color',
      cols: 80,
      rows: 24,
      cwd: process.env.HOME || process.cwd(),
      env: process.env,
    }
  );

  // shell 输出 -> WebSocket
  shell.onData((data) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(data);
    }
  });

  // shell 退出
  shell.onExit(({ exitCode }) => {
    console.log('Shell exited with code', exitCode);
    if (ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
  });

  // WebSocket -> shell
  ws.on('message', (data) => {
    try {
      const msg = data.toString();
      
      // 检查是否是 JSON 控制消息
      if (msg.startsWith('{')) {
        const json = JSON.parse(msg);
        if (json.type === 'resize' && json.cols && json.rows) {
          shell.resize(json.cols, json.rows);
          console.log('Resized to', json.cols, 'x', json.rows);
        }
        return;
      }
      
      // 普通输入数据 -> 发送到 shell
      shell.write(msg);
    } catch (err) {
      // 不是 JSON，当作普通输入
      shell.write(data);
    }
  });

  // WebSocket 关闭
  ws.on('close', () => {
    console.log('Client disconnected');
    shell.kill();
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err);
    shell.kill();
  });

  // 欢迎消息
  ws.send(`\r\n\x1b[32m=== WebSocket PTY Server ===\x1b[0m\r\n`);
  ws.send(`Connected to ${process.platform} shell\r\n\r\n`);
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`WebSocket PTY Server running on ws://localhost:${PORT}/terminal`);
  console.log('Test HTTP endpoint: http://localhost:' + PORT);
});
