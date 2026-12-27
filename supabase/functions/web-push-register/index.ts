import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import webpush from "npm:web-push@3.6.7";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, x-client-info, apikey",
  "Access-Control-Allow-Methods": "POST, DELETE, OPTIONS",
  "Cache-Control": "no-store",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
}

async function resolveUser(authHeader: string | null) {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: authHeader,
    },
  });
  if (!response.ok) return null;
  const user = await response.json().catch(() => null);
  return typeof user?.id === "string" ? user : null;
}

async function rest(path: string, init: RequestInit = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(`database_${response.status}:${text.slice(0, 300)}`);
  return body;
}

async function secret(name: string) {
  return rest("rpc/get_backend_secret", {
    method: "POST",
    body: JSON.stringify({ secret_name: name }),
  });
}

function validSubscription(value: any) {
  return value &&
    typeof value.endpoint === "string" &&
    value.endpoint.startsWith("https://") &&
    value.endpoint.length <= 4096 &&
    value.keys &&
    typeof value.keys.p256dh === "string" && value.keys.p256dh.length >= 40 && value.keys.p256dh.length <= 512 &&
    typeof value.keys.auth === "string" && value.keys.auth.length >= 8 && value.keys.auth.length <= 256;
}

async function markSubscription(id: string, patch: Record<string, unknown>) {
  await rest(`web_push_subscriptions?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ ...patch, updated_at: new Date().toISOString() }),
  });
}

async function sendTest(userId: string) {
  const publicKey = String(await secret("amyfx_web_push_vapid_public_key") || "");
  const privateKey = String(await secret("amyfx_web_push_vapid_private_key") || "");
  if (!publicKey || !privateKey) throw new Error("vapid_not_configured");

  webpush.setVapidDetails((Deno.env.get("WEB_PUSH_VAPID_SUBJECT") || "https://suhaimitoamy.github.io/Amy-fx-pro/"), publicKey, privateKey);
  const subscriptions = await rest(
    `web_push_subscriptions?select=id,endpoint,p256dh,auth,failure_count&user_id=eq.${encodeURIComponent(userId)}&enabled=eq.true&order=last_seen_at.desc&limit=20`
  ) || [];

  if (!subscriptions.length) return { attempted: 0, sent: 0, failed: 0, error: "subscription_not_found" };

  const payload = JSON.stringify({
    type: "test",
    title: "✅ Notifikasi Amy FX Aktif",
    body: "Tes berhasil. Breaking news akan tetap muncul saat Amy FX ditutup.",
    text: "Tes berhasil. Breaking news akan tetap muncul saat Amy FX ditutup.",
    tag: `amyfx-test-${Date.now()}`,
    impact: "test",
    target_url: "./",
  });

  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const subscription of subscriptions) {
    try {
      await webpush.sendNotification({
        endpoint: subscription.endpoint,
        keys: { p256dh: subscription.p256dh, auth: subscription.auth },
      }, payload, {
        TTL: 86400,
        urgency: "high",
        contentEncoding: "aes128gcm",
        topic: "amyfx-test",
      });
      sent++;
      await markSubscription(subscription.id, {
        failure_count: 0,
        last_error: null,
        last_seen_at: new Date().toISOString(),
      });
    } catch (error: any) {
      failed++;
      const statusCode = Number(error?.statusCode || error?.status || 0);
      const message = String(error?.body || error?.message || error || "web_push_test_failed");
      errors.push(`${statusCode || "unknown"}: ${message}`.slice(0, 500));
      const failures = Number(subscription.failure_count || 0) + 1;
      await markSubscription(subscription.id, {
        failure_count: failures,
        last_error: message.slice(0, 1800),
        enabled: !(statusCode === 404 || statusCode === 410 || failures >= 5),
      });
    }
  }

  return { attempted: subscriptions.length, sent, failed, errors };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) return json({ ok: false, error: "backend_not_configured" }, 503);
  if (!["POST", "DELETE"].includes(req.method)) return json({ ok: false, error: "method_not_allowed" }, 405);

  try {
    const user = await resolveUser(req.headers.get("Authorization"));
    if (!user) return json({ ok: false, error: "unauthorized" }, 401);

    const body = await req.json().catch(() => ({}));

    if (req.method === "POST" && body?.action === "test") {
      const result = await sendTest(user.id);
      if (!result.sent) return json({ ok: false, error: result.error || "test_push_failed", ...result }, 502);
      return json({ ok: true, ...result });
    }

    const subscription = body?.subscription ?? body;
    const endpoint = String(subscription?.endpoint ?? body?.endpoint ?? "").trim();

    if (req.method === "DELETE" || body?.enabled === false || body?.action === "unsubscribe") {
      if (!endpoint.startsWith("https://")) return json({ ok: false, error: "invalid_endpoint" }, 400);
      const query = `web_push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}&user_id=eq.${encodeURIComponent(user.id)}`;
      await rest(query, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ enabled: false, updated_at: new Date().toISOString(), last_seen_at: new Date().toISOString() }),
      });
      return json({ ok: true, enabled: false });
    }

    if (!validSubscription(subscription)) return json({ ok: false, error: "invalid_subscription" }, 400);

    const rows = await rest("web_push_subscriptions?on_conflict=endpoint", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({
        user_id: user.id,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
        expiration_time: Number.isFinite(Number(subscription.expirationTime)) ? Number(subscription.expirationTime) : null,
        user_agent: String(body?.userAgent ?? req.headers.get("user-agent") ?? "").slice(0, 1000),
        platform: String(body?.platform ?? "web").slice(0, 80),
        enabled: true,
        failure_count: 0,
        last_error: null,
        last_seen_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }),
    });

    const row = Array.isArray(rows) ? rows[0] : rows;
    return json({ ok: true, enabled: true, subscriptionId: row?.id ?? null, userId: user.id });
  } catch (error) {
    if (error instanceof Error && /web_push_endpoint_owned|guest_web_push_endpoint_owned/.test(error.message)) return json({ok:false,error:"endpoint_ownership_conflict"},409);
    console.error("web-push-register failed");
    return json({ ok: false, error: "registration_failed" }, 500);
  }
});

