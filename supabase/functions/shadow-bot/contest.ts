// 🏆 المسابقات: روابط دعوة شخصية، نقاط، متصدرون، سحب، تصدير، إرسال جماعي.
import * as XLSX from "xlsx";
import { Ctx } from "./ctx.ts";
import { pickWinners, Row } from "./db.ts";
import { validateRealName } from "./names.ts";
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
// في اللوحة العامة: الاسم الأول من الاسم الحقيقي (خصوصية)، وإلا اليوزر، وإلا اسم تيليجرام
const handle = (r: Row) => (r.real_name ? esc(String(r.real_name).split(" ")[0]) : r.username ? "@" + esc(r.username) : esc(r.full_name));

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

export async function ensureUser(ctx: Ctx, u: Any, source: string | null = null) {
  const row = await ctx.st.upsertUser(u.id, u.username ?? null, fullName(u), u.language_code ?? null, source);
  // مع إلزام الاسم يصل الإشعار بعد قبول الاسم الحقيقي (فيه معلومات أكمل)
  if (row.inserted && !ctx.isAdmin(u.id) && ctx.on("notify_users") && !ctx.on("require_name")) await notifyNewUser(ctx, u, source);
  return row;
}

// ============================ الاسم الحقيقي الإلزامي ============================
const NAME_MAX_TRIES = 5, NAME_LOCK_SEC = 30 * 60;

export const NAME_PROMPT = "🪪 <b>قبل أن يفتح لك الظل أبوابه...</b>\n" +
  "اكتب <b>اسمك الحقيقي</b>: الاسم الأول واسم العائلة.\nمثال: <code>محمد أحمد العلي</code> أو <code>Mohammed Ali</code>\n\n" +
  "⚠️ <b>قواعد صارمة:</b>\n• حروف عربية أو إنجليزية فقط، بلا أرقام أو رموز أو إيموجي\n" +
  "• يُمنع منعاً باتاً أي اسم مسيء أو إباحي أو ساخر أو وهمي\n• يُمنع انتحال صفة الإدارة أو المؤسسة\n\n" +
  "المخالفة المتكررة تؤدي إلى إيقافك ثم حظرك.";

/** يعرض طلب الاسم ويضع المستخدم في وضع الانتظار. */
export async function askName(ctx: Ctx, chatId: number, uid: number, changing = false) {
  await ctx.st.setNameState(uid, changing ? "changing" : "awaiting");
  await ctx.send(chatId, changing ? "✍️ اكتب اسمك الحقيقي الجديد (الاسم الأول واسم العائلة):" : NAME_PROMPT);
}

/** يعالج نصاً كتبه المستخدم وهو في وضع انتظار الاسم. */
export async function handleNameAttempt(ctx: Ctx, m: Any, row: Row) {
  if (row.name_lock_until && row.name_lock_until > now()) {
    const mins = Math.ceil((row.name_lock_until - now()) / 60);
    return ctx.send(m.chat.id, `⛔ أوقفك الظل بسبب المحاولات المتكررة. حاول بعد ${mins} دقيقة.`);
  }
  const text: string = m.text ?? "";
  const r = validateRealName(text, await ctx.st.listItems("words"));
  if (!r.ok) {
    const n = await ctx.st.failNameAttempt(m.from.id, NAME_MAX_TRIES, NAME_LOCK_SEC);
    if (r.reason.includes("مسيئة")) await ctx.st.logSecurity("bad_name_attempt", m.from.id, null, text.slice(0, 40));
    if (n >= NAME_MAX_TRIES) {
      await ctx.st.logSecurity("name_locked", m.from.id, null, text.slice(0, 40));
      return ctx.send(m.chat.id, `❌ ${r.reason}\n\n⛔ تجاوزت ${NAME_MAX_TRIES} محاولات. أوقفك الظل 30 دقيقة.`);
    }
    return ctx.send(m.chat.id, `❌ <b>اسم مرفوض:</b> ${r.reason}\n\nأعد المحاولة (${NAME_MAX_TRIES - n} محاولات متبقية).`);
  }
  const first = row.name_state !== "changing";
  await ctx.st.acceptName(m.from.id, r.name);
  if (first) {
    await ctx.send(m.chat.id, `✅ سجّل الظل اسمك: <b>${esc(r.name)}</b>`);
    if (ctx.on("notify_users") && !ctx.isAdmin(m.from.id)) await notifyNewUser(ctx, m.from, row.source ?? null, r.name);
    if (ctx.on("notify_names") && !ctx.isAdmin(m.from.id)) await notifyName(ctx, m.from.id);
    return cmdStart(ctx, m);
  }
  await ctx.st.logSecurity("name_changed", m.from.id, null, `${row.real_name ?? ""} → ${r.name}`);
  return ctx.send(m.chat.id, `✅ تم تحديث اسمك إلى: <b>${esc(r.name)}</b>`);
}

const SOURCES: Record<string, string> = { contest: "📢 إعلان المسابقة", board: "💀 لوحة المتصدرين" };

/** إشعار للمشرفين بكل مستخدم جديد يدخل البوت. */
async function notifyNewUser(ctx: Ctx, u: Any, source: string | null, realName?: string) {
  const c = await ctx.st.userCounts(now() - 86400);
  const src = source ? (SOURCES[source] ?? esc(source)) : "دخول مباشر";
  await ctx.alert(
    `👤 <b>دخل البوت مستخدم جديد</b>\n` +
      (realName ? `الاسم الحقيقي: <b>${esc(realName)}</b>\nاسم تيليجرام: ${nameOf(u)}\n` : `الاسم: ${nameOf(u)}\n`) +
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
    const nm = r.real_name ? `<b>${esc(r.real_name)}</b>` : `<a href="tg://user?id=${r.user_id}">${esc(r.full_name)}</a> ⏳`;
    lines.push(`• ${nm}${r.username ? " @" + esc(r.username) : ""} — <code>${r.user_id}</code> — ${fmtDt(r.registered_at, ctx.tz).slice(5)}${r.banned ? " ⛔" : ""}`);
  }
  lines.push("", "⏳ = لم يكتب اسمه الحقيقي بعد", "/users 50 لعرض أكثر · /users_export لتنزيل الجميع Excel · /whois رقم للتفاصيل");
  await ctx.send(m.chat.id, lines.join("\n"));
}

export async function cmdUsersExport(ctx: Ctx, m: Any) {
  const rows = await ctx.st.allUsers();
  const d = (ts: number | null) => (ts ? fmtDt(ts, ctx.tz) : "");
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheet([
    ["الرقم", "الاسم الحقيقي", "اسم تيليجرام", "اليوزر", "اللغة", "المصدر", "أول دخول", "آخر نشاط", "مستبعد"],
    ...rows.map((r) => [r.user_id, r.real_name ?? "لم يكتبه بعد", r.full_name, r.username ?? "", r.lang ?? "", r.source ?? "",
      d(r.registered_at), d(r.last_seen), r.banned ? "نعم" : ""]),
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
    `👁️ <b>${esc(r.real_name ?? r.full_name)}</b>\nالاسم الحقيقي: ${r.real_name ? esc(r.real_name) : "⏳ لم يكتبه بعد"}\n` +
      `اسم تيليجرام: ${esc(r.full_name)}\nاليوزر: ${r.username ? "@" + esc(r.username) : "لا يوجد"}\nالرقم: <code>${r.user_id}</code>\n` +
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
    `👁 مشاهدة منشور (زر «شاهدت») = ${ctx.num("p_view")} نقطة، ❤️ تفاعل = ${ctx.num("p_reaction")}، ⭐ نجمة = ${ctx.num("p_star")} نقاط.\n` +
    `حضور يومي = ${ctx.num("p_checkin")} نقطة، وتعليق في المجموعة = ${ctx.num("p_comment")} نقطة (حتى ${ctx.num("comment_cap")} يومياً).\n` +
    (c.prize ? `\n🎁 الجائزة: ${esc(c.prize)}\n` : "") + "\nاضغط «رابطي الخاص» لتبدأ.";
  await ctx.send(m.chat.id, txt, { reply_markup: mainKb() });
}

export async function cmdHelp(ctx: Ctx, m: Any) {
  let t = "/start القائمة\n/me إحصائياتي\n/top المتصدرون\n/link رابطي\n/myname تغيير اسمي\n/id رقمي\n/bind @قناة ربط الظل بقناتك (للمالك)";
  if (ctx.isAdmin(m.from.id)) {
    t += "\n\n<b>🛡️ الحماية</b>\n/guard الحالة والمفاتيح\n/toggle اسم\n/set مفتاح قيمة\n/protect تثبيت الاسم والوصف والصورة\n" +
      "/admins المشرفون\n/bots البوتات (المسموحة والموجودة)\n/allowbot @بوت السماح ببوت\n/disallowbot @بوت\n/kickbots طرد البوتات غير المسموح بها\n/promote id [post|full|group]\n/demote id\n/lockdown\n/unlock\n/security السجل\n" +
      "/addword كلمة\n/delword كلمة\n/words\n/allow نطاق_أو_@يوزر\n/disallow عنصر\n/whitelist\n" +
      "/topposts [أيام]\n/post رقم\n/fake رقم فحص منشور: هل هو مرشوق؟\n/fakescan [أيام] كشف الرشق في آخر المنشورات\n/report التقرير الآن\n/status حالة النظام\n/rebind تحديث بيانات القناة" +
      "\n\n<b>👥 مستخدمو البوت</b>\n/users [عدد] آخر من دخلوا\n/users_export تنزيل الجميع Excel\n/whois رقم_أو_@يوزر\n" +
      "/joins [عدد] آخر المنضمين للقناة بأسمائهم\n/setname id الاسم\n/resetname id إلزامه بإعادة كتابة اسمه\n" +
      "/names قائمة الأسماء مرقّمة (للنشر)\n/names new الأسماء الجديدة فقط\n/startfrom بدء جولة ترقيم (من طالب/رقم)\n/round الجولة الحالية" +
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
    `✅ حضور: ${me.checkins} | 💬 تعليقات: ${me.comments} | ❤️ تفاعلات: ${me.reactions}\n👁 مشاهدات: ${me.views} | ⭐ نجوم: ${me.stars}${ahead}`);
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

// مفتاح التفاعل: النجمة (تفاعل مدفوع) أو الإيموجي.
const rKey = (r: Any) => r.type === "paid" ? "⭐paid" : r.emoji ?? r.custom_emoji_id ?? r.type;

/** تفاعل عضو معروف الهوية: التفاعل العادي = p_reaction، والنجمة = p_star (3). مرة واحدة لكل رسالة. */
export async function onReaction(ctx: Ctx, ev: Any) {
  if (!ev.user || ev.user.is_bot) return;
  const inChannel = ctx.isChannel(ev.chat);
  if (!inChannel && !ctx.isDiscussion(ev.chat)) return;
  const old = new Set((ev.old_reaction ?? []).map(rKey));
  const added = (ev.new_reaction ?? []).filter((r: Any) => !old.has(rKey(r)));
  if (!added.length) return;
  const u = await ctx.st.getUser(ev.user.id);
  if (!u || u.banned) return;
  const day = today(ctx.tz);
  const ref = (inChannel ? 0 : 1e10) + Number(ev.message_id); // لا تتداخل رسائل القناة مع رسائل المجموعة
  if (added.some((r: Any) => r.type === "paid")) {
    await ctx.st.addRefActivity(u.user_id, "star", ctx.num("p_star"), day, ctx.num("star_cap"), ref);
  }
  if (added.some((r: Any) => r.type !== "paid")) {
    await ctx.st.addRefActivity(u.user_id, "reaction", ctx.num("p_reaction"), day, ctx.num("reaction_cap"), ref);
  }
}

// ============================ المشاهدات ============================
export const viewKb = (postId: number, pts: number) =>
  ({ inline_keyboard: [[{ text: `👁 شاهدت (+${pts})`, callback_data: `v:${postId}` }]] });

/** يضيف زر «شاهدت» تحت كل منشور جديد في القناة أثناء المسابقة. */
export async function addViewButton(ctx: Ctx, m: Any) {
  if (!ctx.on("view_button") || !contestState(ctx).active) return;
  if (m.reply_markup || m.media_group_id) return; // لا نمسّ أزراراً موجودة، والألبومات لا تقبل أزراراً
  const ok = await ctx.try("editMessageReplyMarkup",
    { chat_id: m.chat.id, message_id: m.message_id, reply_markup: viewKb(m.message_id, ctx.num("p_view")) });
  if (!ok && ctx.get("view_btn_warned") !== "1") {
    await ctx.set("view_btn_warned", 1);
    await ctx.alert("⚠️ لم أستطع إضافة زر «👁 شاهدت» تحت المنشور. فعّل للظل صلاحية «تعديل رسائل الآخرين» في القناة.");
  }
}

/** ضغط زر «شاهدت»: نقطة مشاهدة واحدة لكل منشور، للمشترك المسجّل فقط. */
export async function cbView(ctx: Ctx, q: Any, postId: number) {
  const ans = (text: string) => ctx.try("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: true });
  const u = await ctx.st.getUser(q.from.id);
  const named = u && (!ctx.on("require_name") || u.name_state === "ok" || u.name_state === "changing");
  if (!u || !named) {
    // يفتح البوت مباشرة ليسجّل الطالب ويكتب اسمه
    return ctx.try("answerCallbackQuery", { callback_query_id: q.id, url: `https://t.me/${await botUsername(ctx)}?start=view` });
  }
  if (u.banned) return ans("⛔ مستبعد من المسابقة");
  if (!contestState(ctx).active) return ans("لا توجد مسابقة نشطة الآن.");
  const p = await ctx.st.getPost(postId);
  if (p && now() - Number(p.date) > ctx.num("view_days") * 86400) return ans("انتهت مدة احتساب مشاهدات هذا المنشور.");
  if (!await isSubscribed(ctx, q.from.id)) return ans("اشترك في القناة أولاً");
  const r = await ctx.st.addRefActivity(u.user_id, "view", ctx.num("p_view"), today(ctx.tz), ctx.num("view_cap"), postId);
  if (r === "dup") return ans("👁 سجّل الظل مشاهدتك لهذا المنشور من قبل.");
  if (r === "cap") return ans(`وصلت للحد اليومي للمشاهدات (${ctx.num("view_cap")}). عد غداً!`);
  return ans(`👁 رآك الظل. +${ctx.num("p_view")} نقطة`);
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
  await ctx.send(m.chat.id, `🟢 بدأت المسابقة لمدة ${h} ساعة. تنتهي: ${fmtDt(end, ctx.tz)}\nالنقاط تُحتسب من الآن فقط.\nلبدء ترقيم الأسماء من جديد: /startfrom (أو /startfrom 1)\nاستخدم /announce لنشر الإعلان في القناة.`);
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
    ["الترتيب", "المعرّف", "اليوزر", "الاسم الحقيقي", "اسم تيليجرام", "النقاط", "منضمون صالحون", "قيد الانتظار", "غادروا", "إجمالي الدعوات",
      "حضور يومي", "تعليقات", "تفاعلات", "نجوم", "مشاهدات", "رابط الدعوة"],
    ...board.map((r) => [r.rank, r.user_id, r.username ?? "", r.real_name ?? "", r.full_name, r.points, r.valid_inv, r.pending_inv, r.left_inv,
      r.total_inv, r.checkins, r.comments, r.reactions, r.stars, r.views, r.invite_link ?? ""]),
  ]), "المتصدرون");
  XLSX.utils.book_append_sheet(wb, sheet([
    ["معرّف المنضم", "اسم المنضم الحقيقي", "اسم المنضم في تيليجرام", "يوزر المنضم", "معرّف المُحيل", "اسم المُحيل", "يوزر المُحيل",
      "وقت الانضمام", "الحالة", "وقت المغادرة"],
    ...refs.map((r) => [r.invited_id, r.invited_real ?? "", r.invited_name, r.invited_username ?? "", r.referrer_id,
      r.referrer_real ?? r.referrer_name ?? "",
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

// ============================ أوامر الأسماء والمنضمين ============================
export async function cmdJoins(ctx: Ctx, m: Any, args: string) {
  const n = Math.min(Number(/^\d+$/.test(args) ? args : 20), 50);
  const rows = await ctx.st.recentJoins(n);
  if (!rows.length) return ctx.send(m.chat.id, "لم يُسجَّل منضمون بعد (التسجيل يبدأ من لحظة إضافة الظل مشرفاً).");
  const lines = [`📥 <b>آخر ${rows.length} منضمين للقناة</b>`, ""];
  for (const r of rows) {
    const nm = `<a href="tg://user?id=${r.user_id}">${esc(r.name ?? r.user_id)}</a>`;
    const real = r.real_name ? ` (${esc(r.real_name)})` : "";
    const via = r.referrer_id ? ` ← دعاه ${esc(r.referrer_real ?? r.referrer_name ?? r.referrer_id)}` : r.via_link ? " ← رابط دعوة" : "";
    lines.push(`• ${nm}${real}${r.username ? " @" + esc(r.username) : ""} — ${fmtDt(r.ts, ctx.tz).slice(5)}${via}`);
  }
  await ctx.send(m.chat.id, lines.join("\n"));
}

export async function cmdSetName(ctx: Ctx, m: Any, args: string) {
  const [id, ...rest] = args.split(/\s+/);
  if (!/^\d+$/.test(id ?? "") || !rest.length) return ctx.send(m.chat.id, "الاستخدام: /setname id الاسم الحقيقي");
  if (!await ctx.st.getUser(Number(id))) return ctx.send(m.chat.id, "المستخدم غير موجود في سجل البوت.");
  const r = validateRealName(rest.join(" "), await ctx.st.listItems("words"));
  if (!r.ok) return ctx.send(m.chat.id, `❌ ${r.reason}`);
  await ctx.st.acceptName(Number(id), r.name);
  await ctx.st.logSecurity("name_set_by_admin", m.from.id, Number(id), r.name);
  await ctx.send(m.chat.id, `✅ اسم <code>${id}</code> أصبح: <b>${esc(r.name)}</b>`);
}

export async function cmdResetName(ctx: Ctx, m: Any, args: string) {
  if (!/^\d+$/.test(args)) return ctx.send(m.chat.id, "الاستخدام: /resetname id");
  if (!await ctx.st.resetName(Number(args))) return ctx.send(m.chat.id, "المستخدم غير موجود.");
  await ctx.st.logSecurity("name_reset_by_admin", m.from.id, Number(args), "");
  await ctx.try("sendMessage", { chat_id: Number(args), parse_mode: "HTML", text: "⚠️ طلبت الإدارة منك إعادة كتابة اسمك الحقيقي.\n\n" + NAME_PROMPT });
  await ctx.send(m.chat.id, "✅ سيُطلب منه كتابة اسمه الحقيقي قبل استخدام البوت.");
}

// ============================ قائمة الأسماء المرقّمة (جاهزة للنشر) ============================
const PUBLISH_KB = { inline_keyboard: [[{ text: "📢 نشر في القناة", callback_data: "pubnames" }]] };
const nameKb = (uid: number) => ({ inline_keyboard: [
  [{ text: "📢 نشر في القناة", callback_data: "pubnames" }],
  [{ text: "🏁 ابدأ العدّ من هنا", callback_data: `from:${uid}` }],
] });

/** الجولة الحالية: من أين يبدأ العدّ وبأي رقم. */
function roundOf(ctx: Ctx) {
  return {
    ts: Number(ctx.get("names_from_ts", "0")) || 0,
    uid: Number(ctx.get("names_from_uid", "0")) || 0,
    start: Math.max(1, Number(ctx.get("names_start", "1")) || 1),
  };
}

/** المسجّلون في الجولة الحالية بترتيب التسجيل، دون المشرفين، مع رقم تسلسلي يبدأ من رقم الإدارة. */
export async function numberedNames(ctx: Ctx) {
  const r = roundOf(ctx);
  const rows = (await ctx.st.namedUsers())
    .filter((x) => !ctx.isAdmin(x.user_id))
    .filter((x) => {
      const t = Number(x.name_at ?? 0);
      return t > r.ts || (t === r.ts && Number(x.user_id) >= r.uid);
    });
  return rows.map((x, i) => ({ n: r.start + i, uid: x.user_id as number, name: String(x.real_name) }));
}

/** يبدأ جولة جديدة: من طالب محدد (شاملاً له) أو من الآن، وبالرقم المطلوب. */
async function setRound(ctx: Ctx, ts: number, uid: number, start: number) {
  await ctx.set("names_from_ts", ts);
  await ctx.set("names_from_uid", uid);
  await ctx.set("names_start", start);
  await ctx.set("names_sent_upto", start - 1);
}

/** رسالة نظيفة لكل مسجّل جديد: «12. الاسم» فقط. */
async function notifyName(ctx: Ctx, uid: number) {
  const me = (await numberedNames(ctx)).find((x) => x.uid === uid);
  if (!me) return;
  for (const a of ctx.admins) {
    await ctx.try("sendMessage", { chat_id: a, text: `${me.n}. ${me.name}`, reply_markup: nameKb(uid) });
  }
}

const ROUND_HELP = `استخدام /startfrom:
/startfrom — جولة جديدة من الآن، الترقيم من 1
/startfrom 51 — من الآن، الترقيم يبدأ من 51
/startfrom @user — ابدأ من هذا الطالب (شاملاً له) برقم 1
/startfrom 123456789 40 — ابدأ من الطالب صاحب المعرّف برقم 40
/startfrom #7 — ابدأ من الاسم رقم 7 في القائمة الحالية
/startfrom all — إلغاء الجولة وعرض كل المسجّلين من 1
/round — عرض الجولة الحالية`;

async function roundSummary(ctx: Ctx) {
  const r = roundOf(ctx);
  const list = await numberedNames(ctx);
  const first = list[0];
  const head = !r.ts && !r.uid ? "كل المسجّلين (بلا جولة)"
    : first && first.uid === r.uid ? `من الطالب: ${first.name}`
    : `من: ${fmtDt(r.ts, ctx.tz)}`;
  return `🏁 الجولة الحالية\n• البداية: ${head}\n• أول رقم: ${r.start}\n• عدد الأسماء: ${list.length}` +
    (list.length ? `\n• آخر رقم: ${list[list.length - 1].n}` : "");
}

/** /startfrom [طالب|#ترتيب|الآن] [رقم البداية] */
export async function cmdStartFrom(ctx: Ctx, m: Any, args: string) {
  const parts = args.trim().split(/\s+/).filter(Boolean);
  const reply = (t: string) => ctx.send(m.chat.id, t);
  if (parts[0] && /^(help|مساعدة|\?)$/i.test(parts[0])) return reply(ROUND_HELP);
  if (parts[0] && /^(all|الكل|reset)$/i.test(parts[0])) {
    await setRound(ctx, 0, 0, 1);
    await reply("✅ أُلغيت الجولة: القائمة تعرض كل المسجّلين بدءاً من 1.");
    return reply(await roundSummary(ctx));
  }
  const num = (s?: string) => (s && /^\d+$/.test(s) ? Number(s) : NaN);
  let ts = now(), uid = 0, start = 1;
  let who = "";
  const a = parts[0];
  if (!a) { /* من الآن برقم 1 */ }
  else if (/^#\d+$/.test(a)) {
    const k = Number(a.slice(1));
    const cur = await numberedNames(ctx);
    const hit = cur.find((x) => x.n === k);
    if (!hit) return reply(`لا يوجد اسم بالرقم ${k} في القائمة الحالية.`);
    uid = hit.uid; who = hit.name;
  } else if (a.startsWith("@") || num(a) >= 100000) {
    const row = a.startsWith("@")
      ? await ctx.st.one("select * from shadow.users where lower(username)=lower($1)", [a.slice(1)])
      : await ctx.st.getUser(num(a));
    if (!row) return reply("لم أجد هذا الطالب في البوت.");
    if (!row.real_name) return reply("هذا الطالب لم يسجّل اسمه الحقيقي بعد.");
    uid = Number(row.user_id); who = String(row.real_name);
  } else if (!isNaN(num(a))) {
    start = num(a);
  } else return reply(ROUND_HELP);
  if (uid) {
    const row = (await ctx.st.namedUsers()).find((x) => Number(x.user_id) === uid);
    if (!row) return reply("هذا الطالب غير موجود في قائمة الأسماء.");
    ts = Number(row.name_at ?? 0);
    if (!isNaN(num(parts[1]))) start = num(parts[1]);
  }
  if (!uid) {
    // «من الآن»: استبعد من سجّل في نفس الثانية قبل الأمر
    const same = (await ctx.st.namedUsers()).filter((x) => Number(x.name_at ?? 0) >= ts);
    if (same.length) uid = Math.max(...same.map((x) => Number(x.user_id))) + 1;
  }
  if (start < 1 || start > 1_000_000) return reply("رقم البداية غير صالح.");
  await setRound(ctx, ts, uid, start);
  await ctx.st.logSecurity("names_round", m.from.id, who ? uid : null, `start=${start}`);
  await reply(who ? `✅ بدأت جولة جديدة من الطالب «${who}» برقم ${start}.`
    : `✅ بدأت جولة جديدة من الآن. أول طالب يسجّل سيأخذ الرقم ${start}.`);
  return reply(await roundSummary(ctx));
}

export async function cmdRound(ctx: Ctx, m: Any) {
  return ctx.send(m.chat.id, (await roundSummary(ctx)) + "\n\nللتغيير: /startfrom help");
}

/** زر «ابدأ العدّ من هنا» تحت إشعار الطالب. */
export async function cbStartFrom(ctx: Ctx, q: Any, uid: number) {
  const ans = (text: string) => ctx.try("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: true });
  if (!ctx.isAdmin(q.from.id)) return ans("للإدارة فقط.");
  const row = (await ctx.st.namedUsers()).find((x) => Number(x.user_id) === uid);
  if (!row) return ans("هذا الطالب لم يعد في القائمة.");
  await setRound(ctx, Number(row.name_at ?? 0), uid, 1);
  await ctx.st.logSecurity("names_round", q.from.id, uid, "start=1 (button)");
  const text = `1. ${row.real_name}`;
  await ctx.try("editMessageText", { chat_id: q.message.chat.id, message_id: q.message.message_id, text,
    reply_markup: PUBLISH_KB });
  await ctx.send(q.message.chat.id, `✅ بدأت جولة جديدة من «${row.real_name}» برقم 1.\nلتغيير رقم البداية: /startfrom ${uid} 50`);
  return ans("✅ بدأ العدّ من هذا الطالب برقم 1");
}

/** يقسّم الأسطر إلى رسائل لا تتجاوز حد تيليجرام. */
export function chunkLines(lines: string[], max = 3800): string[] {
  const out: string[] = [];
  let cur = "";
  for (const l of lines) {
    if (cur && cur.length + l.length + 1 > max) {
      out.push(cur);
      cur = "";
    }
    cur += (cur ? "\n" : "") + l;
  }
  if (cur) out.push(cur);
  return out;
}

/** /names: القائمة كاملة. /names new: الجديد فقط منذ آخر قائمة. */
export async function cmdNames(ctx: Ctx, m: Any, args: string) {
  const all = await numberedNames(ctx);
  const onlyNew = /^(new|جديد|الجديد)$/i.test(args.trim());
  const from = onlyNew ? Number(ctx.get("names_sent_upto", "0")) : 0;
  const list = all.filter((x) => x.n > from);
  if (!list.length) {
    return ctx.send(m.chat.id, onlyNew ? "لا توجد أسماء جديدة منذ آخر قائمة." : "لم يسجّل أحد اسمه بعد.");
  }
  for (const part of chunkLines(list.map((x) => `${x.n}. ${x.name}`))) {
    await ctx.call("sendMessage", { chat_id: m.chat.id, text: part, reply_markup: PUBLISH_KB });
  }
  await ctx.set("names_sent_upto", all.length);
}

/** زر «نشر في القناة»: ينشر نص الرسالة كما هو (للمشرفين فقط). */
export async function cbPublishNames(ctx: Ctx, q: Any) {
  const ans = (text: string) => ctx.try("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: true });
  if (!ctx.isAdmin(q.from.id)) return ans("للإدارة فقط.");
  if (!ctx.channelId) return ans("الظل غير مرتبط بقناة.");
  const text: string = q.message?.text ?? "";
  if (!text) return ans("لا يوجد نص.");
  await ctx.call("sendMessage", { chat_id: ctx.channelId, text });
  await ctx.try("editMessageReplyMarkup", { chat_id: q.message.chat.id, message_id: q.message.message_id,
    reply_markup: { inline_keyboard: [[{ text: "✅ نُشرت في القناة", callback_data: "noop" }]] } });
  await ctx.st.logSecurity("names_published", q.from.id, null, `${text.split("\n").length} lines`);
  return ans("✅ نُشرت في القناة");
}
