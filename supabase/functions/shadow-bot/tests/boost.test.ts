import { assert, assertEquals } from "@std/assert";
import { scoreBoost } from "../boost.ts";
import { handleUpdate } from "../router.ts";
import { CH, mk, msg, OWNER, upd } from "./helpers.ts";

const T0 = 1_800_000_000;
const H = 3600;

// ---------------- الحكم الخالص ----------------
Deno.test("منشور طبيعي: تفاعلات متدرجة ومتنوعة ← طبيعي", () => {
  const r = scoreBoost({
    total: 40, reactions: { "❤": 18, "👍": 12, "🔥": 10 }, postDate: T0, baseline: 30, members: 700,
    log: [{ ts: T0 + 600, total: 10 }, { ts: T0 + 1800, total: 22 }, { ts: T0 + 2 * H, total: 33 }, { ts: T0 + 5 * H, total: 40 }],
  });
  assertEquals(r.level, 0);
  assertEquals(r.reasons, []);
});

Deno.test("عدد صغير لا يُحكم عليه", () => {
  const r = scoreBoost({ total: 15, reactions: { "👍": 15 }, postDate: T0, baseline: 1, members: 20, log: [{ ts: T0 + 10, total: 15 }] });
  assertEquals(r.level, 0);
});

Deno.test("رشق كلاسيكي: 400 👍 في دقيقتين على قناة 700 مشترك ← رشق مرجّح", () => {
  const r = scoreBoost({
    total: 420, reactions: { "👍": 410, "❤": 10 }, postDate: T0, baseline: 30, members: 700,
    log: [{ ts: T0 + 600, total: 15 }, { ts: T0 + 700, total: 20 }, { ts: T0 + 760, total: 420 }],
  });
  assertEquals(r.level, 2);
  assertEquals(r.score, 100);
  assertEquals(r.burst5, 405);
  assert(r.reasons.some((x) => x.includes("5 دقائق")));
  assert(r.reasons.some((x) => x.includes("المشتركين")));
  assert(r.reasons.some((x) => x.includes("نفس الإيموجي")));
});

Deno.test("رشق متأخر: منشور عمره يوم يقفز فجأة", () => {
  const r = scoreBoost({
    total: 90, reactions: { "❤": 50, "🔥": 40 }, postDate: T0, baseline: 25, members: 700,
    log: [{ ts: T0 + H, total: 20 }, { ts: T0 + 3 * H, total: 28 }, { ts: T0 + 24 * H, total: 30 }, { ts: T0 + 24 * H + 900, total: 90 }],
  });
  assert(r.lateBurst >= 60);
  assert(r.reasons.some((x) => x.includes("6 ساعات")));
  assert(r.level >= 1);
});

Deno.test("بداية سريعة طبيعية بعد النشر لا تكفي وحدها للاتهام", () => {
  const r = scoreBoost({
    total: 45, reactions: { "❤": 20, "👍": 15, "🔥": 10 }, postDate: T0, baseline: 35, members: 700,
    log: [{ ts: T0 + 240, total: 25 }, { ts: T0 + H, total: 45 }],
  });
  assertEquals(r.level, 0);
});

// ---------------- التكامل مع البوت ----------------
const rc = (id: number, date: number, reactions: [string, number][]) =>
  upd({ message_reaction_count: { chat: CH, message_id: id, date,
    reactions: reactions.map(([e, n]) => ({ type: { type: "emoji", emoji: e }, total_count: n })) } });

Deno.test("الظل يكتشف الرشق تلقائياً وينبّه الإدارة مرة واحدة لكل مستوى، و/fake و/fakescan", async () => {
  const t = await mk();
  t.tg.responses.getChatMemberCount = 700;
  const now = Math.floor(Date.now() / 1000);
  // منشورات سابقة طبيعية تشكّل «المعتاد»
  for (let i = 1; i <= 5; i++) {
    await handleUpdate(await t.reload(), upd({ channel_post: { chat: CH, message_id: i, date: now - 10 * H, text: "درس " + i } }));
    await handleUpdate(await t.reload(), rc(i, now - 9 * H, [["❤", 15], ["👍", 10]]));
  }
  await handleUpdate(await t.reload(), upd({ channel_post: { chat: CH, message_id: 10, date: now - 600, text: "منشور جديد" } }));
  await handleUpdate(await t.reload(), rc(10, now - 500, [["❤", 8], ["👍", 4]]));
  const alerts = () => t.tg.sent().filter((s) => s.chat_id === OWNER && String(s.text).includes("تنبيه رشق"));
  assertEquals(alerts().length, 0);
  await handleUpdate(await t.reload(), rc(10, now - 400, [["❤", 8], ["👍", 404]]));
  await handleUpdate(await t.reload(), rc(10, now - 300, [["❤", 8], ["👍", 450]]));
  assertEquals(alerts().length, 1);
  assert(alerts()[0].text.includes("رشق مرجّح"));
  // منشور سابق طبيعي لم يُنبَّه عليه
  assertEquals((await t.st.getPost(3))!.boost_score, 0);

  const O = { id: OWNER, type: "private" };
  await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, "/fake https://t.me/chan/10") }));
  assert(t.tg.sent().at(-1)!.text.includes("درجة الشك 100/100"));
  await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, "/fake 3") }));
  assert(t.tg.sent().at(-1)!.text.includes("🟢 طبيعي"));
  await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, "/fakescan 7") }));
  const scan = t.tg.sent().at(-1)!.text;
  assert(scan.includes("فُحص 6 منشوراً") && scan.includes("#10"));
  assert(!scan.includes("#3<"));

  // الإيقاف
  await handleUpdate(await t.reload(), upd({ message: msg(O, OWNER, "/toggle boost_detect") }));
  await handleUpdate(await t.reload(), upd({ channel_post: { chat: CH, message_id: 11, date: now - 60, text: "x" } }));
  await handleUpdate(await t.reload(), rc(11, now - 30, [["👍", 500]]));
  assertEquals(alerts().length, 1);
});
