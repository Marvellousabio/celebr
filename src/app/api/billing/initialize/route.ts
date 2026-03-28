import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    amountKobo?: number;
    email?: string;
    plan?: string;
  };

  const amountKobo = body.amountKobo ?? 250_000;
  const email = body.email ?? user.email ?? "";

  if (!secret) {
    return NextResponse.json({
      mock: true,
      authorizationUrl: "https://paystack.com",
      reference: `mock_${Date.now()}`,
      message:
        "Set PAYSTACK_SECRET_KEY to initialize real Paystack transactions.",
    });
  }

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount: amountKobo,
      metadata: { user_id: user.id, plan: body.plan ?? "starter" },
      callback_url: process.env.PAYSTACK_CALLBACK_URL,
    }),
  });

  const json = (await res.json()) as {
    status?: boolean;
    message?: string;
    data?: { authorization_url?: string; reference?: string };
  };

  if (!res.ok || !json.status || !json.data?.authorization_url) {
    return NextResponse.json(
      { error: json.message ?? "Paystack error" },
      { status: 502 },
    );
  }

  return NextResponse.json({
    authorizationUrl: json.data.authorization_url,
    reference: json.data.reference,
  });
}
