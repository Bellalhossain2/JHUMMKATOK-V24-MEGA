"use client";

import { useState } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";

export default function LiveTestPage() {
  const [token, setToken] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [name, setName] = useState(""); 
  
  async function join(host: boolean) {
    setIsHost(host);
    const res = await fetch("/api/livekit-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: "zigzag-test",
        identity: (host ? "host-" : "viewer-") + Math.random().toString(36).slice(2, 8),
        name: name.trim() || (host ? "Host" : "Viewer"),
        isHost: host,
      }),
    });
    const data = await res.json();
    setToken(data.token);
  }

  if (!token) {
    return (
      <div style={{ padding: 40, display: "flex", gap: 12 }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" style={{ padding: "8px 12px" }} /> 
        <button onClick={() => join(true)}>Join as Host</button>
        <button onClick={() => join(false)}>Join as Viewer</button>
      </div>
    );
  }

  return (
    <div style={{ height: "100vh" }}>
      <LiveKitRoom
        token={token}
        serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
        connect={true}
        video={isHost}
        audio={isHost}
        data-lk-theme="default"
      >
        <VideoConference />
      </LiveKitRoom>
    </div>
  );
} 
