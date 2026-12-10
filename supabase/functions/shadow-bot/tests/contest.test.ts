import { assert, assertEquals } from "@std/assert";
import * as C from "../contest.ts";
import { pickWinners } from "../db.ts";
import * as G from "../guard.ts";
import { handleUpdate } from "../router.ts";
import { now } from "../util.ts";
import { CH, cm, link, member, mk, msg, OWNER, upd } from "./helpers.ts";

async function withUsers() {
  const t = await mk();
  for (const id of [10, 20, 30]) await t.st.upsertUser(id, `u${id}`, `User ${id}`);
  return t;
}
const old = () => now() - 48 * 3600;

Deno.test("انضمام ثم مغادرة ثم عودة عبر مُحيل آخر: يبقى المُحيل الأول", async () => {
  const { ctx, st, tg } = await withUsers();
  await G.onChatMember(ctx, cm(CH, 100, member(100, "left"), member(100), link("r10")));
  assertEquals((await st.referralRows())[0].referrer_id, 10);
  await G.onChatMember(ctx, cm(CH, 100, member(100), member(100, "left")));
  assertEquals((await st.referralRows())[0].active, false);
  await G.onChatMember(ctx, cm(CH, 100, member(100, "left"), member(100), link("r20")));
  const rows = await st.referralRows();
  assertEquals([rows.length, rows[0].referrer_id, rows[0].active], [1, 10, true]);
  const notes = tg.sent().filter((s) => s.chat_id === 10).map((s) => s.text);
  assert(notes[0].includes("انضم") && notes[1].includes("هرب"));
});

Deno.test("دعوة النفس، ومُحيل غير مسجل، وبلا رابط: لا تُحتسب", async () => {
  const { ctx, st } = await withUsers();
  await G.onChatMember(ctx, cm(CH, 10, member(10, "left"), member(10), link("r10")));
  await G.onChatMember(ctx, cm(CH, 101, member(101, "left"), member(101), link("r777")));
  await G.onChatMember(ctx, cm(CH, 102, member(102, "left"), member(102)));
  assertEquals(await st.referralRows(), []);
});

Deno.test("مدة البقاء الدنيا والترتيب", async () => {
  const { st } = await withUsers();
  await st.addReferral(1, "a", null, 10, old());
  await st.addReferral(2, "b", null, 10);
  await st.addReferral(3, "c", null, 20, old());
  await st.markLeft(3);
  const b = await st.scoreboard(10, 24);
  assertEquals(b.map((r) => r.user_id), [10]);
  assertEquals([b[0].valid_inv, b[0].pending_inv, b[0].points], [1, 1, 10]);
  const full = await st.scoreboard(10, 24, 0, true);
  const u20 = full.find((r) => r.user_id === 20)!;
  assertEquals([u20.left_inv, u20.points], [1, 0]);
});

Deno.test("الحضور اليومي والحد اليومي للتعليقات", async () => {
  const { st } = await withUsers();
  assert(await st.doCheckin(10, "2026-01-01", 1));
  assert(!await st.doCheckin(10, "2026-01-01", 1));
  assert(await st.doCheckin(10, "2026-01-02", 1));
  for (let i = 0; i < 5; i++) assert(await st.addActivity(10, "comment", 1, "2026-01-01", 5));
  assert(!await st.addActivity(10, "comment", 1, "2026-01-01", 5));
  assertEquals((await st.scoreboard(10, 24))[0].points, 7);
});

Deno.test("بداية المسابقة تستبعد ما قبلها، والمستبعد يخرج من الترتيب", async () => {
  const { st } = await withUsers();
  await st.addReferral(1, "a", null, 10, now() - 72 * 3600);
  assertEquals(await st.scoreboard(10, 24, now() - 3600), []);
  assertEquals((await st.scoreboard(10, 24)).length, 1);
  await st.setBanned(10, true);
  assertEquals(await st.scoreboard(10, 24), []);
});

Deno.test("طرق السحب", async () => {
  const { st } = await withUsers();
  for (let i = 0; i < 3; i++) await st.addReferral(100 + i, "x", null, 10, old());
  await st.addReferral(200, "y", null, 20, old());
  const b = await st.scoreboard(10, 24);
  assertEquals(pickWinners(b, 1, "top").map((w) => w.user_id), [10]);
  assertEquals(pickWinners(b, 5, "raffle").map((w) => w.user_id).sort(), [10, 20]);
});

Deno.test("التصدير إلى Excel", async () => {
  const { ctx, st } = await withUsers();
  await st.addReferral(1, "اسم عربي", "ar", 10, old());
  const x = C.buildXlsx(ctx, await st.scoreboard(10, 24, 0, true), await st.referralRows(), []);
  assertEquals([x[0], x[1]], [0x50, 0x4b]); // PK = ملف zip صحيح
});

Deno.test("أوامر المشرف: غير المشرف يُتجاهل، والمشرف يبدأ المسابقة", async () => {
  const { st, tg, reload } = await mk();
  const P = { id: 2, type: "private" };
  await handleUpdate(await reload(), upd({ message: msg(P, 2, "/startcontest 24 x") }));
  assertEquals((await st.loadSettings()).get("active"), undefined);
  assert(tg.sent().every((s) => !s.text.includes("بدأت المسابقة")));
  const priv = { id: OWNER, type: "private" };
  await handleUpdate(await reload(), upd({ message: msg(priv, OWNER, "/startcontest 24 آيفون 16") }));
  const s = await st.loadSettings();
  assertEquals([s.get("active"), s.get("prize")], ["1", "آيفون 16"]);
  assertEquals(Number(s.get("end_ts")) - Number(s.get("start_ts")), 24 * 3600);
});

Deno.test("الإرسال الجماعي عبر الطابور", async () => {
  const { ctx, st, tg } = await withUsers();
  await st.addBroadcast("مرحباً", OWNER);
  await C.processBroadcast(ctx, 2);
  assertEquals(tg.sent().filter((s) => s.text === "مرحباً").length, 2);
  await C.processBroadcast(ctx, 2);
  assertEquals(tg.sent().filter((s) => s.text === "مرحباً").length, 3);
  assert(tg.sent().some((s) => s.chat_id === OWNER && s.text.includes("انتهى الإرسال")));
  assertEquals(await st.activeBroadcast(), null);
});

Deno.test("المسابقة تنتهي تلقائياً وتُسحب الجوائز", async () => {
  const { st, tg, reload } = await withUsers();
  await st.addReferral(1, "a", null, 10, old());
  await st.set("active", 1);
  await st.set("start_ts", 0);
  await st.set("end_ts", now() - 1);
  await C.contestTick(await reload());
  assertEquals((await st.loadSettings()).get("active"), "0");
  assertEquals((await st.winners())[0].user_id, 10);
  assert(tg.sent().some((s) => s.chat_id === CH.id && s.text.includes("الفائزون")));
});

Deno.test("إشعار المشرف بكل مستخدم جديد، مرة واحدة فقط، مع المصدر", async () => {
  const { st, tg, reload } = await mk();
  const P = { id: 555, type: "private" };
  const m = (text: string) => ({ ...msg(P, 555, text), from: { id: 555, is_bot: false, first_name: "سالم", username: "salem", language_code: "ar" } });
  await handleUpdate(await reload(), upd({ message: m("/start contest") }));
  assertEquals(tg.sent().filter((s) => s.chat_id === OWNER).length, 0); // لا إشعار قبل كتابة الاسم
  await handleUpdate(await reload(), upd({ message: m("سالم العمري") }));
  const notes = tg.sent().filter((s) => s.chat_id === OWNER && s.text.includes("مستخدم جديد"));
  assertEquals(notes.length, 1);
  assert(tg.sent().some((s) => s.chat_id === OWNER && s.text === "1. سالم العمري"));
  assert(notes[0].text.includes("سالم العمري") && notes[0].text.includes("@salem") && notes[0].text.includes("555") &&
    notes[0].text.includes("إعلان المسابقة"));
  await handleUpdate(await reload(), upd({ message: m("/start") }));
  assertEquals(tg.sent().filter((s) => s.chat_id === OWNER).length, 2); // لا إشعارات إضافية عند الدخول مجدداً
  const u = (await st.getUser(555))!;
  assertEquals([u.lang, u.source], ["ar", "contest"]);
});

Deno.test("إيقاف إشعارات المستخدمين الجدد", async () => {
  const { tg, reload } = await mk({ settings: { tg_notify_users: 0 } });
  await handleUpdate(await reload(), upd({ message: msg({ id: 556, type: "private" }, 556, "/start") }));
  assertEquals(tg.sent().filter((s) => s.chat_id === OWNER).length, 0);
});

Deno.test("المشرف باليوزر: يُثبَّت رقمه عند أول رسالة، ولا يمكن لغيره أخذ اليوزر لاحقاً", async () => {
  const { st, tg, reload } = await mk({ settings: { admin_usernames: "C33ff" } });
  const as = (id: number, username: string, text: string) =>
    ({ ...msg({ id, type: "private" }, id, text), from: { id, is_bot: false, first_name: "X", username } });
  await handleUpdate(await reload(), upd({ message: as(777, "c33ff", "/start") }));
  assert(tg.sent().some((s) => s.chat_id === 777 && s.text.includes("تم تفعيلك مشرفاً")));
  let s = await st.loadSettings();
  assertEquals([s.get("extra_admins"), s.get("admin_usernames")], ["777", ""]);
  assert((await reload()).isAdmin(777));
  // شخص آخر أخذ اليوزر لاحقاً: لا يصبح مشرفاً
  await handleUpdate(await reload(), upd({ message: as(888, "c33ff", "/users") }));
  s = await st.loadSettings();
  assertEquals(s.get("extra_admins"), "777");
  assert(!(await reload()).isAdmin(888));
  // المشرف المثبّت يرى قائمة المستخدمين ويصله إشعار الجدد
  await handleUpdate(await reload(), upd({ message: msg({ id: 999, type: "private" }, 999, "/start") }));
  await handleUpdate(await reload(), upd({ message: msg({ id: 999, type: "private" }, 999, "خالد سعيد") }));
  assert(tg.sent().some((x) => x.chat_id === 777 && x.text.includes("مستخدم جديد") && x.text.includes("خالد سعيد")));
  await handleUpdate(await reload(), upd({ message: as(777, "c33ff", "/users") }));
  assert(tg.sent().some((x) => x.chat_id === 777 && x.text.includes("مستخدمو البوت") && x.text.includes("999")));
});

Deno.test("/whois و /users_export", async () => {
  const { tg, reload } = await mk();
  await handleUpdate(await reload(), upd({ message: msg({ id: 321, type: "private" }, 321, "/start") }));
  const O = { id: OWNER, type: "private" };
  await handleUpdate(await reload(), upd({ message: msg(O, OWNER, "/whois 321") }));
  assert(tg.sent().some((x) => x.chat_id === OWNER && x.text.includes("أول دخول")));
  await handleUpdate(await reload(), upd({ message: msg(O, OWNER, "/users_export") }));
  assert(tg.named("sendDocument")[0].filename.startsWith("users_"));
});

Deno.test("يوزر المالك في قائمة الانتظار يُحذف عند رسالته ولا يبقى ثغرة", async () => {
  const { st, reload } = await mk({ settings: { admin_usernames: "c33ff" } });
  await handleUpdate(await reload(), upd({ message: { ...msg({ id: OWNER, type: "private" }, OWNER, "/id"), from: { id: OWNER, is_bot: false, first_name: "O", username: "C33ff" } } }));
  assertEquals((await st.loadSettings()).get("admin_usernames"), "");
});

// ---------------- الاسم الحقيقي الإلزامي ----------------
const P9 = { id: 900, type: "private" };
const say = (text: string) => upd({ message: msg(P9, 900, text) });

Deno.test("لا يستخدم أحد البوت قبل كتابة اسم حقيقي، والأزرار مقفلة", async () => {
  const { st, tg, reload } = await mk();
  await handleUpdate(await reload(), say("/start"));
  assert(tg.sent().at(-1)!.text.includes("اسمك الحقيقي"));
  await handleUpdate(await reload(), say("/top"));
  assert(tg.sent().at(-1)!.text.includes("اسمك الحقيقي"));
  await handleUpdate(await reload(), upd({ callback_query: { id: "q1", from: { id: 900, is_bot: false, first_name: "x" }, data: "top",
    message: { message_id: 1, chat: P9 } } }));
  assert(tg.named("answerCallbackQuery").at(-1)!.text.includes("اسمك الحقيقي"));
  await handleUpdate(await reload(), say("/id"));
  assert(tg.sent().at(-1)!.text.includes("900"));            // /id متاح قبل الاسم
  assertEquals((await st.getUser(900))!.name_state, "awaiting");
});

Deno.test("الاسم المسيء يُرفض ويُسجَّل، والاسم المحترم يُقبل ويفتح القائمة", async () => {
  const { st, tg, reload } = await mk();
  await handleUpdate(await reload(), say("/start"));
  await handleUpdate(await reload(), say("كلب الشوارع"));
  assert(tg.sent().at(-1)!.text.includes("اسم مرفوض") && tg.sent().at(-1)!.text.includes("4 محاولات"));
  assertEquals((await st.securityEvents())[0].kind, "bad_name_attempt");
  await handleUpdate(await reload(), say("علي"));
  assert(tg.sent().at(-1)!.text.includes("كلمتان"));
  await handleUpdate(await reload(), say("علي حسن الحميري"));
  const u = (await st.getUser(900))!;
  assertEquals([u.real_name, u.name_state, u.name_attempts], ["علي حسن الحميري", "ok", 0]);
  assert(tg.sent().some((s) => s.text.includes("سجّل الظل اسمك")));
  assert(tg.sent().at(-1)!.reply_markup?.inline_keyboard);  // القائمة الرئيسية ظهرت
  await handleUpdate(await reload(), say("/top"));
  assert(tg.sent().at(-1)!.text.includes("قائمة الظل"));
});

Deno.test("5 محاولات فاشلة = إيقاف 30 دقيقة", async () => {
  const { st, tg, reload } = await mk();
  await handleUpdate(await reload(), say("/start"));
  for (let i = 0; i < 5; i++) await handleUpdate(await reload(), say("fuck you"));
  assert(tg.sent().at(-1)!.text.includes("أوقفك الظل 30 دقيقة"));
  await handleUpdate(await reload(), say("علي حسن"));
  assert(tg.sent().at(-1)!.text.includes("حاول بعد"));
  assertEquals((await st.getUser(900))!.name_state, "awaiting");
  assert((await st.securityEvents(50)).some((e) => e.kind === "name_locked"));
});

Deno.test("/myname لتغيير الاسم، و/resetname و/setname للمشرف", async () => {
  const { st, tg, reload } = await mk();
  await handleUpdate(await reload(), say("/start"));
  await handleUpdate(await reload(), say("علي حسن"));
  await handleUpdate(await reload(), say("/myname"));
  await handleUpdate(await reload(), say("/top"));                 // أثناء التغيير يبقى البوت متاحاً
  assert(tg.sent().at(-1)!.text.includes("قائمة الظل"));
  await handleUpdate(await reload(), say("علي حسن الحميري"));
  assertEquals((await st.getUser(900))!.real_name, "علي حسن الحميري");
  const O = { id: OWNER, type: "private" };
  await handleUpdate(await reload(), upd({ message: msg(O, OWNER, "/resetname 900") }));
  assertEquals((await st.getUser(900))!.name_state, "pending");
  assert(tg.sent().some((s) => s.chat_id === 900 && s.text.includes("طلبت الإدارة")));
  await handleUpdate(await reload(), upd({ message: msg(O, OWNER, "/setname 900 ابن الكلب") }));
  assert(tg.sent().at(-1)!.text.includes("❌"));
  await handleUpdate(await reload(), upd({ message: msg(O, OWNER, "/setname 900 Ali Hassan") }));
  assertEquals((await st.getUser(900))!.real_name, "Ali Hassan");
});

Deno.test("إلزام الاسم يمكن إيقافه", async () => {
  const { tg, reload } = await mk({ settings: { tg_require_name: 0 } });
  await handleUpdate(await reload(), say("/top"));
  assert(tg.sent().at(-1)!.text.includes("قائمة الظل"));
});

// ---------------- قائمة الأسماء المرقّمة ----------------
async function register(t: Awaited<ReturnType<typeof mk>>, id: number, name: string) {
  const P = { id, type: "private" };
  await handleUpdate(await t.reload(), upd({ message: msg(P, id, "/start") }));
  await handleUpdate(await t.reload(), upd({ message: msg(P, id, name) }));
}

Deno.test("كل مسجّل جديد يصل للمالك كسطر نظيف «رقم. الاسم» مع زر النشر", async () => {
  const t = await mk();
  await register(t, 501, "محمد أحمد العلي");
  await register(t, 502, "Sara Hassan");
  const clean = t.tg.sent().filter((s) => s.chat_id === OWNER && /^\d+\. /.test(s.text)).map((s) => s.text);
  assertEquals(clean, ["1. محمد أحمد العلي", "2. Sara Hassan"]);
  const last = t.tg.sent().filter((s) => s.chat_id === OWNER && s.text === "2. Sara Hassan")[0];
  assertEquals(last.reply_markup.inline_keyboard[0][0].callback_data, "pubnames");
  assertEquals(last.parse_mode, undefined);
});

Deno.test("/names كاملة، و/names new الجديد فقط، والترتيب ثابت بعد تغيير الاسم", async () => {
  const t = await mk();
  await register(t, 501, "محمد أحمد");
  await register(t, 502, "علي حسن");
  const O = { id: OWNER, type: "private" };
  const names = async (a = "") => {
    await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, ("/names " + a).trim()) }));
    return t.tg.sent().at(-1)!.text;
  };
  assertEquals(await names(), "1. محمد أحمد\n2. علي حسن");
  assertEquals(await names("new"), "لا توجد أسماء جديدة منذ آخر قائمة.");
  await register(t, 503, "خالد سعيد");
  assertEquals(await names("new"), "3. خالد سعيد");
  // تغيير الاسم لا يغيّر الرقم
  await handleUpdate(await t.reload(), upd({ message: msg({ id: 501, type: "private" }, 501, "/myname") }));
  await handleUpdate(await t.reload(), upd({ message: msg({ id: 501, type: "private" }, 501, "محمد أحمد العلي") }));
  assertEquals(await names(), "1. محمد أحمد العلي\n2. علي حسن\n3. خالد سعيد");
});

Deno.test("زر النشر: ينشر النص في القناة للمشرف فقط", async () => {
  const t = await mk();
  const q = (from: number) => ({ id: "q", from: { id: from, is_bot: false, first_name: "x" }, data: "pubnames",
    message: { message_id: 5, chat: { id: from, type: "private" }, text: "1. محمد أحمد\n2. علي حسن" } });
  await t.st.upsertUser(77, null, "x");
  await t.st.acceptName(77, "سامي علي");
  await handleUpdate(await t.reload(), upd({ callback_query: q(77) }));
  assertEquals(t.tg.sent().filter((s) => s.chat_id === CH.id).length, 0);
  await handleUpdate(await t.reload(), upd({ callback_query: q(OWNER) }));
  const pub = t.tg.sent().filter((s) => s.chat_id === CH.id);
  assertEquals(pub.map((s) => s.text), ["1. محمد أحمد\n2. علي حسن"]);
  assertEquals(t.tg.named("editMessageReplyMarkup")[0].reply_markup.inline_keyboard[0][0].text, "✅ نُشرت في القناة");
});

Deno.test("تقسيم القوائم الطويلة إلى رسائل", async () => {
  const { chunkLines } = await import("../contest.ts");
  const parts = chunkLines(Array.from({ length: 400 }, (_, i) => `${i + 1}. اسم طويل نوعاً ما للاختبار`), 3800);
  assert(parts.length > 1 && parts.every((p) => p.length <= 3800));
  assertEquals(parts.join("\n").split("\n").length, 400);
});

// ---------------- جولات الترقيم ----------------
Deno.test("/startfrom: جولة جديدة من الآن برقم تحدده الإدارة، والقديم لا يتراكم", async () => {
  const t = await mk();
  await register(t, 501, "محمد أحمد");
  await register(t, 502, "علي حسن");
  const O = { id: OWNER, type: "private" };
  const cmd = async (s: string) => {
    await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, s) }));
    return t.tg.sent().filter((x) => x.chat_id === OWNER).map((x) => x.text);
  };
  await cmd("/startfrom 51");
  await register(t, 601, "خالد سعيد");
  await register(t, 602, "Sara Hassan");
  const clean = t.tg.sent().filter((s) => s.chat_id === OWNER && /^\d+\. /.test(s.text)).map((s) => s.text);
  assertEquals(clean.slice(-2), ["51. خالد سعيد", "52. Sara Hassan"]);
  assertEquals((await cmd("/names")).at(-1), "51. خالد سعيد\n52. Sara Hassan");
  assert((await cmd("/round")).at(-1)!.includes("أول رقم: 51"));
  await cmd("/startfrom all");
  assertEquals((await cmd("/names")).at(-1), "1. محمد أحمد\n2. علي حسن\n3. خالد سعيد\n4. Sara Hassan");
});

Deno.test("/startfrom من طالب محدد (بالمعرّف أو #الترتيب) وبالرقم المطلوب", async () => {
  const t = await mk();
  for (const [id, n] of [[700501, "محمد أحمد"], [700502, "علي حسن"], [700503, "خالد سعيد"]] as const) await register(t, id, n);
  const O = { id: OWNER, type: "private" };
  const cmd = async (s: string) => {
    await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, s) }));
    return t.tg.sent().filter((x) => x.chat_id === OWNER).at(-1)!.text;
  };
  await cmd("/startfrom 700502 10");
  assertEquals(await cmd("/names"), "10. علي حسن\n11. خالد سعيد");
  await cmd("/startfrom #11");
  assertEquals(await cmd("/names"), "1. خالد سعيد");
  assert((await cmd("/startfrom 999999 3")).includes("لم أجد"));
  // غير المشرف لا يستطيع
  await handleUpdate(await t.reload(), upd({ message: msg({ id: 700501, type: "private" }, 700501, "/startfrom all") }));
  assertEquals(await cmd("/names"), "1. خالد سعيد");
});

Deno.test("زر «ابدأ العدّ من هنا» تحت إشعار الطالب (للمشرف فقط)", async () => {
  const t = await mk();
  await register(t, 501, "محمد أحمد");
  await register(t, 502, "علي حسن");
  const note = t.tg.sent().find((s) => s.chat_id === OWNER && s.text === "2. علي حسن")!;
  assertEquals(note.reply_markup.inline_keyboard[1][0].callback_data, "from:502");
  const q = (from: number) => ({ id: "q", from: { id: from, is_bot: false, first_name: "x" }, data: "from:502",
    message: { message_id: 5, chat: { id: from, type: "private" }, text: "2. علي حسن" } });
  await handleUpdate(await t.reload(), upd({ callback_query: q(501) }));
  assertEquals((await t.st.loadSettings()).get("names_from_uid") ?? "", "");
  await handleUpdate(await t.reload(), upd({ callback_query: q(OWNER) }));
  assertEquals(t.tg.named("editMessageText").at(-1)!.text, "1. علي حسن");
  await register(t, 503, "خالد سعيد");
  assert(t.tg.sent().some((s) => s.chat_id === OWNER && s.text === "2. خالد سعيد"));
});

// ---------------- النقاط: منضم = 2، تفاعل = 1، نجمة = 3، مشاهدة = 1 ----------------
Deno.test("القيم الافتراضية: كل منضم بنقطتين", async () => {
  const t = await mk();
  assertEquals(t.ctx.num("p_invite"), 2);
  assertEquals(t.ctx.num("p_star"), 3);
  assertEquals(t.ctx.num("p_view"), 1);
});

Deno.test("التفاعلات: العادي نقطة، والنجمة 3، مرة واحدة لكل رسالة (لا تلاعب بالإزالة والإعادة)", async () => {
  const t = await mk({ settings: { active: 1, start_ts: 1 } });
  await register(t, 501, "محمد أحمد");
  const GRP = { id: -100777, type: "supergroup" };
  const react = (mid: number, oldR: unknown[], newR: unknown[], chat: unknown = GRP) =>
    upd({ message_reaction: { chat, message_id: mid, user: { id: 501, is_bot: false, first_name: "م" }, date: now(),
      old_reaction: oldR, new_reaction: newR } });
  const like = { type: "emoji", emoji: "👍" }, star = { type: "paid" };
  await handleUpdate(await t.reload(), react(1, [], [like]));
  await handleUpdate(await t.reload(), react(1, [like], []));
  await handleUpdate(await t.reload(), react(1, [], [like])); // إعادة: لا تُحتسب
  await handleUpdate(await t.reload(), react(2, [], [like, star]));
  await handleUpdate(await t.reload(), react(3, [], [star], CH)); // نجمة على منشور القناة بهوية معروفة
  const me = (await t.st.scoreboard(2, 24, 0, true)).find((r) => r.user_id === 501)!;
  assertEquals([me.reactions, me.stars, me.points], [2, 2, 2 * 1 + 2 * 3]);
});

Deno.test("زر «👁 شاهدت»: يُضاف للمنشورات أثناء المسابقة، ونقطة واحدة لكل منشور", async () => {
  const t = await mk({ settings: { active: 1, start_ts: 1 } });
  t.tg.responses.getChatMember = { status: "member", user: { id: 501 } };
  await register(t, 501, "محمد أحمد");
  const nowTs = now();
  await handleUpdate(await t.reload(), upd({ channel_post: { chat: CH, message_id: 40, date: nowTs, text: "درس" } }));
  const kb = t.tg.named("editMessageReplyMarkup").at(-1)!;
  assertEquals([kb.message_id, kb.reply_markup.inline_keyboard[0][0].callback_data], [40, "v:40"]);
  const answers = () => t.tg.named("answerCallbackQuery");
  const press = (uid: number) => upd({ callback_query: { id: "q" + uid, from: { id: uid, is_bot: false, first_name: "x" }, data: "v:40",
    message: { message_id: 40, chat: CH } } });
  await handleUpdate(await t.reload(), press(501));
  assert(answers().at(-1)!.text.includes("+1"));
  await handleUpdate(await t.reload(), press(501));
  assert(answers().at(-1)!.text.includes("من قبل"));
  // غير مسجّل: يُفتح له البوت ليسجّل
  await handleUpdate(await t.reload(), press(777));
  assert(String(answers().at(-1)!.url).includes("?start=view"));
  const me = (await t.st.scoreboard(2, 24, 0, true)).find((r) => r.user_id === 501)!;
  assertEquals([me.views, me.points], [1, 1]);
  // خارج المسابقة لا يُضاف الزر
  await t.st.set("active", 0);
  const before = t.tg.named("editMessageReplyMarkup").length;
  await handleUpdate(await t.reload(), upd({ channel_post: { chat: CH, message_id: 41, date: nowTs, text: "x" } }));
  assertEquals(t.tg.named("editMessageReplyMarkup").length, before);
});
