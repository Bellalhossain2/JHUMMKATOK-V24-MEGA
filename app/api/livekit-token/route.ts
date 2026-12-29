import { AccessToken } from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { room, identity, name, isHost } = await req.json();

  if (!room || !identity) {
    return NextResponse.json({ error: "room and identity required" }, { status: 400 });
  }

  const at = new AccessToken(
    process.env.LIVEKIT_API_KEY!,
    process.env.LIVEKIT_API_SECRET!,
    { identity, name: name || identity, ttl: "2h" }
  );

  at.addGrant({
    room,
    roomJoin: true,
    canPublish: !!isHost,
    canSubscribe: true,
    canPublishData: true,
  });

  return NextResponse.json({ token: await at.toJwt() });
} 
