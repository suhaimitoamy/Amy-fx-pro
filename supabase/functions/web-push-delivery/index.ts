import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import webpush from "npm:web-push@3.6.7";
import { deliverGuestNews } from "./guest-delivery.mjs";
import { isRelevantNews } from "./news-relevance.mjs";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const RETRY_WINDOW_MS = 15 * 60 * 1000;

const headers = {
  apikey: SERVICE_ROLE_KEY,
  Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
  "Content-Type": "application/json",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

async function rest(path: string, init: RequestInit = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { ...headers, ...(init.headers ?? {}) },
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`Supabase ${response.status}: ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : null;
}

async function secret(name: string) {
  return rest("rpc/get_backend_secret", {
    method: "POST",
    body: JSON.stringify({ secret_name: name }),
  });
}

async function saveLog(newsId: number, subscriptionId: string, status: string, error: string | null) {
  await rest("web_push_logs?on_conflict=news_id,subscription_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      news_id: newsId,
      subscription_id: subscriptionId,
      status,
      error: error?.slice(0, 1800) || null,
      sent_at: status === "sent" ? new Date().toISOString() : null,
    }),
  });
}

async function markSubscription(id: string, patch: Record<string, unknown>) {
  await rest(`web_push_subscriptions?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ ...patch, updated_at: new Date().toISOString() }),
  });
}

function isAuthorized(req: Request) {
  return (req.headers.get("authorization") || "") === `Bearer ${SERVICE_ROLE_KEY}`;
}

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);
  if (req.method === "GET" && url.searchParams.get("health") === "1") {
    const publicKey = await secret("amyfx_web_push_vapid_public_key").catch(() => "");
    const privateKey = await secret("amyfx_web_push_vapid_private_key").catch(() => "");
    return json({ ok: true, vapid_configured: Boolean(publicKey && privateKey), delivery_version: 3 });
  }
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) return json({ ok: false, error: "backend_not_configured" }, 503);
  if (!isAuthorized(req)) return json({ ok: false, error: "unauthorized" }, 401);

  try {
    const publicKey = String(await secret("amyfx_web_push_vapid_public_key") || "");
    const privateKey = String(await secret("amyfx_web_push_vapid_private_key") || "");
    if (!publicKey || !privateKey) return json({ ok: false, error: "vapid_not_configured" }, 503);
    webpush.setVapidDetails((Deno.env.get("WEB_PUSH_VAPID_SUBJECT") || "https://suhaimitoamy.github.io/Amy-fx-pro/"), publicKey, privateKey);

    const since = new Date(Date.now() - RETRY_WINDOW_MS).toISOString();
    const newsRows = (await rest(`news?select=id,telegram_post_id,text_original,text_indonesian,impact,source,created_at&created_at=gte.${encodeURIComponent(since)}&order=created_at.asc,id.asc&limit=50`) || [])
      .filter((row: any) => isRelevantNews(row.text_original || row.text_indonesian || ""));
    const subscriptions = await rest("web_push_subscriptions?select=id,endpoint,p256dh,auth,failure_count&enabled=eq.true&order=last_seen_at.desc&limit=1000") || [];

    if (!newsRows.length) {
      return json({ ok: true, attempted: 0, sent: 0, news: newsRows.length, subscriptions: subscriptions.length, delivery_version: 3 });
    }

    const ids = newsRows.map((row: any) => row.id).join(",");
    const logs = await rest(`web_push_logs?select=news_id,subscription_id,status&news_id=in.(${ids})`) || [];
    const delivered = new Set(logs.filter((row: any) => row.status === "sent").map((row: any) => `${row.news_id}|${row.subscription_id}`));

    let attempted = 0;
    let sent = 0;
    let disabled = 0;

    for (const news of newsRows) {
      const postId = String(news.telegram_post_id || news.id);
      const body = String(news.text_indonesian || news.text_original || "Berita baru XAU/USD tersedia.").replace(/\s+/g, " ").trim().slice(0, 420);
      const title = news.impact === "high" ? "🚨 Breaking News Penting XAU/USD" : "📰 Breaking News XAU/USD";
      const payload = JSON.stringify({
        type: "news",
        news_id: postId,
        title,
        body,
        text: body,
        tag: `amyfx-news-${postId}`,
        impact: String(news.impact || "medium"),
        source: String(news.source || "SM_News_24h"),
        target_url: `assets/apps/market-intel/index.html#news=${encodeURIComponent(postId)}`,
      });

      for (const subscription of subscriptions) {
        if (delivered.has(`${news.id}|${subscription.id}`)) continue;
        attempted++;
        try {
          await webpush.sendNotification({
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          }, payload, {
            TTL: 86400,
            urgency: "high",
            contentEncoding: "aes128gcm",
            topic: `amyfx-${postId}`.slice(0, 32),
          });
          sent++;
          await saveLog(news.id, subscription.id, "sent", null);
          await markSubscription(subscription.id, {
            failure_count: 0,
            last_error: null,
            last_seen_at: new Date().toISOString(),
          });
        } catch (error: any) {
          const statusCode = Number(error?.statusCode || error?.status || 0);
          const message = String(error?.body || error?.message || error || "web_push_failed");
          await saveLog(news.id, subscription.id, "failed", `${statusCode || "unknown"}: ${message}`);
          const failures = Number(subscription.failure_count || 0) + 1;
          const shouldDisable = statusCode === 404 || statusCode === 410 || failures >= 5;
          await markSubscription(subscription.id, {
            failure_count: failures,
            last_error: message.slice(0, 1800),
            enabled: !shouldDisable,
          });
          if (shouldDisable) disabled++;
        }
      }
    }

    // Service-only delivery path. No member/guest records or private data cross this boundary.
    const guest = await deliverGuestNews(newsRows, rest, webpush.sendNotification.bind(webpush));
    return json({ ok: true, attempted, sent, disabled, news: newsRows.length, subscriptions: subscriptions.length, guest, delivery_version: 3 });
  } catch (error) {
    console.error("web-push-delivery", error);
    return json({ ok: false, error: "delivery_failed", detail: error instanceof Error ? error.message : String(error) }, 500);
  }
});

