"use client";
import { useEffect, useState } from "react";

export default function LivePage() {
  const [rooms, setRooms] = useState<any[]>([]);
  useEffect(() => {
    const load = () => fetch("/api/live-rooms",{cache:"no-store"}).then(r => r.json()).then(d => setRooms(Array.isArray(d) ? d : []));
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);
  return (
    <main style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h1>🔴 Live Now</h1>
      {rooms.length === 0 && <p>No one is live right now.</p>}
      {rooms.map(r => (
        <a key={r.room} href={`/live-test?room=${encodeURIComponent(r.room)}`} style={{ display: "block", padding: 16, margin: "12px 0", border: "1px solid #ddd", borderRadius: 12, color: "black", textDecoration: "none" }}>
          <b>{r.room}</b> — {r.viewers} watching
        </a>
      ))}
    </main>
  );
} 
