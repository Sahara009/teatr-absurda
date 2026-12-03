import { NextResponse } from "next/server";
import { pickupPoints } from "@/lib/cdek";

export async function GET(req: Request) {
  const code = Number(new URL(req.url).searchParams.get("city"));
  if (!code) return NextResponse.json([]);
  try {
    return NextResponse.json(await pickupPoints(code));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
