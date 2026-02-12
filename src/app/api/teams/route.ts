import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const webhookUrl = process.env.TEAMS_WEBHOOK_URL;

  if (!webhookUrl) {
    return NextResponse.json({ error: "Teams webhook URL not configured" }, { status: 500 });
  }

  const body = await request.json();
  const { action, name, time, hours } = body;

  let text = "";
  if (action === "check_in") {
    text = `✅ **${name}** checked in at ${time}`;
  } else if (action === "check_out") {
    text = `👋 **${name}** checked out at ${time} (Total: ${hours} hours)`;
  }

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
