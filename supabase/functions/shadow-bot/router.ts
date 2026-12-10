// يوجّه كل تحديث من تيليجرام إلى المعالج المناسب.
import { DEF, DEF_STR } from "./config.ts";
import * as C from "./contest.ts";
import { Ctx } from "./ctx.ts";
import * as B from "./boost.ts";
import * as G from "./guard.ts";
import { buildReport } from "./guard.ts";
import { esc, fmtDt, now, parseCommand } from "./util.ts";

// deno-lint-ignore no-explicit-any
type Any = any;
type Handler = (ctx: Ctx, m: Any, args: string, cmd: string) => Promise<unknown>;

const USER: Record<string, Handler> = {
  start: (c, m, a) => C.cmdStart(c, m, a),
  help: (c, m) => C.cmdHelp(c, m),
  link: (c, m) => C.sendLink(c, m.chat.id, m.from),
  me: (c, m) => C.sendMe(c, m.chat.id, m.from),
  top: (c, m) => C.sendTop(c, m.chat.id),
  id: (c, m) => c.send(m.chat.id, `🆔 رقمك: <code>${m.from.id}</code>`),
  bind: (c, m, a) => G.cmdBind(c, m, a),
  myname: (c, m) => C.askName(c, m.chat.id, m.from.id, true),
};
// أوامر متاحة قبل كتابة الاسم
const BEFORE_NAME = new Set(["id", "help", "bind"]);

const ADMIN: Record<string, Handler> = {
  // الحماية
  guard: (c, m) => G.cmdGuard(c, m),
  toggle: (c, m, a) => G.cmdToggle(c, m, a),
  set: (c, m, a) => cmdSet(c, m, a),
  protect: (c, m) => G.cmdProtect(c, m),
  admins: (c, m) => G.cmdAdmins(c, m),
  promote: (c, m, a) => G.cmdPromote(c, m, a),
  demote: (c, m, a) => G.cmdDemote(c, m, a),
  lockdown: (c, m) => G.cmdLockdown(c, m),
  unlock: (c, m) => G.cmdUnlock(c, m),
  security: (c, m) => G.cmdSecurity(c, m),
  addword: G.cmdList, delword: G.cmdList, words: G.cmdList,
  allow: G.cmdList, disallow: G.cmdList, whitelist: G.cmdList,
  topposts: (c, m, a) => G.cmdTopPosts(c, m, a),
  post: (c, m, a) => G.cmdPost(c, m, a),
  fake: (c, m, a) => B.cmdFake(c, m, a),
  allowbot: (c, m, a, cmd) => G.cmdAllowBot(c, m, a, cmd),
  disallowbot: (c, m, a, cmd) => G.cmdAllowBot(c, m, a, cmd),
  bots: (c, m) => G.cmdBots(c, m),
  kickbots: (c, m) => G.cmdKickBots(c, m),
  fakescan: (c, m, a) => B.cmdFakeScan(c, m, a),
  report: async (c, m) => c.send(m.chat.id, await buildReport(c)),
  status: (c, m) => cmdStatus(c, m),
  users: (c, m, a) => C.cmdUsers(c, m, a),
  users_export: (c, m) => C.cmdUsersExport(c, m),
  whois: (c, m, a) => C.cmdWhois(c, m, a),
  joins: (c, m, a) => C.cmdJoins(c, m, a),
  names: (c, m, a) => C.cmdNames(c, m, a),
  startfrom: (c, m, a) => C.cmdStartFrom(c, m, a),
  round: (c, m) => C.cmdRound(c, m),
  setname: (c, m, a) => C.cmdSetName(c, m, a),
  resetname: (c, m, a) => C.cmdResetName(c, m, a),
  rebind: async (c, m) => c.send(m.chat.id, await c.refreshChannel() + "\n\n" + await G.rightsReport(c)),
  // المسابقة
  startcontest: (c, m, a) => C.cmdStartContest(c, m, a),
  setprize: (c, m, a) => C.cmdSetPrize(c, m, a),
  announce: (c, m) => C.cmdAnnounce(c, m),
  postboard: async (c, m) => { await C.publishBoard(c); return c.send(m.chat.id, "✅ تم تحديث لوحة المتصدرين في القناة."); },
  stats: (c, m) => C.cmdStats(c, m),
  export: (c, m) => C.cmdExport(c, m),
  draw: (c, m, a) => C.cmdDraw(c, m, a),
  endcontest: (c, m) => C.cmdEndContest(c, m),
  winners: (c, m) => C.cmdWinners(c, m),
  ban: (c, m, a) => C.cmdBan(c, m, a, true),
  unban: (c, m, a) => C.cmdBan(c, m, a, false),
  broadcast: (c, m, a) => C.cmdBroadcast(c, m, a),
};

// أوامر تحتاج قناة مرتبطة
const NEEDS_CHANNEL = new Set(["protect", "admins", "promote", "lockdown", "announce", "postboard", "startcontest", "draw", "endcontest"]);

async function cmdSet(ctx: Ctx, m: Any, args: string) {
  const [k, ...rest] = args.split(/\s+/);
  const v = rest.join(" ");
  if (!k || !(k in DEF || k in DEF_STR)) {
    const cur = [...Object.keys(DEF), ...Object.keys(DEF_STR)].map((key) =>
      `<code>${key}</code> = ${key in DEF ? ctx.num(key as keyof typeof DEF) : ctx.str(key as keyof typeof DEF_STR)}`);
    return ctx.send(m.chat.id, "الاستخدام: /set مفتاح قيمة\n\n" + cur.join("\n"));
  }
  if (k in DEF && !/^\d+$/.test(v)) return ctx.send(m.chat.id, "القيمة يجب أن تكون رقماً صحيحاً.");
  if (k === "draw_mode" && !["top", "raffle"].includes(v)) return ctx.send(m.chat.id, "القيم: top أو raffle");
  if (k === "timezone") {
    try { new Intl.DateTimeFormat("en", { timeZone: v }); } catch { return ctx.send(m.chat.id, "منطقة زمنية غير صحيحة، مثال: Asia/Aden"); }
  }
  await ctx.set("cfg_" + k, v);
  await ctx.st.logSecurity("setting", m.from.id, null, `${k}=${v}`);
  await ctx.send(m.chat.id, `✅ ${k} = ${esc(v)}`);
}

async function cmdStatus(ctx: Ctx, m: Any) {
  const wh = await ctx.try("getWebhookInfo");
  const lastCron = Number(ctx.get("last_cron_ts", "0"));
  const lines = ["🩺 <b>حالة النظام</b>", "",
    `🗄️ قاعدة البيانات: ✅`,
    `🔗 الاتصال بتيليجرام: ${wh?.url ? "✅" : "❌ غير مضبوط"}`,
    `📥 تحديثات منتظرة: ${wh?.pending_update_count ?? "؟"}`,
    wh?.last_error_date ? `⚠️ آخر خطأ: ${fmtDt(wh.last_error_date, ctx.tz)} — ${esc(wh.last_error_message)}` : "✅ لا أخطاء اتصال",
    `⏱️ آخر مهمة دورية: ${lastCron ? fmtDt(lastCron, ctx.tz) + (now() - lastCron > 180 ? " ⚠️ متأخرة" : " ✅") : "لم تعمل بعد"}`,
    `🛠️ وضع الصيانة: ${ctx.on("maintenance") ? "🟢 مفعّل" : "🔴 معطّل"}`, "",
    await G.rightsReport(ctx)];
  await ctx.send(m.chat.id, lines.join("\n"));
}

async function onPrivate(ctx: Ctx, m: Any) {
  const pc = parseCommand(m.text);
  if (await ctx.claimAdmin(m.from)) {
    await ctx.send(m.chat.id, `👑 <b>تم تفعيلك مشرفاً في ظل الشرق.</b>\nرقمك الدائم <code>${m.from.id}</code> سُجّل، وستصلك التنبيهات والتقارير وإشعارات المستخدمين الجدد.\n/help لعرض أوامرك.`);
  }
  const admin = ctx.isAdmin(m.from.id);
  if (!admin) {
    // حد للطلبات: 20 رسالة في الدقيقة لكل مستخدم
    if (await ctx.st.windowHit(`u:${m.from.id}`, 60) > 20) return;
    if (ctx.on("maintenance")) return ctx.send(m.chat.id, "🛠️ الظل في صيانة قصيرة... عد بعد قليل.");
  }
  // 🪪 الاسم الحقيقي الإلزامي (الإدارة مستثناة)
  if (!admin && ctx.on("require_name")) {
    const row = await C.ensureUser(ctx, m.from, pc?.cmd === "start" ? pc.args.slice(0, 32) || null : null);
    const waiting = row.name_state === "awaiting" || row.name_state === "changing";
    if (!pc && waiting && typeof m.text === "string") return C.handleNameAttempt(ctx, m, row);
    if (row.name_state !== "ok" && row.name_state !== "changing" && !(pc && BEFORE_NAME.has(pc.cmd))) {
      if (row.name_lock_until && row.name_lock_until > now()) return C.handleNameAttempt(ctx, m, row);
      return C.askName(ctx, m.chat.id, m.from.id);
    }
    if (!pc && waiting) return ctx.send(m.chat.id, "✍️ أرسل اسمك نصاً (الاسم الأول واسم العائلة).");
  }
  if (!pc) return m.text ? C.cmdStart(ctx, m) : undefined;
  if (USER[pc.cmd]) return USER[pc.cmd](ctx, m, pc.args, pc.cmd);
  if (admin && ADMIN[pc.cmd]) {
    if (NEEDS_CHANNEL.has(pc.cmd) && !ctx.channelId) return ctx.send(m.chat.id, "الظل لم يُربط بقناة بعد. أضفه مشرفاً في قناتك.");
    return ADMIN[pc.cmd](ctx, m, pc.args, pc.cmd);
  }
}

async function onGroup(ctx: Ctx, m: Any) {
  const pc = parseCommand(m.text);
  if (pc?.cmd === "id" && m.from && await G.isChatAdmin(ctx, m.chat.id, m.from.id)) {
    const r = await ctx.send(m.chat.id, `🆔 رقم هذه المجموعة: <code>${m.chat.id}</code>`);
    return ctx.st.deleteLater(m.chat.id, r.message_id, 60);
  }
  return G.onGroupMessage(ctx, m);
}

async function onCallback(ctx: Ctx, q: Any) {
  const d: string = q.data ?? "";
  if (d.startsWith("cap:")) return G.cbCaptcha(ctx, q);
  if (d.startsWith("v:")) return C.cbView(ctx, q, Number(d.slice(2)));
  if (!ctx.isAdmin(q.from.id) && ctx.on("require_name")) {
    const row = await ctx.st.getUser(q.from.id);
    if (!row || (row.name_state !== "ok" && row.name_state !== "changing")) {
      return ctx.try("answerCallbackQuery", { callback_query_id: q.id, show_alert: true, text: "🪪 اكتب اسمك الحقيقي أولاً. أرسل /start" });
    }
  }
  if (d === "pubnames") return C.cbPublishNames(ctx, q);
  if (d.startsWith("from:")) return C.cbStartFrom(ctx, q, Number(d.slice(5)));
  if (d === "noop") return ctx.try("answerCallbackQuery", { callback_query_id: q.id });
  if (d === "checkin") return C.cbCheckin(ctx, q);
  await ctx.try("answerCallbackQuery", { callback_query_id: q.id });
  if (!ctx.isAdmin(q.from.id) && ctx.on("maintenance")) return;
  const chatId = q.message?.chat?.id ?? q.from.id;
  if (d === "link") return C.sendLink(ctx, chatId, q.from);
  if (d === "me") return C.sendMe(ctx, chatId, q.from);
  if (d === "top") return C.sendTop(ctx, chatId);
}

export function handleUpdate(ctx: Ctx, u: Any): Promise<unknown> | undefined {
  if (u.message) {
    const m = u.message;
    if (m.chat.type === "private") return onPrivate(ctx, m);
    if (m.chat.type === "group" || m.chat.type === "supergroup") return onGroup(ctx, m);
  }
  if (u.channel_post) return G.onChannelPost(ctx, u.channel_post);
  if (u.edited_channel_post) return G.onChannelEdit(ctx, u.edited_channel_post);
  if (u.callback_query) return onCallback(ctx, u.callback_query);
  if (u.chat_member) return G.onChatMember(ctx, u.chat_member);
  if (u.my_chat_member) return G.onMyChatMember(ctx, u.my_chat_member);
  if (u.message_reaction) return C.onReaction(ctx, u.message_reaction);
  if (u.message_reaction_count) return G.onReactionCount(ctx, u.message_reaction_count);
}
