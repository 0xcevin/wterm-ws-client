import { Terminal, useTerminal } from "@wterm/react";
import "@wterm/react/css";
import { useEffect, useRef, useState, useCallback } from "react";

interface WSTerminalProps {
  wsUrl: string;
  onStatusChange?: (status: "connecting" | "connected" | "disconnected" | "error") => void;
}

export default function WSTerminal({ wsUrl, onStatusChange }: WSTerminalProps) {
  const { ref, write, resize, focus } = useTerminal();
  const wsRef = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<"connecting" | "connected" | "disconnected" | "error">("disconnected");

  // 更新状态并通知父组件
  const updateStatus = useCallback((newStatus: typeof status) => {
    setStatus(newStatus);
    onStatusChange?.(newStatus);
  }, [onStatusChange]);

  // 连接 WebSocket
  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    updateStatus("connecting");

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        updateStatus("connected");
        // 连接成功后聚焦终端
        setTimeout(() => focus(), 100);
      };

      ws.onmessage = (event) => {
        // 从 WebSocket 接收数据，写入终端显示
        if (typeof event.data === "string") {
          write(event.data);
        } else if (event.data instanceof ArrayBuffer) {
          write(new Uint8Array(event.data));
        } else if (event.data instanceof Blob) {
          // Blob 需要转换为文本
          event.data.text().then((text) => write(text));
        }
      };

      ws.onclose = () => {
        updateStatus("disconnected");
        wsRef.current = null;
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        updateStatus("error");
        write("\r\n\x1b[31m[WebSocket Error]\x1b[0m Connection failed\r\n");
      };
    } catch (err) {
      console.error("Failed to create WebSocket:", err);
      updateStatus("error");
    }
  }, [wsUrl, write, focus, updateStatus]);

  // 断开连接
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    updateStatus("disconnected");
  }, [updateStatus]);

  // 处理终端输入，发送到 WebSocket
  const handleData = useCallback((data: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(data);
    } else {
      // 未连接时提示用户
      write("\r\n\x1b[33m[Not Connected]\x1b[0m Press Connect to start\r\n");
    }
  }, [write]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return (
    <div className="wterm-container">
      <Terminal
        ref={ref}
        cols={80}
        rows={24}
        autoResize={true}
        cursorBlink={true}
        theme="monokai"
        onData={handleData}
        onResize={(cols, rows) => {
          // 终端大小变化时通知后端（如果支持）
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: "resize", cols, rows }));
          }
        }}
        onTitle={(title) => {
          document.title = title || "wterm-ws";
        }}
        className="terminal"
      />
      <style jsx>{`
        .wterm-container {
          width: 100%;
          height: 100%;
          background: #1e1e1e;
          border-radius: 8px;
          overflow: hidden;
        }
        .terminal {
          width: 100%;
          height: 100%;
          padding: 8px;
        }
        .terminal :global(.xterm) {
          padding: 8px;
        }
      `}</style>
    </div>
  );
}
