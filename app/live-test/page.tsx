"use client";
import { useState } from "react";
import { LiveKitRoom, RoomAudioRenderer, useTracks, ParticipantTile, ControlBar } from "@livekit/components-react";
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
    <div data-lk-theme="default" style={{ height: "100vh" }}>
      {roomLink && <p style={{ margin: 8 }}>Share: {roomLink}</p>}
      <LiveKitRoom token={token} serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL} connect audio={isHost} video={isHost} onDisconnected={() => setToken("")}>
        <Stage />
        <RoomAudioRenderer />
        {isHost && <ControlBar />}
      </LiveKitRoom>
    </div>
  );
} 
