// 🌑 ظل الشرق — Supabase Edge Function
//   POST /shadow-bot          تحديثات تيليجرام (يُتحقق من الترويسة السرية)
//   POST /shadow-bot/cron     المهام الدورية (pg_cron كل دقيقة)
//   POST /shadow-bot/setup    الإعداد الأولي (ربط Webhook والوصف والأوامر)
//   GET  /shadow-bot/health   فحص الحالة (لا يكشف أي بيانات)
import postgres from "postgres";
import { Env } from "./config.ts";
import { Ctx } from "./ctx.ts";
import { ensureSetup, runCron, setup } from "./cron.ts";
import { Db, Store } from "./db.ts";
import { handleUpdate } from "./router.ts";
import { TgApi } from "./tg.ts";

const env = Deno.env.toObject() as unknown as Env;

const sql = postgres(env.SUPABASE_DB_URL!, {
  prepare: false, max: 3, idle_timeout: 20,
  types: { bigint: { to: 20, from: [20], serialize: (x: number) => String(x), parse: (x: string) => Number(x) } },
});
const db: Db = { q: (text, params = []) => sql.unsafe(text, params as never[]) as unknown as Promise<Record<string, unknown>[]> };
const store = new Store(db);

/** مقارنة ثابتة الزمن لمنع تخمين المفتاح السري. */
function safeEq(a: string | null, b: string | undefined) {
  if (!a || !b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

const webhookUrl = () => `${(env.SUPABASE_URL ?? "").replace(/\/+$/, "")}/functions/v1/shadow-bot`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

Deno.serve(async (req) => {
  const path = new URL(req.url).pathname.replace(/\/+$/, "");
  if (req.method === "GET" && path.endsWith("/health")) {
    try {
      await db.q("select 1");
      return json({ ok: true, token: !!env.BOT_TOKEN });
    } catch {
      return json({ ok: false }, 500);
    }
  }
  if (req.method !== "POST") return new Response("not found", { status: 404 });
  if (!env.BOT_TOKEN) return json({ error: "BOT_TOKEN not set" }, 503);
  const tg = new TgApi(env.BOT_TOKEN);

  if (path.endsWith("/cron")) {
    if (!safeEq(req.headers.get("x-cron-secret"), env.CRON_SECRET)) return new Response("forbidden", { status: 403 });
    const ctx = await Ctx.load(store, tg, env);
    try {
      await ensureSetup(ctx, webhookUrl());
    } catch (e) {
      console.error("auto setup failed", e);
      return json({ error: "setup failed: " + (e as Error).message }, 500);
    }
    await runCron(ctx);
    return json({ ok: true });
  }
  if (path.endsWith("/setup")) {
    if (!safeEq(req.headers.get("x-setup-secret"), env.WEBHOOK_SECRET)) return new Response("forbidden", { status: 403 });
    try {
      return json(await setup(await Ctx.load(store, tg, env), webhookUrl()));
    } catch (e) {
      return json({ error: (e as Error).message }, 500);
    }
  }
  // تحديث من تيليجرام
  if (!safeEq(req.headers.get("x-telegram-bot-api-secret-token"), env.WEBHOOK_SECRET)) {
    return new Response("forbidden", { status: 403 });
  }
  const update = await req.json();
  try {
    if (!await store.seen(update.update_id)) await handleUpdate(await Ctx.load(store, tg, env), update);
  } catch (e) {
    // نرد 200 دائماً حتى لا يعيد تيليجرام الإرسال بلا نهاية؛ الخطأ يُسجَّل في سجلات الدالة
    console.error("update failed", update.update_id, e);
  }
  return json({ ok: true });
});
