// 🛡️ الحماية: ضد الانقلاب والتخريب، حماية هوية القناة، تنظيف مجموعة النقاش، التحقق من الأعضاء،
// إحصاء تفاعلات المنشورات، والتقارير.
import { TOGGLES } from "./config.ts";
import * as contest from "./contest.ts";
import { checkBoost } from "./boost.ts";
import { Ctx } from "./ctx.ts";
import { offensiveTerm } from "./names.ts";
import { ADMIN_ST, esc, fmtDt, fullName, isIn, now, who } from "./util.ts";

// deno-lint-ignore no-explicit-any
type Any = any;

export const NO_RIGHTS = {
  is_anonymous: false, can_manage_chat: false, can_post_messages: false, can_edit_messages: false,
  can_delete_messages: false, can_manage_video_chats: false, can_restrict_members: false,
  can_promote_members: false, can_change_info: false, can_invite_users: false, can_pin_messages: false,
  can_post_stories: false, can_edit_stories: false, can_delete_stories: false,
};
// صلاحيات /promote — لا تشمل أبداً «إضافة مشرفين» ولا «تغيير المعلومات» (منع الانقلاب)
export const PRESETS: Record<string, Record<string, boolean>> = {
  post: { can_post_messages: true, can_invite_users: true },
  full: { can_post_messages: true, can_edit_messages: true, can_delete_messages: true, can_invite_users: true,
    can_manage_video_chats: true, can_post_stories: true },
  group: { can_delete_messages: true, can_restrict_members: true, can_pin_messages: true, can_invite_users: true },
};
const OPEN_PERMS = {
  can_send_messages: true, can_send_audios: true, can_send_documents: true, can_send_photos: true,
  can_send_videos: true, can_send_video_notes: true, can_send_voice_notes: true, can_send_polls: true,
  can_send_other_messages: true, can_add_web_page_previews: true, can_invite_users: true,
};
const MUTED = { can_send_messages: false };

const URL_RE = new RegExp(
  String.raw`(?:https?://|www\.)\S+|(?:t(?:elegram)?\.me|telegram\.dog)/\S+|tg://\S+` +
    String.raw`|\b[\w-]{2,}\.(?:com|net|org|io|me|ly|gg|xyz|info|site|online|store|shop|app|link|top|club|live|ru|sa|ae|cc|tk)\b`,
  "gi",
);

// ============================ كشف المخالفات (دوال نقية) ============================
export function normLink(link: string): string {
  let l = link.toLowerCase().trim().replace(/[.,!?)»"']+$/, "");
  l = l.replace(/^(https?:\/\/|tg:\/\/)/, "").replace(/^www\./, "");
  const m = l.match(/^(?:t(?:elegram)?\.me|telegram\.dog)\/(?:s\/)?([\w+]+)/);
  return m ? m[1] : l.split("/")[0];
}

export function findLinks(text: string, entities: Any[] = []): string[] {
  const out = [...(text ?? "").matchAll(URL_RE)].map((m) => m[0]);
  for (const e of entities ?? []) {
    if (e.type === "text_link" && e.url) out.push(e.url);
    else if (e.type === "url") out.push([...text].slice(e.offset, e.offset + e.length).join(""));
  }
  return out;
}

export function badLinks(text: string, entities: Any[], allowed: Set<string>): string[] {
  const bad: string[] = [];
  for (const l of findLinks(text, entities)) {
    const n = normLink(l);
    if (allowed.has(n) || [...allowed].some((a) => n.endsWith("." + a))) continue;
    if (!bad.includes(n)) bad.push(n);
  }
  return bad;
}

export const badWords = (text: string, words: string[]) =>
  words.filter((w) => w && (text ?? "").toLowerCase().includes(w.toLowerCase()));

// ============================ أدوات ============================
const adminCache = new Map<number, [number, Set<number>]>();

export async function isChatAdmin(ctx: Ctx, chatId: number, uid: number) {
  if (ctx.trusted(uid)) return true;
  const c = adminCache.get(chatId);
  if (c && Date.now() - c[0] < 600_000) return c[1].has(uid);
  const list = await ctx.try("getChatAdministrators", { chat_id: chatId });
  const ids = new Set<number>((list ?? []).map((a: Any) => a.user.id));
  adminCache.set(chatId, [Date.now(), ids]);
  return ids.has(uid);
}

export async function demote(ctx: Ctx, chatId: number, uid: number) {
  const ok = (await ctx.try("promoteChatMember", { chat_id: chatId, user_id: uid, ...NO_RIGHTS })) !== null;
  adminCache.delete(chatId);
  return ok;
}

async function whitelist(ctx: Ctx) {
  const s = new Set(await ctx.st.listItems("whitelist"));
  if (ctx.channelUsername) s.add(ctx.channelUsername.toLowerCase());
  return s;
}

const where = (ctx: Ctx, chat: Any) => (ctx.isChannel(chat) ? "القناة" : "المجموعة");

// ============================ ربط القناة تلقائياً ============================
/** عند ترقية البوت في قناة: إن لم يكن مرتبطاً بقناة، يرتبط بها إن كان من رقّاه هو مالكها. */
export async function onMyChatMember(ctx: Ctx, ev: Any) {
  const chat = ev.chat, actor = ev.from, nw = ev.new_chat_member;
  if (chat.type === "channel" && nw.status === "administrator" && !ctx.channelId) {
    if (ctx.env.CHANNEL_ID && ![String(chat.id), "@" + (chat.username ?? "").toLowerCase()].includes(ctx.env.CHANNEL_ID.toLowerCase())) return;
    const admins = await ctx.try("getChatAdministrators", { chat_id: chat.id });
    const owner = (admins ?? []).find((a: Any) => a.status === "creator");
    if (!owner || owner.user.id !== actor.id) return; // فقط مالك القناة يستطيع ربط الظل بها
    const info = await ctx.refreshChannel(chat.id);
    await ctx.st.logSecurity("channel_bound", actor.id, chat.id, chat.title ?? "");
    await ctx.alert(`🌑 <b>استيقظ الظل وارتبط بقناتك.</b>\n${info}\n\n${await rightsReport(ctx)}\n\n` +
      "الخطوات التالية:\n/protect تثبيت اسم القناة وصورتها\n/admins مراجعة المشرفين\n/guard حالة الحماية");
    return;
  }
  if (!(ctx.isChannel(chat) || ctx.isDiscussion(chat))) return;
  if (nw.status !== "administrator") {
    await ctx.st.logSecurity("bot_removed", actor.id, ctx.botId, where(ctx, chat));
    await ctx.alert(`🚨🚨 <b>الظل فقد الإشراف في ${where(ctx, chat)}!</b> الفاعل: ${who(actor)}\n` +
      "الحماية متوقفة هناك. إن لم تكن أنت فهذا مؤشر انقلاب: راجع المشرفين فوراً.");
  } else if (!ctx.trusted(actor.id) && ev.old_chat_member.status === "administrator") {
    await ctx.st.logSecurity("bot_rights_changed", actor.id, ctx.botId, where(ctx, chat));
    await ctx.alert(`⚠️ ${who(actor)} غيّر صلاحيات الظل في ${where(ctx, chat)}.`);
  }
}

/** /bind @قناة — احتياط إن فات تحديث الترقية: يتحقق أن المرسل مالك القناة وأن البوت مشرف فيها. */
export async function cmdBind(ctx: Ctx, m: Any, args: string) {
  if (ctx.channelId && !ctx.isAdmin(m.from.id)) return ctx.send(m.chat.id, "الظل مرتبط بقناة بالفعل.");
  const ref = args.trim().replace(/^https?:\/\/t\.me\//, "");
  if (!ref) return ctx.send(m.chat.id, "الاستخدام: /bind @يوزر_القناة");
  const chatRef = /^-?\d+$/.test(ref) ? Number(ref) : "@" + ref.replace(/^@/, "");
  const admins = await ctx.try("getChatAdministrators", { chat_id: chatRef });
  if (!admins) return ctx.send(m.chat.id, "⚠️ لا أستطيع الوصول للقناة. تأكد أن الظل مشرف فيها، ثم أعد المحاولة.");
  const owner = admins.find((a: Any) => a.status === "creator");
  if (!owner || owner.user.id !== m.from.id) return ctx.send(m.chat.id, "⛔ فقط مالك القناة يستطيع ربط الظل بها.");
  const info = await ctx.refreshChannel(chatRef);
  await ctx.st.logSecurity("channel_bound", m.from.id, ctx.channelId, "bind");
  await ctx.send(m.chat.id, `🌑 <b>ارتبط الظل بقناتك.</b>\n${info}\n\n${await rightsReport(ctx)}\n\n` +
    "الخطوات التالية:\n/protect تثبيت اسم القناة وصورتها\n/admins مراجعة المشرفين\n/guard حالة الحماية");
}

const NEED_RIGHTS: Record<string, string> = {
  can_invite_users: "دعوة المستخدمين عبر رابط (المسابقة)",
  can_post_messages: "نشر الرسائل",
  can_edit_messages: "تعديل رسائل الآخرين (لوحة المتصدرين وزر «👁 شاهدت»)",
  can_delete_messages: "حذف الرسائل (حذف الإعلانات)",
  can_change_info: "تغيير معلومات القناة (استرجاع الاسم والصورة)",
  can_promote_members: "إضافة مشرفين (عزل المنقلبين و/promote)",
};

export async function rightsReport(ctx: Ctx): Promise<string> {
  if (!ctx.channelId) return "⚠️ لم يُربط الظل بقناة بعد.";
  const me = await ctx.try("getChatMember", { chat_id: ctx.channelId, user_id: ctx.botId });
  if (!me || me.status !== "administrator") return "⚠️ الظل ليس مشرفاً في القناة.";
  const missing = Object.entries(NEED_RIGHTS).filter(([k]) => !me[k]).map(([, v]) => "• " + v);
  const lines = [missing.length ? "⚠️ صلاحيات ناقصة في القناة:\n" + missing.join("\n") : "✅ كل صلاحيات القناة جاهزة."];
  if (ctx.discussionId) {
    const g = await ctx.try("getChatMember", { chat_id: ctx.discussionId, user_id: ctx.botId });
    if (!g || g.status !== "administrator") lines.push("⚠️ الظل ليس مشرفاً في مجموعة النقاش (أضفه لحمايتها).");
    else if (!g.can_delete_messages || !g.can_restrict_members) lines.push("⚠️ في المجموعة يحتاج: حذف الرسائل + حظر المستخدمين.");
    else lines.push("✅ صلاحيات المجموعة جاهزة.");
  }
  return lines.join("\n");
}

// ============================ مجموعة النقاش ============================
async function punish(ctx: Ctx, m: Any, reason: string) {
  const chat = m.chat.id, u = m.from;
  await ctx.try("deleteMessage", { chat_id: chat, message_id: m.message_id });
  const strikes = await ctx.st.addStrike(chat, u.id);
  await ctx.st.logSecurity("spam_deleted", u.id, null, reason);
  let action = "";
  if (strikes >= ctx.num("strikes_ban")) {
    if (await ctx.try("banChatMember", { chat_id: chat, user_id: u.id })) action = "⛔ حُظر نهائياً";
    await ctx.st.logSecurity("user_banned", null, u.id, reason);
  } else if (strikes >= ctx.num("strikes_mute")) {
    const until = now() + ctx.num("mute_minutes") * 60;
    if (await ctx.try("restrictChatMember", { chat_id: chat, user_id: u.id, permissions: MUTED, until_date: until })) {
      action = `🔇 كُتم ${Math.round(ctx.num("mute_minutes") / 60)} ساعة`;
    }
  }
  const warn = await ctx.try("sendMessage", {
    chat_id: chat, parse_mode: "HTML",
    text: `🌑 حذف الظل رسالة ${who(u)}\nالسبب: ${reason} — مخالفة ${strikes}/${ctx.num("strikes_ban")} ${action}`,
  });
  if (warn) await ctx.st.deleteLater(chat, warn.message_id, 15);
}

export async function checkMessage(ctx: Ctx, m: Any): Promise<string | null> {
  const text = m.text ?? m.caption ?? "";
  const ents = [...(m.entities ?? []), ...(m.caption_entities ?? [])];
  if (ctx.on("forwards") && m.forward_origin) {
    const oc = m.forward_origin.chat ?? m.forward_origin.sender_chat;
    if (!(oc && oc.id === ctx.channelId)) return "إعادة توجيه";
  }
  if (ctx.on("links") && badLinks(text, ents, await whitelist(ctx)).length) return "رابط غير مسموح";
  if (ctx.on("words") && badWords(text, await ctx.st.listItems("words")).length) return "كلمة محظورة";
  if (ctx.on("flood") && await ctx.st.windowHit(`f:${m.chat.id}:${m.from.id}`, ctx.num("flood_seconds")) > ctx.num("flood_msgs")) {
    return "إغراق/تكرار";
  }
  return null;
}

// ============================ منع البوتات الأخرى ============================
export function allowedBots(ctx: Ctx): Set<string> {
  return new Set(ctx.get("bot_allow", "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean));
}

/** هل يجب منع هذا البوت؟ الظل نفسه والبوتات المسموح بها مستثناة. */
function isForeignBot(ctx: Ctx, u: Any) {
  if (!u?.is_bot || u.id === ctx.botId) return false;
  if (u.username && allowedBots(ctx).has(String(u.username).toLowerCase())) return false;
  return true;
}

/** يحظر البوت (حظراً دائماً) وينبّه الإدارة مرة واحدة. يرجع true إن حُظر. */
export async function blockBot(ctx: Ctx, chat: Any, bot: Any, actor: Any) {
  const ok = !!await ctx.try("banChatMember", { chat_id: chat.id, user_id: bot.id });
  if (ok) adminCache.delete(chat.id);
  if (await ctx.st.windowHit(`bot:${chat.id}:${bot.id}`, 120) > 1) return ok; // تحديثان لنفس الحدث
  const name = bot.username ? "@" + esc(bot.username) : esc(fullName(bot));
  const by = actor && actor.id !== bot.id ? ` أضافه ${who(actor)}` : "";
  await ctx.st.logSecurity(ok ? "bot_kicked" : "bot_block_failed", actor?.id ?? null, bot.id, bot.username ?? "");
  await ctx.alert(ok
    ? `🤖⛔ حُظر بوت ${name} حاول دخول ${where(ctx, chat)}${by}.\nللسماح به: <code>/allowbot @${esc(bot.username ?? "")}</code> ثم أعد إضافته.`
    : `🤖⚠️ دخل بوت ${name} إلى ${where(ctx, chat)}${by}، ولم يستطع الظل حظره.\n` +
      "السبب غالباً: رقّاه المالك مشرفاً مباشرة، والظل لا يستطيع عزل من لم يرقّه بنفسه.\n" +
      "أزله يدوياً: القناة ← المشرفون ← البوت ← إزالة. أو اسمح به: <code>/allowbot @يوزر</code>");
  return ok;
}

/** يُستدعى مع chat_member: بوت دخل (عضواً أو مشرفاً). */
async function botWatch(ctx: Ctx, ev: Any): Promise<boolean> {
  const u = ev.new_chat_member.user;
  if (!ctx.on("block_bots") || !isForeignBot(ctx, u)) return false;
  if (isIn(ev.old_chat_member) || !isIn(ev.new_chat_member)) return false;
  await blockBot(ctx, ev.chat, u, ev.from);
  return true;
}

export async function onGroupMessage(ctx: Ctx, m: Any) {
  if (!ctx.isDiscussion(m.chat)) return;
  if (m.new_chat_members || m.left_chat_member) {
    for (const nu of m.new_chat_members ?? []) {
      if (!isForeignBot(ctx, nu)) continue;
      if (ctx.on("block_bots")) await blockBot(ctx, m.chat, nu, m.from);
      else if (!await isChatAdmin(ctx, m.chat.id, m.from.id)) await blockBot(ctx, m.chat, nu, m.from);
    }
    if (ctx.on("service")) await ctx.try("deleteMessage", { chat_id: m.chat.id, message_id: m.message_id });
    return;
  }
  if (m.is_automatic_forward) {
    const pid = m.forward_origin?.message_id;
    if (pid) await ctx.st.mapThread(m.message_id, pid);
    return;
  }
  if (m.sender_chat) {
    if (m.sender_chat.id === m.chat.id || m.sender_chat.id === ctx.channelId) return;
    await ctx.try("deleteMessage", { chat_id: m.chat.id, message_id: m.message_id });
    if (await ctx.try("banChatSenderChat", { chat_id: m.chat.id, sender_chat_id: m.sender_chat.id })) {
      await ctx.st.logSecurity("channel_banned", null, m.sender_chat.id, m.sender_chat.title ?? "");
    }
    return;
  }
  if (!m.from || m.from.is_bot) return;
  if (!await isChatAdmin(ctx, m.chat.id, m.from.id)) {
    const reason = await checkMessage(ctx, m);
    if (reason) return punish(ctx, m, reason);
  }
  const thread = m.message_thread_id ?? m.reply_to_message?.message_id;
  if (thread) await ctx.st.addComment(thread);
  await contest.awardComment(ctx, m);
}

async function captchaOnJoin(ctx: Ctx, ev: Any) {
  const o = ev.old_chat_member.status, n = ev.new_chat_member.status, user = ev.new_chat_member.user;
  if (n !== "member" || !["left", "kicked"].includes(o) || user.is_bot || !ctx.on("captcha")) return;
  if (await isChatAdmin(ctx, ev.chat.id, user.id)) return;
  if (await kickIfBadName(ctx, ev.chat.id, user)) return;
  if (!await ctx.try("restrictChatMember", { chat_id: ev.chat.id, user_id: user.id, permissions: MUTED })) return;
  const msg = await ctx.try("sendMessage", {
    chat_id: ev.chat.id, parse_mode: "HTML",
    text: `🌑 ${who(user)}، الظل لا يثق بالغرباء.\nاضغط الزر خلال ${ctx.num("captcha_seconds")} ثانية وإلا طُردت.`,
    reply_markup: { inline_keyboard: [[{ text: "✋ لست روبوتاً", callback_data: `cap:${user.id}` }]] },
  });
  if (msg) await ctx.st.addCaptcha(ev.chat.id, user.id, msg.message_id, now() + ctx.num("captcha_seconds"));
}

export async function cbCaptcha(ctx: Ctx, q: Any) {
  const uid = Number(q.data.split(":")[1]);
  const ans = (text: string) => ctx.try("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: true });
  if (q.from.id !== uid) return ans("هذا الزر ليس لك 👁️");
  const chatId = q.message.chat.id;
  if (!await ctx.st.popCaptcha(chatId, uid)) return ans("انتهت المهلة.");
  const chat = await ctx.try("getChat", { chat_id: chatId });
  await ctx.try("restrictChatMember", { chat_id: chatId, user_id: uid, permissions: chat?.permissions ?? OPEN_PERMS });
  await ctx.try("deleteMessage", { chat_id: chatId, message_id: q.message.message_id });
  return ans("✅ مرحباً بك. الظل يراقب... التزم بالقواعد.");
}

// ============================ مراقبة المشرفين ============================
export async function adminWatch(ctx: Ctx, ev: Any) {
  const o = ev.old_chat_member.status, n = ev.new_chat_member.status;
  const actor = ev.from, target = ev.new_chat_member.user, w = where(ctx, ev.chat);
  const defend = ctx.on("autodefense");

  if (n === "creator" && o !== "creator" && !ctx.isAdmin(target.id)) {
    await ctx.st.logSecurity("ownership_change", actor.id, target.id, w);
    if (ctx.isChannel(ev.chat)) await ctx.st.del("owner_id"); // لا نثق بالمالك الجديد تلقائياً
    await ctx.alert(`🚨🚨 <b>تغيّرت ملكية ${w}!</b>\nالمالك الجديد: ${who(target)}\n` +
      "إن لم تكن أنت من فعلها فحسابك مخترق: غيّر كلمة السر وفعّل التحقق بخطوتين فوراً.");
    return;
  }
  if (n === "administrator" && !ADMIN_ST.has(o)) {
    await ctx.st.logSecurity("admin_added", actor.id, target.id, w);
    adminCache.delete(ev.chat.id);
    if (ctx.trusted(actor.id)) {
      if (actor.id !== ctx.botId) await ctx.alert(`ℹ️ أُضيف مشرف في ${w}: ${who(target)} بواسطة ${who(actor)}.`);
      return;
    }
    let txt = `🚨 <b>محاولة انقلاب؟</b> ${who(actor)} رقّى ${who(target)} مشرفاً في ${w}.`;
    if (defend) {
      const t = await demote(ctx, ev.chat.id, target.id), a = await demote(ctx, ev.chat.id, actor.id);
      txt += `\n🛡️ عزل المشرف الجديد: ${t ? "✅" : "❌"} | عزل الفاعل: ${a ? "✅" : "❌ (رقّاه المالك مباشرة)"}`;
    }
    await ctx.alert(txt);
    return;
  }
  if (ADMIN_ST.has(o) && !ADMIN_ST.has(n)) {
    await ctx.st.logSecurity("admin_removed", actor.id, target.id, w);
    await ctx.st.delPromoted(target.id);
    adminCache.delete(ev.chat.id);
    if (ctx.trusted(actor.id) || actor.id === target.id) return;
    let txt = `🚨 <b>انقلاب!</b> ${who(actor)} أزال إشراف ${who(target)} في ${w}.`;
    if (defend) {
      const ok = await demote(ctx, ev.chat.id, actor.id);
      txt += `\n🛡️ عزل الفاعل: ${ok ? "✅" : "❌ (رقّاه المالك مباشرة — اعزله يدوياً)"}`;
    }
    await ctx.alert(txt);
    return;
  }
  if (o === "administrator" && n === "administrator" && !ctx.trusted(actor.id) && actor.id !== target.id) {
    await ctx.st.logSecurity("admin_rights_changed", actor.id, target.id, w);
    await ctx.alert(`⚠️ ${who(actor)} غيّر صلاحيات ${who(target)} في ${w}.`);
    return;
  }
  if (n === "kicked" && !ctx.trusted(actor.id) && actor.id !== target.id) {
    if (await ctx.st.windowHit(`n:${actor.id}`, ctx.num("nuke_window")) > ctx.num("nuke_limit")) {
      await ctx.st.windowClear(`n:${actor.id}`);
      await ctx.st.logSecurity("nuke_detected", actor.id, null, w);
      let txt = `🚨 <b>تخريب!</b> ${who(actor)} يطرد الأعضاء بسرعة (${ctx.num("nuke_limit")}+ خلال ${ctx.num("nuke_window")} ثانية) في ${w}.`;
      if (defend) txt += `\n🛡️ عزله: ${await demote(ctx, ev.chat.id, actor.id) ? "✅" : "❌"}`;
      await ctx.alert(txt);
    }
  }
}

/** يطرد (دون حظر دائم) من يدخل باسم أو يوزر مسيء؛ يستطيع العودة بعد تعديل اسمه. يرجع true إن طُرد. */
async function kickIfBadName(ctx: Ctx, chatId: number, user: Any): Promise<boolean> {
  if (!ctx.on("kick_bad_names") || ctx.trusted(user.id)) return false;
  const term = offensiveTerm(`${fullName(user)} ${user.username ?? ""}`, await ctx.st.listItems("words"));
  if (!term) return false;
  if (!await ctx.try("banChatMember", { chat_id: chatId, user_id: user.id })) return false;
  await ctx.try("unbanChatMember", { chat_id: chatId, user_id: user.id, only_if_banned: true });
  await ctx.st.logSecurity("bad_name_kicked", null, user.id, fullName(user).slice(0, 40));
  return true;
}

async function memberWatch(ctx: Ctx, ev: Any) {
  const user = ev.new_chat_member.user;
  if (user.is_bot) return;
  const wasIn = isIn(ev.old_chat_member), nowIn = isIn(ev.new_chat_member);
  if (wasIn === nowIn) return;
  await ctx.st.memberEvent(user.id, nowIn ? "join" : "leave", !!ev.invite_link, fullName(user), user.username ?? null);
  if (!nowIn) return;
  await kickIfBadName(ctx, ev.chat.id, user);
  const t = now(), joins = await ctx.st.countEvents("join", t - 600);
  if (joins > ctx.num("spike_joins") && t - Number(ctx.get("spike_alert_ts", "0")) > 3600) {
    await ctx.set("spike_alert_ts", t);
    await ctx.st.logSecurity("join_spike", null, null, String(joins));
    await ctx.alert(`⚠️ <b>انضمام غير طبيعي:</b> ${joins} عضو خلال 10 دقائق.\nقد يكون هجوم حسابات وهمية أو إعلاناً ناجحاً. راجع /stats.`);
  }
}

export async function onChatMember(ctx: Ctx, ev: Any) {
  if (!ctx.isChannel(ev.chat) && !ctx.isDiscussion(ev.chat)) return;
  // بوت أضافه شخص موثوق: يكفي حظره. أضافه غير موثوق: نحظره ونعامله كمحاولة انقلاب أيضاً.
  if (await botWatch(ctx, ev) && ctx.trusted(ev.from.id)) return;
  if (ctx.isChannel(ev.chat)) {
    await adminWatch(ctx, ev);
    await memberWatch(ctx, ev);
    await contest.trackReferral(ctx, ev);
  } else if (ctx.isDiscussion(ev.chat)) {
    await adminWatch(ctx, ev);
    await captchaOnJoin(ctx, ev);
  }
}

// ============================ هوية القناة ومنشوراتها ============================
export async function snapshotInfo(ctx: Ctx) {
  const chat = await ctx.call("getChat", { chat_id: ctx.channelId });
  await ctx.set("prot_title", chat.title ?? "");
  await ctx.set("prot_desc", chat.description ?? "");
  let photo = "لا توجد";
  if (chat.photo) {
    await ctx.st.setBlob("prot_photo", await ctx.tg.downloadFile(chat.photo.big_file_id));
    await ctx.set("prot_photo_uid", chat.photo.big_file_unique_id);
    photo = "محفوظة ✅";
  } else await ctx.set("prot_photo_uid", "");
  return `🔒 تم تثبيت هوية القناة:\nالاسم: <b>${esc(chat.title)}</b>\nالوصف: ${esc((chat.description ?? "").slice(0, 100))}\nالصورة: ${photo}`;
}

export async function restoreInfo(ctx: Ctx, reason = "فحص دوري") {
  if (!ctx.on("protect_info") || !ctx.s.has("prot_title") || !ctx.channelId) return;
  const chat = await ctx.call("getChat", { chat_id: ctx.channelId });
  const title = ctx.get("prot_title"), desc = ctx.get("prot_desc");
  const fixed: string[] = [];
  try {
    if (title && chat.title !== title) {
      await ctx.call("setChatTitle", { chat_id: chat.id, title });
      fixed.push(`الاسم («${esc(chat.title)}» ← «${esc(title)}»)`);
    }
    if ((chat.description ?? "") !== desc) {
      await ctx.call("setChatDescription", { chat_id: chat.id, description: desc });
      fixed.push("الوصف");
    }
    const uid = ctx.get("prot_photo_uid"), cur = chat.photo?.big_file_unique_id ?? "";
    const blob = uid && cur !== uid ? await ctx.st.getBlob("prot_photo") : null;
    if (blob) {
      await ctx.tg.setChatPhoto(chat.id, blob);
      const fresh = await ctx.call("getChat", { chat_id: chat.id });
      if (fresh.photo) await ctx.set("prot_photo_uid", fresh.photo.big_file_unique_id);
      fixed.push("الصورة");
    }
  } catch (e) {
    await ctx.alert(`⚠️ تغيّرت هوية القناة ولم أستطع استرجاعها: ${esc((e as Error).message)}\nتأكد أن للظل صلاحية «تغيير معلومات القناة».`);
    return;
  }
  if (fixed.length) {
    await ctx.st.logSecurity("info_restored", null, null, fixed.join("، "));
    await ctx.alert(`🛡️ <b>حاول أحدهم تغيير هوية القناة</b> (${reason}).\nأعاد الظل: ${fixed.join("، ")}`);
  }
}

async function channelAdCheck(ctx: Ctx, m: Any, edited = false) {
  if (!ctx.on("channel_ads")) return false;
  const links = badLinks(m.text ?? m.caption ?? "", [...(m.entities ?? []), ...(m.caption_entities ?? [])], await whitelist(ctx));
  if (!links.length) return false;
  if (!await ctx.try("deleteMessage", { chat_id: m.chat.id, message_id: m.message_id })) return false;
  await ctx.st.logSecurity("channel_ad_deleted", null, m.message_id, links.join(","));
  await ctx.alert(`🧹 حُذف منشور ${edited ? "مُعدَّل " : ""}من القناة يحوي روابط غير مسموحة: <code>${esc(links.slice(0, 5).join(", "))}</code>` +
    (m.author_signature ? `\nالناشر: ${esc(m.author_signature)}` : ""));
  return true;
}

export async function onChannelPost(ctx: Ctx, m: Any) {
  if (!ctx.isChannel(m.chat)) return;
  if (m.new_chat_title || m.new_chat_photo || m.delete_chat_photo) return restoreInfo(ctx, "تغيير مباشر");
  if (await channelAdCheck(ctx, m)) return;
  await ctx.st.addPost(m.message_id, m.date, (m.text ?? m.caption ?? "📎 وسائط").slice(0, 80));
  await contest.addViewButton(ctx, m);
}

export async function onChannelEdit(ctx: Ctx, m: Any) {
  if (ctx.isChannel(m.chat)) await channelAdCheck(ctx, m, true);
}

export async function onReactionCount(ctx: Ctx, ev: Any) {
  if (!ctx.isChannel(ev.chat)) return;
  const d: Record<string, number> = {};
  for (const r of ev.reactions ?? []) {
    const key = r.type.emoji ?? (r.type.type === "paid" ? "⭐" : "✨");
    d[key] = (d[key] ?? 0) + r.total_count;
  }
  const total = await ctx.st.setReactions(ev.message_id, d);
  await ctx.st.logReaction(ev.message_id, Number(ev.date ?? now()), total);
  await checkBoost(ctx, ev.message_id);
}

// ============================ التقارير ============================
const KIND_NAMES: Record<string, string> = {
  spam_deleted: "🧹 رسائل محذوفة", user_banned: "⛔ محظورون", captcha_kick: "🤖 مطرودون بالتحقق",
  channel_banned: "📢 قنوات محظورة", bot_kicked: "🤖 بوتات حُظرت", bot_block_failed: "⚠️ بوتات لم يستطع الظل حظرها", info_restored: "🛡️ استرجاع هوية",
  admin_added: "➕ مشرفون أضيفوا", admin_removed: "➖ مشرفون أزيلوا", nuke_detected: "🚨 تخريب",
  join_spike: "⚠️ انضمام غير طبيعي", channel_ad_deleted: "🧹 منشورات إعلانية حُذفت",
  bot_removed: "🚨 إزالة الظل", ownership_change: "🚨 تغيير ملكية",
  boost_detected: "🎭 منشورات مرشوقة اكتُشفت",
  bad_name_kicked: "🚫 مطرودون بأسماء مسيئة", bad_name_attempt: "🪪 أسماء مسيئة رُفضت في البوت", name_locked: "⛔ أُوقفوا لتكرار الأسماء المرفوضة",
};

function emojiLine(reactions: Record<string, number>, n = 3) {
  return Object.entries(reactions ?? {}).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k}${v}`).join(" ");
}

export async function buildReport(ctx: Ctx, hours = 24) {
  const t = now(), since = t - hours * 3600;
  const members = ctx.channelId ? await ctx.try("getChatMemberCount", { chat_id: ctx.channelId }) : null;
  const prev = Number(ctx.get("members_snapshot", "0"));
  const delta = members !== null && prev ? ` (${members - prev >= 0 ? "+" : ""}${members - prev})` : "";
  if (members !== null) await ctx.set("members_snapshot", members);
  const joins = await ctx.st.countEvents("join", since), leaves = await ctx.st.countEvents("leave", since);
  const kinds: Record<string, number> = {};
  for (const e of await ctx.st.securityEvents(1000, since)) kinds[e.kind] = (kinds[e.kind] ?? 0) + 1;
  const net = joins - leaves;
  const lines = [`🌑 <b>تقرير الظل — آخر ${hours} ساعة</b>`, "",
    `👥 المشتركون: <b>${members ?? "؟"}</b>${delta}`,
    `➕ انضم: ${joins} | ➖ غادر: ${leaves} | الصافي: ${net >= 0 ? "+" : ""}${net}`, "", "<b>🛡️ الحماية</b>"];
  const k = Object.entries(kinds).sort((a, b) => b[1] - a[1]);
  lines.push(...(k.length ? k.map(([kk, v]) => `${KIND_NAMES[kk] ?? kk}: ${v}`) : ["هدوء تام ✅"]));
  const top = await ctx.st.topPosts(t - 7 * 86400, 5);
  if (top.length) {
    lines.push("", "<b>🔥 أقوى المنشورات (7 أيام)</b>");
    for (const p of top) lines.push(`#${p.post_id} — ❤️${p.reaction_total} 💬${p.comments} ${emojiLine(p.reactions)}\n   ${esc((p.preview ?? "").slice(0, 50))}`);
  }
  return lines.join("\n");
}

// ============================ المهام الدورية ============================
export async function guardTick(ctx: Ctx) {
  for (const r of await ctx.st.expiredCaptchas()) {
    await ctx.st.popCaptcha(r.chat_id, r.user_id);
    await ctx.try("banChatMember", { chat_id: r.chat_id, user_id: r.user_id });
    await ctx.try("unbanChatMember", { chat_id: r.chat_id, user_id: r.user_id, only_if_banned: true });
    await ctx.try("deleteMessage", { chat_id: r.chat_id, message_id: r.msg_id });
    await ctx.st.logSecurity("captcha_kick", null, r.user_id, "");
  }
  for (const r of await ctx.st.duePendingDeletes()) {
    await ctx.try("deleteMessage", { chat_id: r.chat_id, message_id: r.msg_id });
  }
  const t = now();
  if (t - Number(ctx.get("last_info_check", "0")) >= 300) {
    await ctx.set("last_info_check", t);
    await restoreInfo(ctx);
  }
}

// ============================ أوامر المشرف ============================
export async function cmdGuard(ctx: Ctx, m: Any) {
  const lines = ["🛡️ <b>حالة الحماية</b>", ""];
  for (const [k, [label]] of Object.entries(TOGGLES)) lines.push(`${ctx.on(k) ? "🟢" : "🔴"} <code>${k}</code> — ${label}`);
  lines.push("", "للتبديل: <code>/toggle اسم</code>  مثال: <code>/toggle channel_ads</code>",
    `هوية القناة محمية: ${ctx.s.has("prot_title") ? "✅" : "❌ نفّذ /protect"}`);
  await ctx.send(m.chat.id, lines.join("\n"));
}

export async function cmdToggle(ctx: Ctx, m: Any, args: string) {
  if (!(args in TOGGLES)) return ctx.send(m.chat.id, "الأسماء المتاحة: " + Object.keys(TOGGLES).join(", "));
  const v = !ctx.on(args);
  await ctx.set("tg_" + args, v ? 1 : 0);
  await ctx.st.logSecurity("toggle", m.from.id, null, `${args}=${v ? 1 : 0}`);
  await ctx.send(m.chat.id, `${v ? "🟢 فُعّل" : "🔴 عُطّل"}: ${TOGGLES[args][0]}`);
}

export async function cmdProtect(ctx: Ctx, m: Any) {
  try {
    await ctx.send(m.chat.id, (await snapshotInfo(ctx)) + "\nأي تغيير لاحق سيُسترجع تلقائياً.");
  } catch (e) {
    await ctx.send(m.chat.id, `تعذّر: ${esc((e as Error).message)}`);
  }
}

/** /allowbot @يوزر — /disallowbot @يوزر */
export async function cmdAllowBot(ctx: Ctx, m: Any, args: string, cmd: string) {
  const u = args.trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z0-9_]{4,32}bot$/.test(u)) return ctx.send(m.chat.id, `الاستخدام: /${cmd} @يوزر_البوت (ينتهي بـ bot)`);
  const s = allowedBots(ctx);
  if (cmd === "allowbot") s.add(u);
  else s.delete(u);
  await ctx.set("bot_allow", [...s].join(","));
  await ctx.st.logSecurity(cmd, m.from.id, null, u);
  await ctx.send(m.chat.id, cmd === "allowbot"
    ? `✅ سُمح للبوت @${esc(u)}. إن كان محظوراً فأزل حظره من «المحظورين» ثم أضفه.`
    : `⛔ أُزيل @${esc(u)} من المسموح بها. سيُحظر إن دخل مجدداً.`);
}

/** /bots: البوتات المسموح بها، والبوتات الموجودة حالياً كمشرفين. */
export async function cmdBots(ctx: Ctx, m: Any) {
  const allow = [...allowedBots(ctx)];
  const out = [`🤖 <b>منع البوتات:</b> ${ctx.on("block_bots") ? "🟢 مفعّل" : "🔴 متوقف"} (<code>/toggle block_bots</code>)`,
    `✅ المسموح بها: ${allow.length ? allow.map((x) => "@" + esc(x)).join("، ") : "لا شيء"}`, ""];
  let foreign = 0;
  for (const [label, cid] of [["📢 القناة", ctx.channelId], ["💬 المجموعة", ctx.discussionId]] as [string, number | null][]) {
    if (!cid) continue;
    const bots = ((await ctx.try("getChatAdministrators", { chat_id: cid })) ?? []).filter((a: Any) => a.user.is_bot);
    out.push(`<b>${label}</b> — بوتات مشرفة:`);
    if (!bots.length) out.push("لا يوجد");
    for (const a of bots) {
      const mine = a.user.id === ctx.botId, f = isForeignBot(ctx, a.user);
      if (f) foreign++;
      out.push(`• ${who(a.user)} ${mine ? "🌑 الظل" : f ? "⛔ غير مسموح" + (a.can_be_edited ? "" : " (أزله يدوياً)") : "✅ مسموح"}`);
    }
    out.push("");
  }
  if (foreign) out.push("لطرد البوتات غير المسموح بها الآن: /kickbots");
  await ctx.send(m.chat.id, out.join("\n"));
}

/** /kickbots: يحظر كل بوت مشرف غير مسموح به (ما استطاع). */
export async function cmdKickBots(ctx: Ctx, m: Any) {
  const out: string[] = [];
  for (const cid of [ctx.channelId, ctx.discussionId]) {
    if (!cid) continue;
    for (const a of (await ctx.try("getChatAdministrators", { chat_id: cid })) ?? []) {
      if (!isForeignBot(ctx, a.user)) continue;
      if (a.can_be_edited) await demote(ctx, cid, a.user.id);
      const ok = !!await ctx.try("banChatMember", { chat_id: cid, user_id: a.user.id });
      if (ok) await ctx.st.logSecurity("bot_kicked", m.from.id, a.user.id, a.user.username ?? "");
      out.push(`${ok ? "⛔ حُظر" : "⚠️ تعذّر (أزله يدوياً)"} ${who(a.user)}`);
    }
  }
  adminCache.clear();
  await ctx.send(m.chat.id, out.length ? out.join("\n") : "✅ لا توجد بوتات غير مسموح بها بين المشرفين.");
}

export async function cmdAdmins(ctx: Ctx, m: Any) {
  const out: string[] = [];
  const chats: [string, number | null][] = [["📢 القناة", ctx.channelId], ["💬 المجموعة", ctx.discussionId]];
  for (const [label, cid] of chats) {
    if (!cid) continue;
    out.push(`<b>${label}</b>`);
    const list = await ctx.try("getChatAdministrators", { chat_id: cid });
    if (!list) out.push("تعذّر الوصول.");
    for (const a of list ?? []) {
      if (a.status === "creator") {
        out.push(`👑 ${who(a.user)} — المالك`);
        continue;
      }
      const danger = [a.can_promote_members && "يضيف مشرفين", a.can_change_info && "يغيّر المعلومات"].filter(Boolean);
      out.push(`• ${who(a.user)}${a.user.is_bot ? " 🤖" : ""} — ${a.can_be_edited ? "✅ الظل يستطيع عزله" : "⚠️ لا يستطيع الظل عزله"}` +
        (danger.length ? ` — ⚠️ ${danger.join("، ")}` : ""));
    }
    out.push("");
  }
  out.push("💡 المشرف الذي «لا يستطيع الظل عزله» رقّاه المالك مباشرة. أعد تعيينه عبر /promote ليصبح تحت حماية الظل.");
  await ctx.send(m.chat.id, out.join("\n"));
}

export async function cmdPromote(ctx: Ctx, m: Any, args: string) {
  const [id, mode0] = args.split(/\s+/);
  if (!/^\d+$/.test(id ?? "")) {
    return ctx.send(m.chat.id, "الاستخدام: /promote id [post|full|group]\npost = نشر فقط، full = نشر وتعديل وحذف، group = مشرف للمجموعة.\n" +
      "لا يُعطى أحد صلاحية «إضافة مشرفين» أو «تغيير المعلومات» حمايةً من الانقلاب.");
  }
  const mode = mode0 && mode0 in PRESETS ? mode0 : "post";
  const chat = mode === "group" ? ctx.discussionId : ctx.channelId;
  if (!chat) return ctx.send(m.chat.id, "لا توجد مجموعة نقاش مرتبطة بالقناة.");
  try {
    await ctx.call("promoteChatMember", { chat_id: chat, user_id: Number(id), ...NO_RIGHTS, ...PRESETS[mode] });
    await ctx.st.addPromoted(Number(id));
    await ctx.st.logSecurity("admin_promoted_by_bot", m.from.id, Number(id), mode);
    await ctx.send(m.chat.id, `✅ رُقّي <code>${id}</code> (${mode}). الظل يستطيع عزله متى شاء.`);
  } catch (e) {
    await ctx.send(m.chat.id, `تعذّر: ${esc((e as Error).message)}\n(يجب أن يكون الشخص عضواً، وأن يملك الظل صلاحية إضافة مشرفين)`);
  }
}

export async function cmdDemote(ctx: Ctx, m: Any, args: string) {
  if (!/^\d+$/.test(args)) return ctx.send(m.chat.id, "الاستخدام: /demote id");
  const uid = Number(args);
  const res = [ctx.channelId && await demote(ctx, ctx.channelId, uid), ctx.discussionId && await demote(ctx, ctx.discussionId, uid)];
  await ctx.st.delPromoted(uid);
  await ctx.st.logSecurity("admin_demoted_by_bot", m.from.id, uid, "");
  await ctx.send(m.chat.id, res.some(Boolean) ? "✅ عُزل." : "❌ لم أستطع عزله (رقّاه المالك مباشرة أو ليس مشرفاً).");
}

export async function cmdLockdown(ctx: Ctx, m: Any) {
  const done: Any[] = [], failed: Any[] = [];
  for (const cid of [ctx.channelId, ctx.discussionId]) {
    if (!cid) continue;
    for (const a of (await ctx.try("getChatAdministrators", { chat_id: cid })) ?? []) {
      if (a.status === "creator" || ctx.trusted(a.user.id)) continue;
      if (a.can_be_edited && await demote(ctx, cid, a.user.id)) done.push(a.user);
      else failed.push(a.user);
    }
  }
  if (ctx.discussionId) {
    const chat = await ctx.try("getChat", { chat_id: ctx.discussionId });
    if (chat?.permissions) await ctx.set("saved_perms", JSON.stringify(chat.permissions));
    await ctx.try("setChatPermissions", { chat_id: ctx.discussionId, permissions: MUTED });
  }
  await ctx.set("lockdown", 1);
  await ctx.st.logSecurity("lockdown", m.from.id, null, `${done.length} demoted`);
  const txt = ["🔒 <b>وضع الطوارئ مفعّل</b>", `عُزل: ${done.length}`, ...done.map((u) => "• " + who(u))];
  if (failed.length) txt.push(`⚠️ لم أستطع عزل (${failed.length}) — اعزلهم يدوياً من إعدادات القناة:`, ...failed.map((u) => "• " + who(u)));
  txt.push("المجموعة مغلقة للكتابة. للفتح: /unlock — ثم أعد تعيين المشرفين الموثوقين بـ /promote");
  await ctx.send(m.chat.id, txt.join("\n"));
}

export async function cmdUnlock(ctx: Ctx, m: Any) {
  if (ctx.discussionId) {
    const saved = ctx.get("saved_perms");
    if (!await ctx.try("setChatPermissions", { chat_id: ctx.discussionId, permissions: saved ? JSON.parse(saved) : OPEN_PERMS })) {
      return ctx.send(m.chat.id, "تعذّر فتح المجموعة.");
    }
  }
  await ctx.set("lockdown", 0);
  await ctx.st.logSecurity("unlock", m.from.id);
  await ctx.send(m.chat.id, "🔓 انتهى وضع الطوارئ.");
}

export async function cmdSecurity(ctx: Ctx, m: Any) {
  const ev = await ctx.st.securityEvents(25);
  if (!ev.length) return ctx.send(m.chat.id, "🌑 لا أحداث أمنية بعد.");
  await ctx.send(m.chat.id, ["🛡️ <b>آخر الأحداث الأمنية</b>", ...ev.map((e) =>
    `${fmtDt(e.ts, ctx.tz).slice(5)} <code>${e.kind}</code> ${e.actor_id ? "👤" + e.actor_id : ""} ${e.target_id ? "🎯" + e.target_id : ""} ${esc((e.details ?? "").slice(0, 40))}`)].join("\n"));
}

export async function cmdList(ctx: Ctx, m: Any, cmd: string, args: string) {
  const table = ["addword", "delword", "words"].includes(cmd) ? "words" : "whitelist";
  const label = table === "words" ? "الكلمات المحظورة" : "القائمة البيضاء للروابط";
  const norm = (s: string) => table === "words" ? s.trim().toLowerCase() : normLink(s.trim().replace(/^@/, ""));
  if (cmd === "addword" || cmd === "allow") {
    if (!args) return ctx.send(m.chat.id, `الاستخدام: /${cmd} قيمة (يمكن فصل عدة قيم بفواصل)`);
    for (const v of args.split(",")) if (norm(v)) await ctx.st.addItem(table, norm(v));
    return ctx.send(m.chat.id, `✅ أُضيف إلى ${label}.`);
  }
  if (cmd === "delword" || cmd === "disallow") {
    return ctx.send(m.chat.id, await ctx.st.delItem(table, norm(args)) ? "✅ حُذف." : "غير موجود.");
  }
  const items = await ctx.st.listItems(table);
  await ctx.send(m.chat.id, `<b>${label}</b>\n` + (items.map((i) => "• " + esc(i)).join("\n") || "فارغة"));
}

export async function cmdTopPosts(ctx: Ctx, m: Any, args: string) {
  const days = /^\d+$/.test(args) ? Number(args) : 7;
  const top = await ctx.st.topPosts(now() - days * 86400, 10);
  if (!top.length) return ctx.send(m.chat.id, "لا توجد بيانات تفاعل بعد (تُجمع من لحظة إضافة الظل مشرفاً).");
  const base = ctx.channelUsername ? `https://t.me/${ctx.channelUsername}/` : "";
  const lines = [`🔥 <b>أقوى المنشورات — ${days} يوم</b>`, ""];
  top.forEach((p, i) => {
    const ref = base ? `<a href="${base}${p.post_id}">#${p.post_id}</a>` : `#${p.post_id}`;
    lines.push(`${i + 1}. ${ref} ❤️${p.reaction_total} 💬${p.comments}  ${emojiLine(p.reactions, 4)}\n    ${esc((p.preview ?? "").slice(0, 60))}`);
  });
  await ctx.send(m.chat.id, lines.join("\n"));
}

export async function cmdPost(ctx: Ctx, m: Any, args: string) {
  const id = args.replace(/\/+$/, "").split("/").pop() ?? "";
  if (!/^\d+$/.test(id)) return ctx.send(m.chat.id, "الاستخدام: /post رقم_المنشور أو رابطه");
  const p = await ctx.st.getPost(Number(id));
  if (!p) return ctx.send(m.chat.id, "لا توجد بيانات لهذا المنشور.");
  const emo = Object.entries(p.reactions ?? {}).sort((a: Any, b: Any) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join("\n") || "لا تفاعلات";
  await ctx.send(m.chat.id, `📊 <b>منشور #${p.post_id}</b>\n${esc(p.preview)}\n\n❤️ مجموع التفاعلات: ${p.reaction_total}\n💬 التعليقات: ${p.comments}\n\n${emo}`);
}
