import { assert, assertEquals } from "@std/assert";
import { runCron } from "../cron.ts";
import * as G from "../guard.ts";
import { handleUpdate } from "../router.ts";
import { TgError } from "../tg.ts";
import { admin, BOT, CH, cm, GROUP, member, mk, msg, OWNER, upd, user } from "./helpers.ts";

// ---------------- كشف الروابط ----------------
const ALLOWED = new Set(["youtube.com", "chan"]);
const cases: [string, string[]][] = [
  ["ادخل https://spam.xyz/free", ["spam.xyz"]],
  ["قناتي t.me/scamchannel تعالوا", ["scamchannel"]],
  ["شوف www.ads.com", ["ads.com"]],
  ["رابط مسموح https://www.youtube.com/watch?v=1", []],
  ["قناتنا t.me/chan/55", []],
  ["نص عادي بدون روابط. شكراً", []],
  ["اربح bit.ly/abc", ["bit.ly"]],
];
for (const [text, bad] of cases) {
  Deno.test(`كشف الروابط: ${text}`, () => assertEquals(G.badLinks(text, [], ALLOWED), bad));
}
Deno.test("رابط مخفي خلف نص", () => {
  assertEquals(G.badLinks("اضغط", [{ type: "text_link", offset: 0, length: 4, url: "https://evil.io/x" }], new Set()), ["evil.io"]);
});
Deno.test("الكلمات المحظورة", () => assertEquals(G.badWords("اربح الآن CASINO مجاناً", ["casino", "قمار"]), ["casino"]));

Deno.test("نافذة الإغراق المنزلقة", async () => {
  const { st } = await mk();
  const t = 1000;
  const hits = [];
  for (let i = 0; i < 5; i++) hits.push(await st.windowHit("f:x", 10, t + i * 0.1));
  assertEquals(hits, [1, 2, 3, 4, 5]);
  assertEquals(await st.windowHit("f:x", 10, t + 100), 1);
});

// ---------------- مكافحة الانقلاب ----------------
const demoted = (tg: { named: (m: string) => { user_id: number }[] }) => tg.named("promoteChatMember").map((p) => p.user_id);

Deno.test("ترقية من مشرف غير موثوق: يُعزل الاثنان", async () => {
  const { ctx, tg, st } = await mk();
  await G.onChatMember(ctx, cm(CH, 50, member(60), admin(60)));
  assertEquals(demoted(tg), [60, 50]);
  const s = tg.sent()[0];
  assert(s.chat_id === OWNER && s.text.includes("انقلاب"));
  assertEquals((await st.securityEvents())[0].kind, "admin_added");
});

Deno.test("ترقية من المالك: تنبيه فقط", async () => {
  const { ctx, tg } = await mk();
  await G.onChatMember(ctx, cm(CH, OWNER, member(60), admin(60)));
  assertEquals(demoted(tg), []);
  assert(tg.sent()[0].text.includes("أُضيف مشرف"));
});

Deno.test("عزل مشرف بواسطة غير موثوق: يُعزل الفاعل", async () => {
  const { ctx, tg } = await mk();
  await G.onChatMember(ctx, cm(CH, 50, admin(70), member(70)));
  assertEquals(demoted(tg), [50]);
});

Deno.test("الدفاع التلقائي معطّل: تنبيه فقط", async () => {
  const { ctx, tg } = await mk({ settings: { tg_autodefense: 0 } });
  await G.onChatMember(ctx, cm(CH, 50, member(60), admin(60)));
  assertEquals(demoted(tg), []);
  assert(tg.sent().length === 1);
});

Deno.test("كشف التخريب: طرد جماعي سريع", async () => {
  const { ctx, tg } = await mk({ settings: { cfg_nuke_limit: 3 } });
  for (let t = 10; t < 15; t++) await G.onChatMember(ctx, cm(CH, 50, member(t), member(t, "kicked")));
  assertEquals(demoted(tg), [50]);
  assert(tg.sent().some((s) => s.text.includes("تخريب")));
});

Deno.test("تغيير الملكية: تنبيه عاجل وسحب الثقة", async () => {
  const { ctx, tg, st } = await mk();
  await G.onChatMember(ctx, cm(CH, 50, admin(50), member(50, "creator")));
  assert(tg.sent()[0].text.includes("ملكية"));
  assertEquals((await st.loadSettings()).has("owner_id"), false);
});

Deno.test("بدون ADMIN_IDS: المالك موثوق ويصله التنبيه", async () => {
  const { ctx, tg } = await mk({ settings: { owner_id: 7 } });
  await G.onChatMember(ctx, cm(CH, 7, member(60), admin(60)));
  assertEquals(demoted(tg), []);
  assertEquals(tg.sent()[0].chat_id, 7);
});

// ---------------- ربط القناة تلقائياً ----------------
Deno.test("الربط التلقائي: فقط مالك القناة يربط الظل بها", async () => {
  const t = await mk({ bound: false, settings: { bot_id: BOT } });
  const ch = { id: -100555, type: "channel", title: "قناتي", username: "mine" };
  t.tg.responses.getChatAdministrators = [member(5, "creator"), admin(BOT)];
  t.tg.responses.getChat = { ...ch, linked_chat_id: -100666 };
  t.tg.responses.getChatMember = { status: "administrator", can_invite_users: true, can_post_messages: true, can_edit_messages: true,
    can_delete_messages: true, can_change_info: true, can_promote_members: true, can_restrict_members: true };
  // شخص غير المالك يرقّي البوت: لا ربط
  await G.onMyChatMember(await t.reload(), { chat: ch, from: user(6), old_chat_member: member(BOT, "left"), new_chat_member: admin(BOT) });
  assertEquals((await t.st.loadSettings()).has("channel_id"), false);
  // المالك يرقّيه: ربط ومجموعة النقاش تُكتشف تلقائياً
  await G.onMyChatMember(await t.reload(), { chat: ch, from: user(5), old_chat_member: member(BOT, "left"), new_chat_member: admin(BOT) });
  const s = await t.st.loadSettings();
  assertEquals([s.get("channel_id"), s.get("owner_id"), s.get("discussion_id")], ["-100555", "5", "-100666"]);
  assert(t.tg.sent().some((m) => m.chat_id === 5 && m.text.includes("ارتبط بقناتك")));
});

Deno.test("إزالة الظل من القناة: تنبيه عاجل", async () => {
  const { ctx, tg } = await mk();
  await G.onMyChatMember(ctx, { chat: CH, from: user(50), old_chat_member: admin(BOT), new_chat_member: member(BOT, "left") });
  assert(tg.sent()[0].text.includes("فقد الإشراف"));
});

// ---------------- مجموعة النقاش ----------------
Deno.test("رسالة إعلانية تُحذف، ورسالة نظيفة تُحتسب تعليقاً", async () => {
  const { st, tg, reload } = await mk();
  tg.responses.getChatAdministrators = [];
  await st.addPost(55, 0, "منشور");
  await st.mapThread(500, 55);
  const bad = msg(GROUP, 5, "اشترك في t.me/scam_ads الآن");
  await handleUpdate(await reload(), upd({ message: bad }));
  assertEquals(tg.named("deleteMessage")[0].message_id, bad.message_id);
  assertEquals((await st.securityEvents())[0].details, "رابط غير مسموح");
  tg.calls = [];
  await handleUpdate(await reload(), upd({ message: msg(GROUP, 5, "منشور رائع جداً", { reply_to_message: { message_id: 500 } }) }));
  assertEquals(tg.named("deleteMessage").length, 0);
  assertEquals((await st.getPost(55))!.comments, 1);
});

Deno.test("العقوبات المتدرجة: كتم ثم حظر", async () => {
  const { tg, reload } = await mk({ settings: { cfg_strikes_mute: 2, cfg_strikes_ban: 3 } });
  tg.responses.getChatAdministrators = [];
  for (let i = 0; i < 3; i++) await handleUpdate(await reload(), upd({ message: msg(GROUP, 8, "http://spam.xyz") }));
  assertEquals(tg.named("restrictChatMember").length, 1);
  assertEquals(tg.named("banChatMember")[0].user_id, 8);
});

Deno.test("رسالة باسم قناة أخرى: حذف وحظر القناة", async () => {
  const { tg, reload } = await mk();
  await handleUpdate(await reload(), upd({ message: { ...msg(GROUP, 1087968824, "إعلان"), sender_chat: { id: -100999, type: "channel", title: "سبام" } } }));
  assertEquals(tg.named("banChatSenderChat")[0].sender_chat_id, -100999);
});

Deno.test("التحقق من العضو الجديد: كتم، ثم زر، ثم الطرد عند انتهاء المهلة", async () => {
  const { st, tg, reload } = await mk({ settings: { cfg_captcha_seconds: 0 } });
  tg.responses.getChatAdministrators = [];
  await G.onChatMember(await reload(), cm(GROUP, 40, member(40, "left"), member(40)));
  assertEquals(tg.named("restrictChatMember")[0].permissions.can_send_messages, false);
  assert(tg.sent().some((s) => s.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data === "cap:40"));
  await runCron(await reload());
  assertEquals(tg.named("banChatMember")[0].user_id, 40);
  assertEquals(tg.named("unbanChatMember")[0].user_id, 40);
  assertEquals((await st.securityEvents(50)).some((e) => e.kind === "captcha_kick"), true);
});

Deno.test("زر التحقق: لا يضغطه غير صاحبه", async () => {
  const { st, tg, reload } = await mk();
  await st.addCaptcha(GROUP.id, 40, 77, 9999999999);
  const q = (from: number) => ({ id: "q", from: user(from), data: "cap:40", message: { message_id: 77, chat: GROUP } });
  await handleUpdate(await reload(), upd({ callback_query: q(41) }));
  assert(tg.named("answerCallbackQuery")[0].text.includes("ليس لك"));
  await handleUpdate(await reload(), upd({ callback_query: q(40) }));
  assertEquals(tg.named("restrictChatMember")[0].user_id, 40);
  assertEquals(await st.popCaptcha(GROUP.id, 40), null);
});

// ---------------- المنشورات والتقارير ----------------
Deno.test("تفاعلات وتعليقات كل منشور", async () => {
  const { ctx, st } = await mk();
  await st.addPost(55, 0, "منشور");
  await G.onReactionCount(ctx, { chat: CH, message_id: 55, date: 0, reactions: [
    { type: { type: "emoji", emoji: "❤" }, total_count: 7 }, { type: { type: "emoji", emoji: "🔥" }, total_count: 3 }] });
  await st.mapThread(900, 55);
  assertEquals(await st.addComment(900), 55);
  assertEquals(await st.addComment(901), null);
  const p = (await st.getPost(55))!;
  assertEquals([p.reaction_total, p.comments, p.reactions["❤"]], [10, 1, 7]);
});

Deno.test("تنبيه الانضمام غير الطبيعي مرة واحدة في الساعة", async () => {
  const { ctx, tg, st } = await mk({ settings: { cfg_spike_joins: 2 } });
  for (let i = 200; i < 204; i++) await G.onChatMember(ctx, cm(CH, i, member(i, "left"), member(i)));
  assertEquals(await st.countEvents("join", 0), 4);
  assertEquals(tg.sent().filter((s) => s.text.includes("انضمام غير طبيعي")).length, 1);
});

Deno.test("استرجاع اسم القناة وصورتها", async () => {
  const { st, tg, reload } = await mk({ settings: { prot_title: "الشرق الأوسط", prot_desc: "وصف", prot_photo_uid: "P1" } });
  await st.setBlob("prot_photo", new Uint8Array([9]));
  tg.responses.getChat = { ...CH, title: "مخترَق", description: "وصف", photo: { big_file_unique_id: "P2", big_file_id: "x" } };
  await G.restoreInfo(await reload());
  assertEquals(tg.named("setChatTitle")[0].title, "الشرق الأوسط");
  assertEquals(tg.named("setChatPhoto").length, 1);
  assert(tg.sent()[0].text.includes("هوية القناة"));
});

Deno.test("حذف منشور إعلاني مُعدَّل من القناة", async () => {
  const { tg, reload } = await mk({ settings: { tg_channel_ads: 1 } });
  await handleUpdate(await reload(), upd({ edited_channel_post: { message_id: 9, chat: CH, date: 0, text: "اربح t.me/scam", author_signature: "أحمد" } }));
  assertEquals(tg.named("deleteMessage")[0].message_id, 9);
  assert(tg.sent()[0].text.includes("أحمد"));
});

Deno.test("التقرير اليومي", async () => {
  const { st, tg, reload } = await mk({ settings: { members_snapshot: 900 } });
  tg.responses.getChatMemberCount = 1000;
  await st.logSecurity("spam_deleted", 5);
  const txt = await G.buildReport(await reload());
  assert(txt.includes("1000</b> (+100)") && txt.includes("رسائل محذوفة: 1"), txt);
});

Deno.test("/id في الخاص، ووضع الصيانة، ومنع تكرار التحديث", async () => {
  const { st, tg, reload } = await mk({ settings: { tg_maintenance: 1 } });
  const P = { id: 4242, type: "private" };
  await handleUpdate(await reload(), upd({ message: msg(P, 4242, "/id") }));
  assert(tg.sent()[0].text.includes("صيانة"));
  await handleUpdate(await reload(), upd({ message: msg({ id: OWNER, type: "private" }, OWNER, "/id") }));
  assert(tg.sent()[1].text.includes(String(OWNER)));
  assertEquals([await st.seen(77), await st.seen(77)], [false, true]);
});

Deno.test("خطأ من تيليجرام لا يُسقط المعالجة", async () => {
  const { tg, reload } = await mk();
  tg.responses.getChatAdministrators = [];
  tg.responses.deleteMessage = new TgError("message can't be deleted", 400);
  await handleUpdate(await reload(), upd({ message: msg(GROUP, 5, "http://spam.xyz") }));
  assert(tg.sent().some((s) => s.text?.includes("حذف الظل")));
});

Deno.test("الإعداد التلقائي يعمل مرة واحدة، ويعود عند تغيّر التوكن", async () => {
  const { ensureSetup } = await import("../cron.ts");
  const { st, tg, reload } = await mk({ bound: false });
  tg.responses.getMe = { id: BOT, username: "EastShadow_bot" };
  const url = "https://x.supabase.co/functions/v1/shadow-bot";
  assert(await ensureSetup(await reload(), url));
  assertEquals(tg.named("setWebhook")[0].url, url);
  assertEquals(tg.named("setWebhook")[0].secret_token, "s");
  assertEquals(await ensureSetup(await reload(), url), null);
  const ctx2 = await reload();
  ctx2.env.BOT_TOKEN = "new-token";
  assert(await ensureSetup(ctx2, url));
  assertEquals(tg.named("setWebhook").length, 2);
  assertEquals((await st.loadSettings()).get("bot_username"), "EastShadow_bot");
});

Deno.test("/bind: يربط للمالك فقط", async () => {
  const t = await mk({ bound: false, settings: { bot_id: BOT } });
  const ch = { id: -100555, type: "channel", title: "قناتي", username: "mine" };
  t.tg.responses.getChatAdministrators = [member(5, "creator"), admin(BOT)];
  t.tg.responses.getChat = ch;
  t.tg.responses.getChatMember = { status: "administrator" };
  await handleUpdate(await t.reload(), upd({ message: msg({ id: 6, type: "private" }, 6, "/bind @mine") }));
  assertEquals((await t.st.loadSettings()).has("channel_id"), false);
  await handleUpdate(await t.reload(), upd({ message: msg({ id: 5, type: "private" }, 5, "/bind https://t.me/mine") }));
  assertEquals((await t.st.loadSettings()).get("owner_id"), "5");
  assertEquals(t.tg.named("getChatAdministrators")[0].chat_id, "@mine");
});

Deno.test("أسماء المنضمين تُسجَّل، ومن يدخل باسم مسيء يُطرد", async () => {
  const { ctx, st, tg } = await mk();
  const good = { status: "member", user: { id: 301, is_bot: false, first_name: "سارة", last_name: "اليمني", username: "sara_y" } };
  const bad = { status: "member", user: { id: 302, is_bot: false, first_name: "شرموطة", last_name: "🔥" } };
  await G.onChatMember(ctx, { chat: CH, from: good.user, date: 0, old_chat_member: { ...good, status: "left" }, new_chat_member: good });
  await G.onChatMember(ctx, { chat: CH, from: bad.user, date: 0, old_chat_member: { ...bad, status: "left" }, new_chat_member: bad });
  assertEquals(tg.named("banChatMember").map((p) => p.user_id), [302]);
  assertEquals(tg.named("unbanChatMember").map((p) => p.user_id), [302]);  // طرد لا حظر دائم
  const joins = await st.recentJoins();
  assertEquals(joins.map((j) => [j.name, j.username]), [["شرموطة 🔥", null], ["سارة اليمني", "sara_y"]]);
  assert((await st.securityEvents()).some((e) => e.kind === "bad_name_kicked" && e.target_id === 302));
});

Deno.test("/joins يعرض أسماء المنضمين ومن دعاهم", async () => {
  const { st, tg, reload } = await mk();
  await st.upsertUser(10, "u10", "داعي");
  await G.onChatMember(await reload(), cm(CH, 400, member(400, "left"), member(400), { invite_link: "https://t.me/+a", name: "r10" }));
  await handleUpdate(await reload(), upd({ message: msg({ id: OWNER, type: "private" }, OWNER, "/joins") }));
  const t = tg.sent().at(-1)!.text;
  assert(t.includes("U400") && t.includes("دعاه داعي"), t);
});

// ---------------- منع البوتات الأخرى ----------------
const botU = (id: number, username: string) => ({ id, is_bot: true, first_name: username, username });
const botM = (id: number, username: string, status = "member", extra: Record<string, unknown> = {}) =>
  ({ status, user: botU(id, username), ...extra });

Deno.test("بوت يدخل القناة (حتى لو أضافه المالك) يُحظر فوراً وتُنبَّه الإدارة مرة واحدة", async () => {
  const t = await mk();
  const ev = cm(CH, OWNER, botM(500, "SpamBot", "left"), botM(500, "SpamBot", "administrator"));
  await handleUpdate(await t.reload(), upd({ chat_member: ev }));
  await handleUpdate(await t.reload(), upd({ chat_member: ev })); // تحديث مكرر
  assertEquals(t.tg.named("banChatMember").map((p) => [p.chat_id, p.user_id]), [[CH.id, 500], [CH.id, 500]]);
  const alerts = t.tg.sent().filter((s) => s.chat_id === OWNER && s.text.includes("SpamBot"));
  assertEquals(alerts.length, 1);
  assert(alerts[0].text.includes("حُظر بوت"));
  // لا يُعامل كمشرف جديد موثوق
  assert(!t.tg.sent().some((s) => s.text.includes("أُضيف مشرف")));
});

Deno.test("بوت يضيفه عضو للمجموعة يُحظر، والبوت المسموح به يمر، والظل لا يحظر نفسه", async () => {
  const t = await mk();
  t.tg.responses.getChatAdministrators = [admin(OWNER)];
  await handleUpdate(await t.reload(), upd({ message: msg(GROUP, 5, "", { new_chat_members: [botU(501, "AdsBot"), botU(BOT, "EastShadow_bot")] }) }));
  assertEquals(t.tg.named("banChatMember").map((p) => p.user_id), [501]);
  const O = { id: OWNER, type: "private" };
  await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, "/allowbot @GoodHelperBot") }));
  await handleUpdate(await t.reload(), upd({ chat_member: cm(GROUP, OWNER, botM(502, "GoodHelperBot", "left"), botM(502, "GoodHelperBot")) }));
  assertEquals(t.tg.named("banChatMember").length, 1);
  await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, "/disallowbot @goodhelperbot") }));
  await handleUpdate(await t.reload(), upd({ chat_member: cm(GROUP, OWNER, botM(502, "GoodHelperBot", "left"), botM(502, "GoodHelperBot")) }));
  assertEquals(t.tg.named("banChatMember").at(-1)!.user_id, 502);
});

Deno.test("إن تعذّر الحظر (رقّاه المالك) يُطلب إزالته يدوياً؛ وعند إيقاف الميزة لا يُحظر ما يضيفه المالك", async () => {
  const t = await mk();
  t.tg.responses.banChatMember = new TgError("Bad Request: can't remove chat owner or administrator", 400);
  await handleUpdate(await t.reload(), upd({ chat_member: cm(CH, OWNER, botM(600, "XBot", "left"), botM(600, "XBot", "administrator")) }));
  assert(t.tg.sent().some((s) => s.chat_id === OWNER && s.text.includes("أزله يدوياً")));
  const t2 = await mk({ settings: { tg_block_bots: 0 } });
  await handleUpdate(await t2.reload(), upd({ chat_member: cm(CH, OWNER, botM(601, "YBot", "left"), botM(601, "YBot", "administrator")) }));
  assertEquals(t2.tg.named("banChatMember").length, 0);
});

Deno.test("/bots و/kickbots: يعرض البوتات المشرفة ويحظر غير المسموح بها", async () => {
  const t = await mk();
  t.tg.responses.getChatAdministrators = [admin(OWNER, { status: "creator" }), botM(BOT, "EastShadow_bot", "administrator"),
    botM(700, "OldSpamBot", "administrator", { can_be_edited: false })];
  const O = { id: OWNER, type: "private" };
  await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, "/bots") }));
  const txt = t.tg.sent().at(-1)!.text;
  assert(txt.includes("OldSpamBot") && txt.includes("غير مسموح") && txt.includes("الظل"));
  await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, "/kickbots") }));
  assert(t.tg.named("banChatMember").every((p) => p.user_id === 700));
  assert(t.tg.sent().at(-1)!.text.includes("حُظر"));
});
