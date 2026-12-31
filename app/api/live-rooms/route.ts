import { RoomServiceClient } from "livekit-server-sdk";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const url = (process.env.NEXT_PUBLIC_LIVEKIT_URL || "").replace("wss://", "https://");
    const svc = new RoomServiceClient(url, process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET);
    const rooms = await svc.listRooms();
    return Response.json(rooms.filter((r) => r.numParticipants > 0).map((r) => ({ room: r.name, viewers: r.numParticipants }))); 
  } catch (e) {
    return Response.json({ error: String(e), url: process.env.NEXT_PUBLIC_LIVEKIT_URL || "EMPTY" }); 
  }
} 
