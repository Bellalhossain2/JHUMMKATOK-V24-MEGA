"use client";
import { useState,useEffect,useRef } from "react";
import { LiveKitRoom, RoomAudioRenderer, useTracks, ParticipantTile, ControlBar, useChat,useParticipants,useRoomContext,useDataChannel } from "@livekit/components-react";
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
  const shrink=(src:string)=>new Promise<string>(res=>{if(!src)return res("");const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=c.height=64;c.getContext("2d")?.drawImage(i,0,0,64,64);res(c.toDataURL("image/jpeg",.7))};i.onerror=()=>res("");i.src=src});
const sendChat=async()=>{if(!text.trim())return;const u=localStorage.getItem("username")||"Guest";const a=localStorage.getItem("avatar")||"";await send(u+"|"+await shrink(a)+"|"+text);setText("")}; 
  return (
    <div style={{ position: "absolute", left: 10, bottom: 80, width: 300, maxWidth: "85vw", zIndex: 10 }}>
      <div style={{ maxHeight: 180,display:"flex",flexDirection:"column-reverse", overflowY: "auto", marginBottom: 8 }}>
        {[...chatMessages].reverse().map((m, i) => (
          <p key={i} style={{ margin: "4px 0", color: "white", textShadow: "0 1px 3px black", fontSize: 14 }}>
{(()=>{const p=m.message.split("|");return <>{p[1]&&<img src={p[1]} style={{width:26,height:26,borderRadius:"50%",objectFit:"cover",verticalAlign:"middle",marginRight:5}}/>}<b>{p[0]||"Viewer"}:</b> {p.slice(2).join("|")}</>})()} 
          </p>
        ))}
      </div>
      <div style={{display: "flex", gap:6}}>
<input value={text} onChange={(e)=>setText(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter")sendChat()}} placeholder="Say something..." style={{flex:1,padding:"10px 14px",borderRadius:20,border:"none",background:"rgba(0,0,0,.5)",color:"#fff"}}/> 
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
function Hearts() {
  const room = useRoomContext();
  const [hearts, setHearts] = useState<{ id: number; left: number }[]>([]);
  const[like,setLike]=useState(0);
  function addHeart() {
    const id = Date.now() + Math.random();
    setLike((c)=>c+1);
    setHearts((h) => [...h, { id, left: 70 + Math.random() * 20 }]);
    setTimeout(() => setHearts((h) => h.filter((x) => x.id !== id)), 3000);
  }
  useDataChannel("hearts", () => addHeart());
  function tapHeart() {
    addHeart();
    room.localParticipant.publishData(new TextEncoder().encode("heart"), { topic: "hearts", reliable: false });
  }
    function tapShare() {
    if (navigator.share) navigator.share({ title: "Join my live", text: "Watch my live now", url: location.href });
    else { navigator.clipboard.writeText(location.href); alert("Link copied"); }
  } 
  return (
    <>
      <style>{`@keyframes floatUp { from { transform: translateY(0); opacity: 1; } to { transform: translateY(-300px); opacity: 0; } }`}</style>
      {hearts.map((h) => (
        <span key={h.id} style={{ position: "absolute", bottom: 160, left: h.left + "%", fontSize: 32, zIndex: 10, animation: "floatUp 3s ease-out forwards", pointerEvents: "none" }}>❤️</span>
      ))}
      <button onClick={tapHeart} style={{ position: "absolute", right: 14, bottom: 90, zIndex: 10, fontSize: 26, background: "rgba(0,0,0,0.5)", border: "none", borderRadius: "50%", width: 52, height: 52 }}>❤️{like}</button>
       <button onClick={tapShare} style={{ position: "absolute", right: 14, bottom: 150, zIndex: 10, fontSize: 13, color:"#fff", background: "rgba(0,0,0,0.5)", border: "none", borderRadius: "50%", width: 52, height: 52 }}>Share</button>
    </>
  );
}
function Gift() {
  const room = useRoomContext();
  const [gift, setGift] = useState("");
  function show(name: string) { setGift(name); setTimeout(() => setGift(""), 3000); }
  useDataChannel("gift", (msg) => show(new TextDecoder().decode(msg.payload)));
  function tapGift() {
    const name = room.localParticipant.name || "Viewer";
    show(name);
    room.localParticipant.publishData(new TextEncoder().encode(name), { topic: "gift", reliable: true });
  }
  return (<>
    {gift && <div style={{ position: "absolute", top: "35%", left: 0, right: 0, textAlign: "center", zIndex: 20, fontSize: 80 }}>🎁<div style={{ fontSize: 20, color: "white", fontWeight: "bold", textShadow: "0 2px 8px black" }}>{gift} sent a gift!</div></div>}
    <button onClick={tapGift} style={{ position: "absolute", right: 14, bottom: 210, zIndex: 10, fontSize: 26, background: "rgba(0,0,0,0.5)", border: "none", borderRadius: "50%", width: 52, height: 52 }}>🎁</button>
  </>);
}
function JoinToast() {
  const participants = useParticipants();
  const [msg, setMsg] = useState("");
  const seen = useRef<string[] | null>(null);
  useEffect(() => {
    const ids = participants.map((p) => p.identity);
    if (seen.current === null) { seen.current = ids; return; }
    const joined = participants.find((p) => !seen.current!.includes(p.identity) && !p.identity.startsWith("host-")); 
    seen.current = ids;
    if (joined) { setMsg((joined.name || "Viewer") + " joined 👋"); setTimeout(() => setMsg(""), 6000); }
  }, [participants]);
  if (!msg) return null;
  return <div style={{ position: "absolute", top: 52, left: 10, zIndex: 20, background: "rgba(0,0,0,0.65)", color: "white", padding: "7px 14px", borderRadius: 20, fontSize: 14 }}>{msg}</div>;
}
function GiftMenu() {
  const room = useRoomContext();
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState(false);
const [coins,setCoins]=useState(()=>Number(localStorage.getItem("coins")||1000));
  const [username,setUsername]=useState(()=>localStorage.getItem("username")||"Guest");
  const shrink=(src)=>new Promise(res=>{if(!src)return res("");const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=c.height=64;c.getContext("2d").drawImage(i,0,0,64,64);res(c.toDataURL("image/jpeg",.7))};i.onerror=()=>res("");i.src=src}); 
  const [avatar,setAvatar]=useState(()=>localStorage.getItem("avatar")||"");
  useEffect(()=>{localStorage.setItem("username",username)},[username]);
useEffect(()=>{if(avatar)localStorage.setItem("avatar",avatar)},[avatar]); 
  useEffect(()=>{localStorage.setItem("coins",String(coins))},[coins]); 
  const [count, setCount] = useState(0);
  const [earned,setEarned]=useState(()=>Number(localStorage.getItem("earned")||0));
useEffect(()=>{localStorage.setItem("earned",String(earned))},[earned]); 
  function show(text: string) { setMsg(text); setCount((c)=>c+1); setTimeout(() => setMsg(""), 6000); }
  useDataChannel("gift2",(m)=>{const t=new TextDecoder().decode(m.payload);show(t);setEarned(v=>v+(gifts.indexOf(t.split("|")[0])+1)*10);}); 
  async function send(emoji: string) {
    const price=(gifts.indexOf(emoji)+1)*10;
    if(coins<price)return; setCoins(coins-price);
    const name = username;
    const text = emoji + "|" + name + "|" + await shrink(avatar);
    show(text); setOpen(false);
    room.localParticipant.publishData(new TextEncoder().encode(text), { topic: "gift2", reliable: true });
  }
  const parts = msg.split("|");
  const gifts = ["🌹","🚗","👑","🎁","💎","🚀","🏰","🦁","🔥","💖","🕊️","🍰","🎂","🎈","🎉","🎊","💐","😀","😜","😧","🤣","😭","😢","💔","😿","🏍️","💍","🎯","🤳","📱","🎓","💸","🤑","🐎"];
  return (<>
    <label style={{position:"absolute",left:14,top:190,zIndex:20,background:"rgba(0,0,0,.6)",color:"#fff",padding:"4px 10px 4px 4px",borderRadius:30,fontSize:14,display:"flex",alignItems:"center",gap:6,cursor:"pointer"}}>{avatar?<img src={avatar} style={{width:34,height:34,borderRadius:"50%",objectFit:"cover"}}/>:<span style={{fontSize:26}}>👤</span>}<span onClick={(e)=>{e.preventDefault();const n=prompt("Username",username);if(n)setUsername(n)}}>{username} ✏️</span><input type="file" accept="image/*" style={{display:"none"}} onChange={(e)=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>setAvatar(String(r.result));r.readAsDataURL(f)}}/></label> 
    <div style={{position:"absolute",left:14,top:150,zIndex:20,background:"rgba(0,0,0,.6)",color:"#fff",padding:"4px 8px",borderRadius:20,fontSize:13}}>💰 Earned {earned}</div> 
    <div onClick={()=>setCoins(coins+1000)} style={{position:"absolute",right:14,bottom:258,zIndex:20,background:"rgba(0,0,0,.6)",color:"#fff",padding:"4px 8px",borderRadius:20,fontSize:13}}>🪙 {coins}</div> 
    {count > 0 && <div style={{ position: "absolute", left: 14, top: 110, zIndex: 20, background: "rgba(0,0,0,0.6)", color: "white", borderRadius: 999, padding: "6px 14px", fontWeight: "bold" }}>🎁 x {count}</div>} 
    {msg && <div style={{ position: "absolute", top: "35%", left: 0, right: 0, textAlign: "center", zIndex: 20, fontSize: 90 }}>{parts[0]}<div style={{ fontSize: 20, color: "white", fontWeight: "bold", textShadow: "0 2px 8px black" }}>{parts[2]&&<img src={parts[2]} style={{width:36,height:36,borderRadius:"50%",objectFit:"cover",verticalAlign:"middle",marginRight:6}}/>} {parts[1]} sent a gift!</div></div>}
    {open && <div style={{ position: "absolute", right: 14, bottom: 270, zIndex: 20, background: "rgba(0,0,0,0.85)", borderRadius: 16, padding: 12, display: "grid", gridTemplateColumns: "repeat(5, 52px)", gap: 8 }}>
      {gifts.map((g,i) => <button key={g} onClick={() => send(g)} style={{ fontSize: 34, background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 12, height: 52 }}>{g}<div style={{fontSize:11,color:"#fff"}}>🪙{(i+1)*10}</div> </button>)}
    </div>}
    <button onClick={() => setOpen(!open)} style={{ position: "absolute", right: 14, bottom: 210, zIndex: 10, fontSize: 26, background: "rgba(0,0,0,0.5)", border: "none", borderRadius: "50%", width: 52, height: 52 }}>🎁</button>
  </>);
} 
function FollowBtn() {
  const room = useRoomContext();
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(typeof window!="undefined" && localStorage.getItem("followed")=="1"); 
  const [count, setCount] = useState(done?1:0);
  useDataChannel("follow", (m) => {
        const p = new TextDecoder().decode(m.payload).split("|"); 
    setMsg(p[0] + (p[1] == "-1" ? " unfollowed" : " followed you!")); 
    setTimeout(() => setMsg(""), 3000);
    setCount((c)=> Math.max(0,c+Number(p[1])));
  });
  function tap() {
    setDone(!done);
    localStorage.setItem("followed", done ? "0" : "1"); 
    setCount((c) => Math.max(0,c + (done ? -1 : 1))); 
    const name = room.localParticipant.name || "Viewer";
    room.localParticipant.publishData(new TextEncoder().encode(name + "|" + (done ? -1 : 1)), { topic: "follow", reliable: true });
  }
  return (<>
    {msg && <div style={{ position: "absolute", top: "25%", left: 0, right: 0, textAlign: "center", zIndex: 20, color: "white", fontSize: 24, fontWeight: "bold", textShadow: "0 2px 8px black" }}>{msg}</div>}
    <button onClick={tap} style={{ position: "absolute", right: 14, top: 110, zIndex: 10, background: done ? "#555" : "#e91e63", color: "white", border: "none", borderRadius: 999, padding: "12px 16px", fontWeight: "bold" }}>{done ? "Following ✓": "❤️ Follow"+count}</button>
  </>);
} 
function LiveBadge() {
  const participants = useParticipants();
  const host = participants.find((p) => p.identity.startsWith("host-"));
  return (
        <div style={{ position: "absolute", top: 10, left: 10, zIndex: 10, display: "flex", gap: 8, alignItems: "center" }}><span style={{ background: "red", color: "white", padding: "5px 10px", borderRadius: 6, fontWeight: "bold", fontSize: 13 }}>🔴 LIVE</span><span style={{ background: "rgba(0,0,0,0.6)", color: "white", padding: "5px 12px", borderRadius: 20, fontSize: 14 }}>{host?.name || "Host"}</span></div> 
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
        <Hearts/>
        <LiveBadge/>
        <GiftMenu/>
        <FollowBtn/>
        <JoinToast/>
        <RoomAudioRenderer />
        {isHost && <ControlBar />}
      </LiveKitRoom>
    </div>
  );
} 
