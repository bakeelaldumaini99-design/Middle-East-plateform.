// المهام الدورية (يستدعيها pg_cron كل دقيقة).
import * as C from "./contest.ts";
import { ALLOWED_UPDATES } from "./config.ts";
import { Ctx } from "./ctx.ts";
import * as G from "./guard.ts";
import { esc, hourIn, now, today } from "./util.ts";

async function step(name: string, fn: () => Promise<unknown>) {
  try {
    await fn();
  } catch (e) {
    console.error("cron step failed:", name, e);
  }
}

export async function runCron(ctx: Ctx) {
  const t = now();
  await ctx.set("last_cron_ts", t);
  await step("guard", () => G.guardTick(ctx));
  await step("contest", () => C.contestTick(ctx));
  await step("broadcast", () => C.processBroadcast(ctx));
  await step("report", async () => {
    const d = today(ctx.tz);
    if (ctx.channelId && hourIn(ctx.tz) >= ctx.num("report_hour") && ctx.get("last_report_day") !== d) {
      await ctx.set("last_report_day", d);
      await ctx.alert(await G.buildReport(ctx));
    }
  });
  await step("health", async () => {
    // مراقبة ذاتية: تنبيه إن تعطّل استقبال التحديثات
    const wh = await ctx.try("getWebhookInfo");
    const bad = wh && (!wh.url || (wh.last_error_date && t - wh.last_error_date < 600) || wh.pending_update_count > 200);
    if (bad && t - Number(ctx.get("health_alert_ts", "0")) > 3600) {
      await ctx.set("health_alert_ts", t);
      await ctx.alert(`🩺 <b>تنبيه:</b> مشكلة في استقبال التحديثات.\n${esc(wh.last_error_message ?? "الرابط غير مضبوط")}\n` +
        `تحديثات منتظرة: ${wh.pending_update_count}. راجع /status.`);
    }
  });
  await step("refresh", async () => {
    if (ctx.channelId && t - Number(ctx.get("last_refresh_ts", "0")) > 3600) {
      await ctx.set("last_refresh_ts", t);
      await ctx.refreshChannel();
    }
  });
  await step("cleanup", () => ctx.st.cleanup());
}

async function sha256(s: string) {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return [...d].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
}

/** إعداد تلقائي: عند أول تشغيل بعد وضع التوكن، أو عند تغييره، يربط Webhook ويضبط الوصف والأوامر. */
export async function ensureSetup(ctx: Ctx, webhookUrl: string) {
  const h = await sha256(ctx.env.BOT_TOKEN + "|" + webhookUrl);
  if (ctx.get("setup_hash") === h) return null;
  const r = await setup(ctx, webhookUrl);
  await ctx.set("setup_hash", h);
  console.log("auto setup done", r.bot);
  return r;
}

/** الإعداد الأولي: ربط Webhook، ضبط الوصف والأوامر، وربط القناة إن حُدّدت. */
export async function setup(ctx: Ctx, webhookUrl: string) {
  const me = await ctx.call("getMe");
  await ctx.set("bot_id", me.id);
  await ctx.set("bot_username", me.username);
  await ctx.call("setWebhook", {
    url: webhookUrl, secret_token: ctx.env.WEBHOOK_SECRET, allowed_updates: ALLOWED_UPDATES,
    drop_pending_updates: false, max_connections: 40,
  });
  await ctx.try("setMyDescription", {
    description: "🌑 أنا ظلّ الشرق.\n\nأراقب كل رابط، وأحصي كل من انضم، وأعرف من دعا ومن هرب.\nلا أنسى، ولا يفوتني أحد.\n\n" +
      "🔗 احصل على رابطك الخاص\n👥 اجمع المنضمين\n💀 اصعد لقمة المتصدرين قبل أن يسبقك غيرك\n\nالجوائز لا تنتظر الضعفاء... اضغط START إن كنت جريئاً.",
  });
  await ctx.try("setMyShortDescription", {
    short_description: "🌑 ظلّ الشرق: أراقب المنضمين، وأحصي النقاط، وأعلن الفائزين. لا مفرّ من الترتيب.",
  });
  await ctx.try("setMyCommands", {
    commands: [
      { command: "start", description: "🌑 استدعِ الظل" },
      { command: "link", description: "🔗 رابطك الخاص" },
      { command: "me", description: "👁️ ماذا يعرف الظل عنك" },
      { command: "top", description: "💀 قائمة المتصدرين" },
      { command: "help", description: "📜 الأوامر" },
    ],
  });
  let channel = "لم تُربط قناة بعد — أضف البوت مشرفاً في قناتك.";
  if (ctx.channelId || ctx.env.CHANNEL_ID) {
    try {
      channel = await ctx.refreshChannel();
    } catch (e) {
      channel = "تعذّر الوصول للقناة: " + (e as Error).message;
    }
  }
  return { bot: "@" + me.username, webhook: webhookUrl, channel: channel.replace(/<[^>]+>/g, "") };
}
