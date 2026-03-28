import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!secret) {
    return NextResponse.json({ received: true, mock: true });
  }

  const raw = await req.text();
  const hash = crypto
    .createHmac("sha512", secret)
    .update(raw)
    .digest("hex");

  if (hash !== req.headers.get("x-paystack-signature")) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(raw) as {
    event?: string;
    data?: { reference?: string; customer?: { email?: string }; metadata?: { user_id?: string } };
  };

  if (event.event !== "charge.success" || !serviceKey || !url) {
    return NextResponse.json({ received: true });
  }

  const userId = event.data?.metadata?.user_id;
  if (!userId) {
    return NextResponse.json({ received: true });
  }

  const admin = createClient(url, serviceKey);
  await admin
    .from("profiles")
    .update({ plan: "starter" })
    .eq("id", userId);

  return NextResponse.json({ received: true });
}
