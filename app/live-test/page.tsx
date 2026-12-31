"use client";
import { useState } from "react";
import { LiveKitRoom, RoomAudioRenderer, useTracks, ParticipantTile, ControlBar, useChat,useParticipants,useRoomContext } from "@livekit/components-react";
import "@livekit/components-styles";
import { Track } from "livekit-client";

function Stage() {
  const tracks = useTracks([{ source: Track.Source.Camera, withPlaceholder: false }]);
  return (
    <div style={{ height: "calc(100vh - 60px)", display: "flex" }}>
      {tracks.map((t) => (
        <ParticipantTile key={t.participant.identity} trackRef={t} style={{ flex: 1 }} />
      ))}
    </div>
  );
}

function ChatBox() {
  const { chatMessages, send } = useChat();
  const [text, setText] = useState("");
  return (
    <div style={{ position: "absolute", left: 10, bottom: 80, width: 300, maxWidth: "85vw", zIndex: 10 }}>
      <div style={{ maxHeight: 180, overflowY: "auto", marginBottom: 8 }}>
        {chatMessages.map((m, i) => (
          <p key={i} style={{ margin: "4px 0", color: "white", textShadow: "0 1px 3px black", fontSize: 14 }}>
            <b>{m.from?.name || "Viewer"}:</b> {m.message}
          </p>
        ))}
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && text.trim()) { send(text); setText(""); } }} placeholder="Type message..." style={{ flex: 1, padding: "8px 10px", borderRadius: 20, border: "none" }} />
        <button onClick={() => { if (text.trim()) { send(text); setText(""); } }} style={{ padding: "8px 14px", borderRadius: 20, border: "none" }}>Send</button>
      </div>
    </div>
  );
}
function TopBar() {
  const participants = useParticipants();
  const room = useRoomContext();
  return (
    <div style={{ position: "absolute", top: 10, right: 10, zIndex: 10, display: "flex", gap: 8, alignItems: "center" }}>
      <span style={{ background: "rgba(0,0,0,0.6)", color: "white", padding: "6px 12px", borderRadius: 20, fontSize: 14 }}>👁 {participants.length} watching</span>
      <button onClick={() => room.disconnect()} style={{ background: "red", color: "white", padding: "6px 14px", borderRadius: 20, border: "none" }}>Leave</button>
    </div>
  );
} 
export default function LiveTestPage() {
  const [token, setToken] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [name, setName] = useState("");
  const [roomLink, setRoomLink] = useState("");

  async function join(host: boolean) {
    setIsHost(host);
    const roomFromLink = new URLSearchParams(window.location.search).get("room");
    const myRoom = host ? name.trim().toLowerCase().replace(/\s+/g, "-") || "host" : roomFromLink || "zigzag-test";
    if (host) setRoomLink(window.location.origin + "/live-test?room=" + myRoom);
    const res = await fetch("/api/livekit-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: myRoom,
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
      <div style={{ padding: 40, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" style={{ padding: "8px 12px" }} />
        <button onClick={() => join(true)}>Join as Host</button>
        <button onClick={() => join(false)}>Join as Viewer</button>
      </div>
    );
  }

  return (
    <div data-lk-theme="default" style={{ height: "100vh", position: "relative" }}>
      {roomLink && <p style={{ margin: 8 }}>Share: {roomLink}</p>}
      <LiveKitRoom token={token} serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL} connect audio={isHost} video={isHost} onDisconnected={() => setToken("")}>
        <Stage />
        <ChatBox />
        <TopBar/>
        <RoomAudioRenderer />
        {isHost && <ControlBar />}
      </LiveKitRoom>
    </div>
  );
} 
