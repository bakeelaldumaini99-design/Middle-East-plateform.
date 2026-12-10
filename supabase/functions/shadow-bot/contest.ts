// 🏆 المسابقات: روابط دعوة شخصية، نقاط، متصدرون، سحب، تصدير، إرسال جماعي.
import * as XLSX from "xlsx";
import { Ctx } from "./ctx.ts";
import { pickWinners, Row } from "./db.ts";
import { esc, fmtDt, fullName, isIn, nameOf, now, today } from "./util.ts";

// deno-lint-ignore no-explicit-any
type Any = any;

export const mainKb = () => ({
  inline_keyboard: [
    [{ text: "🔗 رابطي الخاص", callback_data: "link" }, { text: "📊 إحصائياتي", callback_data: "me" }],
    [{ text: "🏆 المتصدرون", callback_data: "top" }, { text: "✅ حضور يومي", callback_data: "checkin" }],
  ],
});

export function contestState(ctx: Ctx) {
  return {
    active: ctx.get("active") === "1",
    start: Number(ctx.get("start_ts", "0")),
    end: Number(ctx.get("end_ts", "0")),
    prize: ctx.get("prize"),
    boardMsg: Number(ctx.get("board_msg_id", "0")),
  };
}

export async function getBoard(ctx: Ctx, includeZero = false) {
  const c = await contestState(ctx);
  return { c, board: await ctx.st.scoreboard(ctx.num("p_invite"), ctx.num("min_stay_hours"), c.start, includeZero) };
}

const medal = (r: number) => ["🥇", "🥈", "🥉"][r - 1] ?? `${r}.`;
const handle = (r: Row) => (r.username ? "@" + esc(r.username) : esc(r.full_name));

export function boardText(ctx: Ctx, board: Row[], c: Any, limit = 10) {
  const lines = ["💀 <b>قائمة الظل: من يحكم الشرق؟</b>", ""];
  if (!board.length) lines.push("الساحة فارغة... كن أول من يكتب اسمه في الظلام 🌑");
  for (const r of board.slice(0, limit)) lines.push(`${medal(r.rank)} ${handle(r)} — <b>${r.points}</b> نقطة (${r.valid_inv} منضم)`);
  if (c.prize) lines.push("", `🎁 الجائزة: ${esc(c.prize)}`);
  if (c.active && c.end) lines.push(`⏳ تنتهي: ${fmtDt(c.end, ctx.tz)}`);
  lines.push("", `🕒 آخر تحديث: ${fmtDt(now(), ctx.tz)}`);
  return lines.join("\n");
}

async function isSubscribed(ctx: Ctx, uid: number) {
  if (!ctx.channelId) return false;
  const m = await ctx.try("getChatMember", { chat_id: ctx.channelId, user_id: uid });
  return !!m && isIn(m);
}

async function channelUrl(ctx: Ctx) {
  if (ctx.channelUsername) return `https://t.me/${ctx.channelUsername}`;
  const chat = ctx.channelId ? await ctx.try("getChat", { chat_id: ctx.channelId }) : null;
  return chat?.invite_link ?? "";
}

async function ensureUser(ctx: Ctx, u: Any, source: string | null = null) {
  const row = await ctx.st.upsertUser(u.id, u.username ?? null, fullName(u), u.language_code ?? null, source);
  if (row.inserted && !ctx.isAdmin(u.id) && ctx.on("notify_users")) await notifyNewUser(ctx, u, source);
  return row;
}

const SOURCES: Record<string, string> = { contest: "📢 إعلان المسابقة", board: "💀 لوحة المتصدرين" };

/** إشعار للمشرفين بكل مستخدم جديد يدخل البوت. */
async function notifyNewUser(ctx: Ctx, u: Any, source: string | null) {
  const c = await ctx.st.userCounts(now() - 86400);
  const src = source ? (SOURCES[source] ?? esc(source)) : "دخول مباشر";
  await ctx.alert(
    `👤 <b>دخل البوت مستخدم جديد</b>\n` +
      `الاسم: ${nameOf(u)}\n` +
      `اليوزر: ${u.username ? "@" + esc(u.username) : "لا يوجد"}\n` +
      `الرقم: <code>${u.id}</code>\n` +
      `اللغة: ${esc(u.language_code ?? "؟")}${u.is_premium ? " | ⭐ بريميوم" : ""}\n` +
      `المصدر: ${src}\n` +
      `الوقت: ${fmtDt(now(), ctx.tz)}\n\n` +
      `👥 الإجمالي: <b>${c.total}</b> | جدد آخر 24 ساعة: ${c.new_today}\n` +
      `<a href="tg://user?id=${u.id}">فتح الحساب</a> · لإيقاف هذه الإشعارات: /toggle notify_users`,
  );
}

export async function cmdUsers(ctx: Ctx, m: Any, args: string) {
  const n = Math.min(Number(/^\d+$/.test(args) ? args : 20), 50);
  const c = await ctx.st.userCounts(now() - 86400);
  const rows = await ctx.st.recentUsers(n);
  const lines = [`👥 <b>مستخدمو البوت</b>`, `الإجمالي: <b>${c.total}</b> | جدد آخر 24 ساعة: ${c.new_today} | نشطون آخر 24 ساعة: ${c.active_today}`,
    "", `<b>آخر ${rows.length} دخلوا:</b>`];
  for (const r of rows) {
    const h = r.username ? "@" + esc(r.username) : `<a href="tg://user?id=${r.user_id}">${esc(r.full_name)}</a>`;
    lines.push(`• ${h} — <code>${r.user_id}</code> — ${fmtDt(r.registered_at, ctx.tz).slice(5)}${r.banned ? " ⛔" : ""}`);
  }
  lines.push("", "/users 50 لعرض أكثر · /users_export لتنزيل الجميع Excel · /whois رقم للتفاصيل");
  await ctx.send(m.chat.id, lines.join("\n"));
}

export async function cmdUsersExport(ctx: Ctx, m: Any) {
  const rows = await ctx.st.allUsers();
  const d = (ts: number | null) => (ts ? fmtDt(ts, ctx.tz) : "");
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheet([
    ["الرقم", "اليوزر", "الاسم", "اللغة", "المصدر", "أول دخول", "آخر نشاط", "مستبعد"],
    ...rows.map((r) => [r.user_id, r.username ?? "", r.full_name, r.lang ?? "", r.source ?? "", d(r.registered_at), d(r.last_seen), r.banned ? "نعم" : ""]),
  ]), "مستخدمو البوت");
  const stamp = fmtDt(now(), ctx.tz).replace(/[- :]/g, "").slice(0, 12);
  await ctx.tg.sendDocument(m.chat.id, `users_${stamp}.xlsx`, new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" })),
    `👥 ${rows.length} مستخدم`);
}

export async function cmdWhois(ctx: Ctx, m: Any, args: string) {
  const id = args.replace(/^@/, "");
  const r = /^\d+$/.test(id) ? await ctx.st.getUser(Number(id))
    : await ctx.st.one("select * from shadow.users where lower(username)=lower($1)", [id]);
  if (!r) return ctx.send(m.chat.id, "الاستخدام: /whois رقم أو @يوزر — ولم يُعثر على المستخدم في سجل البوت.");
  const { board } = await getBoard(ctx, true);
  const s = board.find((x) => x.user_id === r.user_id);
  const sub = ctx.channelId ? await ctx.try("getChatMember", { chat_id: ctx.channelId, user_id: r.user_id }) : null;
  await ctx.send(m.chat.id,
    `👁️ <b>${esc(r.full_name)}</b>\nاليوزر: ${r.username ? "@" + esc(r.username) : "لا يوجد"}\nالرقم: <code>${r.user_id}</code>\n` +
      `اللغة: ${esc(r.lang ?? "؟")} | المصدر: ${esc(r.source ?? "مباشر")}\n` +
      `أول دخول: ${fmtDt(r.registered_at, ctx.tz)}\nآخر نشاط: ${r.last_seen ? fmtDt(r.last_seen, ctx.tz) : "؟"}\n` +
      `في القناة: ${sub ? (isIn(sub) ? "✅ مشترك" : "❌ غير مشترك") : "؟"}\n` +
      (s ? `النقاط: ${s.points} | منضمون عبره: ${s.valid_inv} (غادر ${s.left_inv})\n` : "") +
      `الحالة: ${r.banned ? "⛔ مستبعد" : "نشط"}\n<a href="tg://user?id=${r.user_id}">فتح الحساب</a>`);
}

export async function botUsername(ctx: Ctx) {
  let n = ctx.get("bot_username");
  if (!n) {
    n = (await ctx.call("getMe")).username;
    await ctx.set("bot_username", n);
  }
  return n;
}

// ============================ المستخدمون ============================
export async function cmdStart(ctx: Ctx, m: Any, payload = "") {
  const row = await ensureUser(ctx, m.from, payload.slice(0, 32) || null);
  if (row.banned) return ctx.send(m.chat.id, "⛔ تم استبعادك من المسابقة.");
  const c = await contestState(ctx);
  const state = c.active ? "🟢 المسابقة جارية... والظل يراقب" : "⚪ الظل نائم الآن، لا مسابقة نشطة";
  const txt = `🌑 استيقظ الظل...\n👁️ أراك يا <b>${nameOf(m.from)}</b>.\n${state}\n\n` +
    `كل صديق ينضم للقناة عبر رابطك = <b>${ctx.num("p_invite")}</b> نقطة (بشرط بقائه ${ctx.num("min_stay_hours")} ساعة).\n` +
    `حضور يومي = ${ctx.num("p_checkin")} نقطة، وتعليق في المجموعة = ${ctx.num("p_comment")} نقطة (حتى ${ctx.num("comment_cap")} يومياً).\n` +
    (c.prize ? `\n🎁 الجائزة: ${esc(c.prize)}\n` : "") + "\nاضغط «رابطي الخاص» لتبدأ.";
  await ctx.send(m.chat.id, txt, { reply_markup: mainKb() });
}

export async function cmdHelp(ctx: Ctx, m: Any) {
  let t = "/start القائمة\n/me إحصائياتي\n/top المتصدرون\n/link رابطي\n/id رقمي\n/bind @قناة ربط الظل بقناتك (للمالك)";
  if (ctx.isAdmin(m.from.id)) {
    t += "\n\n<b>🛡️ الحماية</b>\n/guard الحالة والمفاتيح\n/toggle اسم\n/set مفتاح قيمة\n/protect تثبيت الاسم والوصف والصورة\n" +
      "/admins المشرفون\n/promote id [post|full|group]\n/demote id\n/lockdown\n/unlock\n/security السجل\n" +
      "/addword كلمة\n/delword كلمة\n/words\n/allow نطاق_أو_@يوزر\n/disallow عنصر\n/whitelist\n" +
      "/topposts [أيام]\n/post رقم\n/report التقرير الآن\n/status حالة النظام\n/rebind تحديث بيانات القناة" +
      "\n\n<b>👥 مستخدمو البوت</b>\n/users [عدد] آخر من دخلوا\n/users_export تنزيل الجميع Excel\n/whois رقم_أو_@يوزر" +
      "\n\n<b>🏆 المسابقة</b>\n/startcontest ساعات [الجائزة]\n/endcontest\n/stats\n/export\n" +
      "/draw [عدد] [top|raffle]\n/announce\n/postboard\n/setprize نص\n/broadcast نص\n/ban id\n/unban id\n/winners";
  }
  await ctx.send(m.chat.id, t);
}

async function needSub(ctx: Ctx, chatId: number, uid: number) {
  if (await isSubscribed(ctx, uid)) return false;
  const url = await channelUrl(ctx);
  await ctx.send(chatId, "⚠️ يجب أن تكون مشتركاً في القناة أولاً، ثم أعد المحاولة.",
    url ? { reply_markup: { inline_keyboard: [[{ text: "📢 اشترك في القناة", url }]] } } : {});
  return true;
}

export async function sendLink(ctx: Ctx, chatId: number, u: Any) {
  const row = await ensureUser(ctx, u);
  if (row.banned) return ctx.send(chatId, "⛔ تم استبعادك من المسابقة.");
  if (!ctx.channelId) return ctx.send(chatId, "البوت لم يُربط بقناة بعد.");
  if (await needSub(ctx, chatId, u.id)) return;
  let link = row.invite_link;
  if (!link) {
    link = (await ctx.call("createChatInviteLink", { chat_id: ctx.channelId, name: `r${u.id}` })).invite_link;
    await ctx.st.setLink(u.id, link);
  }
  await ctx.send(chatId, `🔗 <b>رابطك الخاص... الظل يتتبّعه:</b>\n${link}\n\nكل من ينضم عبره أحصيه لك، وكل من يهرب أعرفه أيضاً. 👁️`);
}

export async function sendMe(ctx: Ctx, chatId: number, u: Any) {
  const row = await ensureUser(ctx, u);
  if (row.banned) return ctx.send(chatId, "⛔ تم استبعادك من المسابقة.");
  const { board } = await getBoard(ctx, true);
  const me = board.find((r) => r.user_id === u.id);
  if (!me) return ctx.send(chatId, "لم يتم العثور على بياناتك.");
  const ahead = me.rank > 1 ? `\n📈 تحتاج <b>${board[me.rank - 2].points - me.points + 1}</b> نقطة للتقدم مركزاً.` : "";
  await ctx.send(chatId,
    `👁️ <b>هذا ما يعرفه الظل عنك</b>\n🏅 الترتيب: <b>${me.rank}</b> من ${board.length}\n⭐ النقاط: <b>${me.points}</b>\n` +
    `👥 منضمون محتسبون: ${me.valid_inv}\n⏳ قيد الانتظار (${ctx.num("min_stay_hours")}س): ${me.pending_inv}\n🚪 غادروا: ${me.left_inv}\n` +
    `✅ حضور: ${me.checkins} | 💬 تعليقات: ${me.comments} | ❤️ تفاعلات: ${me.reactions}${ahead}`);
}

export async function sendTop(ctx: Ctx, chatId: number) {
  const { c, board } = await getBoard(ctx);
  await ctx.send(chatId, boardText(ctx, board, c));
}

export async function cbCheckin(ctx: Ctx, q: Any) {
  const row = await ensureUser(ctx, q.from);
  const ans = (text: string) => ctx.try("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: true });
  if (row.banned) return ans("⛔ مستبعد");
  if (!await isSubscribed(ctx, q.from.id)) return ans("اشترك في القناة أولاً");
  if (await ctx.st.doCheckin(q.from.id, today(ctx.tz), ctx.num("p_checkin"))) {
    return ans(`🌑 سجّل الظل حضورك. +${ctx.num("p_checkin")} نقطة. عد غداً!`);
  }
  return ans("الظل رآك اليوم بالفعل 👁️ عد غداً");
}

// ============================ تتبع الإحالات والتفاعل ============================
export async function trackReferral(ctx: Ctx, ev: Any) {
  const user = ev.new_chat_member.user;
  if (user.is_bot) return;
  const wasIn = isIn(ev.old_chat_member), nowIn = isIn(ev.new_chat_member);
  if (!wasIn && nowIn) {
    const link = ev.invite_link;
    if (!link) return;
    let ref: number | null = null;
    if (typeof link.name === "string" && /^r\d+$/.test(link.name)) ref = Number(link.name.slice(1));
    else ref = (await ctx.st.userByLink(link.invite_link))?.user_id ?? null;
    if (ref === null) return;
    const res = await ctx.st.addReferral(user.id, fullName(user), user.username ?? null, ref);
    if (res === "new") {
      await ctx.try("sendMessage", {
        chat_id: ref, parse_mode: "HTML",
        text: `👁️ انضم <b>${nameOf(user)}</b> عبر رابطك. الظل سجّله لك... سيُحتسب بعد ${ctx.num("min_stay_hours")} ساعة من بقائه.`,
      });
    }
  } else if (wasIn && !nowIn) {
    const ref = await ctx.st.markLeft(user.id);
    if (ref) {
      await ctx.try("sendMessage", {
        chat_id: ref, parse_mode: "HTML",
        text: `🚪 هرب <b>${nameOf(user)}</b> من القناة... والظل لا ينسى. خُصمت نقطته منك.`,
      });
    }
  }
}

export async function awardComment(ctx: Ctx, m: Any) {
  if (m.is_automatic_forward || m.sender_chat || !m.from || m.from.is_bot) return;
  if ((m.text ?? m.caption ?? "").trim().length < 3) return;
  const u = await ctx.st.getUser(m.from.id);
  if (!u || u.banned) return;
  await ctx.st.addActivity(u.user_id, "comment", ctx.num("p_comment"), today(ctx.tz), ctx.num("comment_cap"));
}

export async function onReaction(ctx: Ctx, ev: Any) {
  if (!ctx.isDiscussion(ev.chat) || !ev.user) return;
  if ((ev.new_reaction?.length ?? 0) <= (ev.old_reaction?.length ?? 0)) return;
  const u = await ctx.st.getUser(ev.user.id);
  if (!u || u.banned) return;
  await ctx.st.addActivity(u.user_id, "reaction", ctx.num("p_reaction"), today(ctx.tz), ctx.num("reaction_cap"));
}

// ============================ أوامر المشرف ============================
export async function cmdStartContest(ctx: Ctx, m: Any, args: string) {
  const [h, ...rest] = args.split(/\s+/);
  if (!/^\d+$/.test(h ?? "")) {
    return ctx.send(m.chat.id, "الاستخدام: /startcontest عدد_الساعات [الجائزة]\nمثال: /startcontest 168 آيفون 16");
  }
  const t = now(), end = t + Number(h) * 3600;
  await ctx.set("active", 1);
  await ctx.set("start_ts", t);
  await ctx.set("end_ts", end);
  await ctx.set("board_msg_id", 0);
  if (rest.length) await ctx.set("prize", rest.join(" "));
  await ctx.st.logSecurity("contest_started", m.from.id, null, `${h}h`);
  await ctx.send(m.chat.id, `🟢 بدأت المسابقة لمدة ${h} ساعة. تنتهي: ${fmtDt(end, ctx.tz)}\nالنقاط تُحتسب من الآن فقط.\nاستخدم /announce لنشر الإعلان في القناة.`);
}

export async function cmdSetPrize(ctx: Ctx, m: Any, args: string) {
  if (!args) return ctx.send(m.chat.id, "الاستخدام: /setprize نص الجائزة");
  await ctx.set("prize", args);
  await ctx.send(m.chat.id, "✅ تم حفظ الجائزة.");
}

export async function cmdAnnounce(ctx: Ctx, m: Any) {
  const c = await contestState(ctx);
  const url = `https://t.me/${await botUsername(ctx)}?start=contest`;
  const txt = "🌑 <b>استيقظ الظل... بدأت المسابقة الكبرى!</b>\n\n" +
    (c.prize ? `🎁 الجائزة: <b>${esc(c.prize)}</b>\n` : "") +
    `\n1️⃣ اضغط «استدعِ الظل وشارك» واحصل على رابطك الخاص\n2️⃣ ادعُ أصدقاءك — كل منضم = ${ctx.num("p_invite")} نقطة\n` +
    "3️⃣ سجّل حضورك يومياً وتفاعل في التعليقات لنقاط إضافية\n\n" +
    (c.end ? `⏳ تنتهي: ${fmtDt(c.end, ctx.tz)}\n` : "") + `🏅 الفائزون: ${ctx.num("winners_count")}`;
  const sent = await ctx.send(ctx.channelId!, txt, { reply_markup: { inline_keyboard: [[{ text: "🌑 استدعِ الظل وشارك", url }]] } });
  await ctx.try("pinChatMessage", { chat_id: ctx.channelId, message_id: sent.message_id, disable_notification: true });
  await ctx.send(m.chat.id, "✅ تم النشر والتثبيت في القناة.");
}

export async function publishBoard(ctx: Ctx) {
  const { c, board } = await getBoard(ctx);
  const text = boardText(ctx, board, c);
  const reply_markup = { inline_keyboard: [[{ text: "🌑 اصعد قبل أن يسبقك غيرك", url: `https://t.me/${await botUsername(ctx)}?start=board` }]] };
  if (c.boardMsg) {
    try {
      await ctx.call("editMessageText", {
        chat_id: ctx.channelId, message_id: c.boardMsg, text, parse_mode: "HTML", reply_markup,
      });
      return;
    } catch (e) {
      if (String((e as Error).message).includes("not modified")) return;
    }
  }
  const sent = await ctx.send(ctx.channelId!, text, { reply_markup });
  await ctx.set("board_msg_id", sent.message_id);
}

export async function cmdStats(ctx: Ctx, m: Any) {
  const c = await contestState(ctx);
  const s = await ctx.st.stats(c.start);
  const members = ctx.channelId ? await ctx.try("getChatMemberCount", { chat_id: ctx.channelId }) : null;
  await ctx.send(m.chat.id,
    `📈 <b>إحصائيات</b>\n👥 مشتركو القناة: <b>${members ?? "؟"}</b>\n🤖 مسجلون في البوت: ${s.users} (مستبعد ${s.banned})\n` +
    `➕ انضمام عبر الروابط: ${s.joins} (داخل القناة الآن: ${s.active})\n⚡ نشاطات: ${s.activities}\n` +
    `الحالة: ${c.active ? "🟢 جارية حتى " + fmtDt(c.end, ctx.tz) : "⚪ متوقفة"}`);
}

function sheet(rows: unknown[][]) {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!views"] = [{ RTL: true }];
  ws["!cols"] = (rows[0] as unknown[]).map((_, i) => ({
    wch: Math.min(45, Math.max(10, ...rows.map((r) => String(r[i] ?? "").length + 3))),
  }));
  return ws;
}

export function buildXlsx(ctx: Ctx, board: Row[], refs: Row[], wins: Row[]): Uint8Array {
  const wb = XLSX.utils.book_new();
  const d = (ts: number | null) => (ts ? fmtDt(ts, ctx.tz) : "");
  XLSX.utils.book_append_sheet(wb, sheet([
    ["الترتيب", "المعرّف", "اليوزر", "الاسم", "النقاط", "منضمون صالحون", "قيد الانتظار", "غادروا", "إجمالي الدعوات",
      "حضور يومي", "تعليقات", "تفاعلات", "رابط الدعوة"],
    ...board.map((r) => [r.rank, r.user_id, r.username ?? "", r.full_name, r.points, r.valid_inv, r.pending_inv, r.left_inv,
      r.total_inv, r.checkins, r.comments, r.reactions, r.invite_link ?? ""]),
  ]), "المتصدرون");
  XLSX.utils.book_append_sheet(wb, sheet([
    ["معرّف المنضم", "اسم المنضم", "يوزر المنضم", "معرّف المُحيل", "اسم المُحيل", "يوزر المُحيل", "وقت الانضمام", "الحالة", "وقت المغادرة"],
    ...refs.map((r) => [r.invited_id, r.invited_name, r.invited_username ?? "", r.referrer_id, r.referrer_name ?? "",
      r.referrer_username ?? "", d(r.joined_at), r.active ? "داخل القناة" : "غادر", d(r.left_at)]),
  ]), "المنضمون");
  XLSX.utils.book_append_sheet(wb, sheet([
    ["المركز", "المعرّف", "اليوزر", "الاسم", "النقاط", "الطريقة", "وقت السحب"],
    ...wins.map((w) => [w.place, w.user_id, w.username ?? "", w.full_name ?? "", w.points, w.method, d(w.drawn_at)]),
  ]), "الفائزون");
  return new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }));
}

export async function cmdExport(ctx: Ctx, m: Any) {
  const { board } = await getBoard(ctx, true);
  const data = buildXlsx(ctx, board, await ctx.st.referralRows(), await ctx.st.winners());
  const stamp = fmtDt(now(), ctx.tz).replace(/[- :]/g, "").slice(0, 12);
  await ctx.tg.sendDocument(m.chat.id, `shadow_${stamp}.xlsx`, data, "📄 المتصدرون + المنضمون + الفائزون");
}

export async function doDraw(ctx: Ctx, n: number, mode: string) {
  const { c, board } = await getBoard(ctx);
  const winners = pickWinners(board, n, mode);
  if (!winners.length) return "لا يوجد مشاركون بنقاط لإجراء السحب.";
  await ctx.st.saveWinners(winners, mode);
  const lines = ["💀 <b>حكم الظل... هؤلاء هم الفائزون</b>", ""];
  winners.forEach((w, i) => lines.push(`${medal(i + 1)} ${handle(w)} — ${w.points} نقطة`));
  if (c.prize) lines.push("", `🎁 الجائزة: ${esc(c.prize)}`);
  lines.push("", "مبروك للفائزين، والظل يشكر كل من شارك 🌑");
  const text = lines.join("\n");
  await ctx.send(ctx.channelId!, text);
  for (const w of winners) {
    await ctx.try("sendMessage", { chat_id: w.user_id, text: "👁️ اختارك الظل... مبروك، فزت! سيتواصل معك المشرف قريباً." });
  }
  return text;
}

export async function cmdDraw(ctx: Ctx, m: Any, args: string) {
  const a = args.split(/\s+/);
  const n = Number(a.find((x) => /^\d+$/.test(x)) ?? ctx.num("winners_count"));
  const mode = a.find((x) => x === "top" || x === "raffle") ?? ctx.str("draw_mode");
  await ctx.set("active", 0);
  await doDraw(ctx, n, mode);
  await ctx.send(m.chat.id, "✅ تم السحب والإعلان في القناة. استخدم /export لتنزيل الأسماء.");
}

export async function cmdEndContest(ctx: Ctx, m: Any) {
  await ctx.set("active", 0);
  await publishBoard(ctx);
  await ctx.send(m.chat.id, "🔴 أُوقفت المسابقة. استخدم /draw لسحب الفائزين.");
}

export async function cmdWinners(ctx: Ctx, m: Any) {
  const w = await ctx.st.winners();
  if (!w.length) return ctx.send(m.chat.id, "لا يوجد فائزون بعد.");
  await ctx.send(m.chat.id, w.slice(0, 30).map((x) =>
    `${x.place}. ${esc(x.full_name)} (@${esc(x.username ?? "-")}) id=${x.user_id} — ${x.points}`).join("\n"));
}

export async function cmdBan(ctx: Ctx, m: Any, args: string, banned: boolean) {
  if (!/^\d+$/.test(args)) return ctx.send(m.chat.id, `الاستخدام: /${banned ? "ban" : "unban"} معرّف_رقمي`);
  const ok = await ctx.st.setBanned(Number(args), banned);
  await ctx.send(m.chat.id, !ok ? "المستخدم غير موجود." : banned ? "⛔ تم الاستبعاد." : "✅ أُعيد.");
}

export async function cmdBroadcast(ctx: Ctx, m: Any, args: string) {
  if (!args) return ctx.send(m.chat.id, "الاستخدام: /broadcast نص الرسالة");
  const n = await ctx.st.addBroadcast(args, m.from.id);
  await ctx.send(m.chat.id, `📨 أُضيفت الرسالة لطابور الإرسال: ${n} مستخدم.\nتُرسل تدريجياً (نحو 300 في الدقيقة) لتجنب حظر تيليجرام، وسيصلك تقرير عند الانتهاء.`);
}

/** تُستدعى من المهمة الدورية: ترسل دفعة من الطابور. */
export async function processBroadcast(ctx: Ctx, batch = 300) {
  const b = await ctx.st.activeBroadcast();
  if (!b) return;
  const targets = await ctx.st.broadcastTargets(b.last_uid, batch);
  let ok = 0, fail = 0, last = b.last_uid;
  for (const t of targets) {
    try {
      await ctx.call("sendMessage", { chat_id: t.user_id, text: b.text });
      ok++;
    } catch (_) {
      fail++;
    }
    last = t.user_id;
    await new Promise((r) => setTimeout(r, 40));
  }
  const done = targets.length < batch;
  await ctx.st.updateBroadcast(b.id, last, ok, fail, done);
  if (done) {
    await ctx.try("sendMessage", { chat_id: b.created_by, text: `📨 انتهى الإرسال: ${b.ok + ok} ✅ | ${b.fail + fail} ❌` });
  }
}

/** تُستدعى من المهمة الدورية: إنهاء المسابقة تلقائياً وتحديث لوحة المتصدرين. */
export async function contestTick(ctx: Ctx) {
  const c = await contestState(ctx);
  if (!c.active || !ctx.channelId) return;
  const t = now();
  if (c.end && t >= c.end) {
    await ctx.set("active", 0);
    await publishBoard(ctx);
    await doDraw(ctx, ctx.num("winners_count"), ctx.str("draw_mode"));
    await ctx.alert("⏰ انتهت المسابقة وتم سحب الفائزين وإعلانهم. استخدم /export لتنزيل الأسماء.");
  } else if (ctx.num("board_interval_min") && t - Number(ctx.get("last_board_ts", "0")) >= ctx.num("board_interval_min") * 60) {
    await publishBoard(ctx);
    await ctx.set("last_board_ts", t);
  }
}
