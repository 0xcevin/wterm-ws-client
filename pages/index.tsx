import { useState } from "react";
import WSTerminal from "../components/WSTerminal";

export default function Home() {
  const [wsUrl, setWsUrl] = useState("ws://localhost:8080/terminal");
  const [status, setStatus] = useState<"connecting" | "connected" | "disconnected" | "error">("disconnected");
  const [isConnected, setIsConnected] = useState(false);

  const getStatusColor = () => {
    switch (status) {
      case "connected": return "#4caf50";
      case "connecting": return "#ff9800";
      case "error": return "#f44336";
      default: return "#9e9e9e";
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "connected": return "● Connected";
      case "connecting": return "◌ Connecting...";
      case "error": return "✗ Error";
      default: return "○ Disconnected";
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🖥️ wterm WebSocket Terminal</h1>
        <div className="controls">
          <input
            type="text"
            value={wsUrl}
            onChange={(e) => setWsUrl(e.target.value)}
            placeholder="ws://host:port/path"
            className="url-input"
            disabled={isConnected}
          />
          <button
            onClick={() => setIsConnected(!isConnected)}
            className={`connect-btn ${isConnected ? "disconnect" : "connect"}`}
          >
            {isConnected ? "Disconnect" : "Connect"}
          </button>
          <span className="status" style={{ color: getStatusColor() }}>
            {getStatusText()}
          </span>
        </div>
      </header>

      <main className="terminal-wrapper">
        {isConnected ? (
          <WSTerminal
            wsUrl={wsUrl}
            onStatusChange={setStatus}
          />
        ) : (
          <div className="placeholder">
            <p>Enter WebSocket URL and click Connect</p>
            <p className="hint">
              Example backends:<br />
              • ttyd: <code>ws://localhost:7681/ws</code><br />
              • webssh: <code>ws://localhost:8888/ws/ssh</code><br />
              • Custom: Your WebSocket PTY bridge
            </p>
          </div>
        )}
      </main>

      <style jsx global>{`
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        html, body, #__next {
          height: 100%;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .app {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background: #0d1117;
          color: #c9d1d9;
        }
        .header {
          padding: 16px 24px;
          background: #161b22;
          border-bottom: 1px solid #30363d;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }
        .header h1 {
          font-size: 18px;
          font-weight: 600;
          color: #f0f6fc;
        }
        .controls {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .url-input {
          width: 300px;
          padding: 8px 12px;
          border: 1px solid #30363d;
          border-radius: 6px;
          background: #0d1117;
          color: #f0f6fc;
          font-size: 14px;
          font-family: 'SF Mono', Monaco, monospace;
        }
        .url-input:focus {
          outline: none;
          border-color: #58a6ff;
        }
        .url-input:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .connect-btn {
          padding: 8px 16px;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        .connect-btn.connect {
          background: #238636;
          color: white;
        }
        .connect-btn.connect:hover {
          background: #2ea043;
        }
        .connect-btn.disconnect {
          background: #da3633;
          color: white;
        }
        .connect-btn.disconnect:hover {
          background: #f85149;
        }
        .status {
          font-size: 14px;
          font-weight: 500;
          margin-left: 8px;
          font-family: 'SF Mono', Monaco, monospace;
        }
        .terminal-wrapper {
          flex: 1;
          padding: 16px;
          overflow: hidden;
        }
        .placeholder {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #8b949e;
          text-align: center;
        }
        .placeholder p {
          margin-bottom: 16px;
        }
        .placeholder .hint {
          font-size: 14px;
          line-height: 1.8;
        }
        .placeholder code {
          background: #21262d;
          padding: 2px 6px;
          border-radius: 4px;
          font-family: 'SF Mono', Monaco, monospace;
          color: #58a6ff;
        }
      `}</style>
    </div>
  );
}
