import { assert, assertEquals } from "jsr:@std/assert@1";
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
  assertEquals(tg.sent().length, 0);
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
