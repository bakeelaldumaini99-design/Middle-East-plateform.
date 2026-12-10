// كشف الرشق: يحلّل تفاعلات منشورات القناة ويحكم هل هي طبيعية أم مرشوقة.
// المتاح للبوت: عدد كل تفاعل وتوقيت وصوله، وعدد المشتركين، وسجل المنشورات السابقة.
// غير المتاح: هوية المتفاعلين (مجهولة في القنوات) وعدد المشاهدات.
import { Ctx } from "./ctx.ts";
import { esc, fmtDt, now } from "./util.ts";

// deno-lint-ignore no-explicit-any
type Any = any;

export interface BoostInput {
  total: number;
  reactions: Record<string, number>;
  postDate: number;
  log: { ts: number; total: number }[]; // لقطات العدد عبر الزمن
  baseline: number; // وسيط تفاعلات آخر المنشورات
  members: number; // عدد المشتركين (0 = غير معروف)
}

export interface BoostResult {
  score: number;
  level: 0 | 1 | 2; // 0 طبيعي، 1 مشبوه، 2 رشق مرجّح
  reasons: string[];
  burst5: number; // أكبر زيادة خلال 5 دقائق
  lateBurst: number; // أكبر زيادة خلال 30 دقيقة بعد مرور 6 ساعات على النشر
}

export const LEVELS = ["🟢 طبيعي", "🟡 مشبوه", "🔴 رشق مرجّح"];
const MIN_TOTAL = 20; // تحت هذا العدد لا معنى للحكم

/** أكبر زيادة في العدد خلال نافذة زمنية، مع شرط اختياري على عمر المنشور. */
function maxGain(points: { ts: number; total: number }[], win: number, minAge = 0, postDate = 0) {
  let best = 0;
  for (let j = 0; j < points.length; j++) {
    if (points[j].ts - postDate < minAge) continue;
    for (let i = 0; i < j; i++) {
      if (points[j].ts - points[i].ts > win) continue;
      if (minAge && points[i].ts - postDate < minAge - win) continue;
      best = Math.max(best, points[j].total - points[i].total);
    }
  }
  return best;
}

/** الحكم الخالص (بلا قاعدة بيانات): درجة من 100 وأسباب مفهومة. */
export function scoreBoost(x: BoostInput): BoostResult {
  const pts = [{ ts: x.postDate, total: 0 }, ...[...x.log].sort((a, b) => a.ts - b.ts)];
  const burst5 = maxGain(pts, 300);
  const lateBurst = maxGain(pts, 1800, 6 * 3600, x.postDate);
  const res: BoostResult = { score: 0, level: 0, reasons: [], burst5, lateBurst };
  if (x.total < MIN_TOTAL) return res;
  const add = (w: number, why: string) => {
    res.score += w;
    res.reasons.push(why);
  };
  const base = Math.max(x.baseline, 3);

  // 1) انفجار سريع: تفاعلات كثيرة في دقائق قليلة مقارنةً بالمعتاد
  if (burst5 >= Math.max(30, base * 4)) add(35, `⚡ ${burst5} تفاعل خلال 5 دقائق (المعتاد لمنشور كامل ≈ ${Math.round(x.baseline)})`);
  else if (burst5 >= Math.max(20, base * 2)) add(15, `⚡ ${burst5} تفاعل خلال 5 دقائق، أسرع من المعتاد`);

  // 2) انفجار متأخر: منشور قديم يقفز فجأة
  if (lateBurst >= Math.max(20, base)) add(30, `⏰ قفزة ${lateBurst} تفاعل في نصف ساعة بعد مرور أكثر من 6 ساعات على النشر`);

  // 3) نسبة التفاعل إلى عدد المشتركين
  if (x.members > 0) {
    const r = x.total / x.members;
    const pct = Math.round(r * 100);
    if (r >= 0.25) add(30, `👥 التفاعلات = ${pct}% من المشتركين (الطبيعي عادة 1–10%)`);
    else if (r >= 0.12) add(15, `👥 التفاعلات = ${pct}% من المشتركين، أعلى من الطبيعي`);
  }

  // 4) المقارنة بمنشورات القناة السابقة
  const mult = x.total / base;
  if (x.baseline >= 1 && mult >= 10) add(25, `📈 أكبر من المعتاد بـ ${Math.round(mult)} مرات`);
  else if (x.baseline >= 1 && mult >= 5) add(15, `📈 أكبر من المعتاد بـ ${Math.round(mult)} مرات`);

  // 5) تفاعل واحد مسيطر: خدمات الرشق ترسل غالباً نفس الإيموجي
  const vals = Object.entries(x.reactions).sort((a, b) => b[1] - a[1]);
  if (vals.length && x.total >= 30) {
    const share = vals[0][1] / x.total;
    if (share >= 0.95) add(15, `🎯 ${Math.round(share * 100)}% من التفاعلات نفس الإيموجي ${vals[0][0]}`);
  }

  // 6) قفزة واحدة ضخمة بين لقطتين متتاليتين
  for (let i = 1; i < pts.length; i++) {
    const jump = pts[i].total - pts[i - 1].total;
    if (jump >= 30 && jump >= x.total * 0.5 && pts[i].ts - pts[i - 1].ts <= 120) {
      add(10, `📦 دفعة واحدة من ${jump} تفاعل دخلت مرة واحدة`);
      break;
    }
  }

  res.score = Math.min(100, res.score);
  res.level = res.score >= 60 ? 2 : res.score >= 30 ? 1 : 0;
  return res;
}

/** عدد المشتركين مع تخزين مؤقت لساعة. */
async function memberCount(ctx: Ctx): Promise<number> {
  const t = now();
  if (t - Number(ctx.get("member_count_ts", "0")) < 3600) return Number(ctx.get("member_count", "0"));
  if (!ctx.channelId) return 0;
  const r = await ctx.try("getChatMemberCount", { chat_id: ctx.channelId });
  if (typeof r !== "number") return Number(ctx.get("member_count", "0"));
  await ctx.set("member_count", r);
  await ctx.set("member_count_ts", t);
  return r;
}

export async function analyzePost(ctx: Ctx, postId: number) {
  const p = await ctx.st.getPost(postId);
  if (!p) return null;
  const [log, baseline, members] = await Promise.all([
    ctx.st.reactionLog(postId), ctx.st.reactionBaseline(postId), memberCount(ctx),
  ]);
  const r = scoreBoost({
    total: p.reaction_total, reactions: p.reactions ?? {}, postDate: Number(p.date), log, baseline, members,
  });
  return { post: p, log, baseline, members, ...r };
}

function postRef(ctx: Ctx, id: number) {
  return ctx.channelUsername ? `<a href="https://t.me/${ctx.channelUsername}/${id}">#${id}</a>` : `#${id}`;
}

function reportText(ctx: Ctx, a: NonNullable<Awaited<ReturnType<typeof analyzePost>>>, title = "🎭 <b>فحص الرشق</b>") {
  const p = a.post;
  const lines = [
    `${title} — منشور ${postRef(ctx, p.post_id)}`,
    esc((p.preview ?? "").slice(0, 60)),
    "",
    `الحكم: <b>${LEVELS[a.level]}</b> — درجة الشك ${a.score}/100`,
    `❤️ التفاعلات: ${p.reaction_total}  |  👥 المشتركون: ${a.members || "؟"}  |  📊 المعتاد: ${Math.round(a.baseline)}`,
  ];
  if (a.reasons.length) lines.push("", "<b>المؤشرات:</b>", ...a.reasons.map((r) => "• " + esc(r)));
  else if (p.reaction_total < MIN_TOTAL) lines.push("", "العدد صغير، لا يكفي للحكم.");
  else lines.push("", "لا توجد مؤشرات رشق.");
  if (a.log.length > 1) {
    const tl = a.log.slice(-6).map((x) => `${fmtDt(x.ts, ctx.tz).slice(11, 16)} → ${x.total}`).join("  ");
    lines.push("", `⏱️ آخر اللقطات: ${tl}`);
  }
  return lines.join("\n");
}

/** يُستدعى مع كل تحديث تفاعلات: يحلّل وينبّه الإدارة عند ارتفاع مستوى الشك. */
export async function checkBoost(ctx: Ctx, postId: number) {
  if (!ctx.on("boost_detect")) return;
  const a = await analyzePost(ctx, postId);
  if (!a) return;
  await ctx.st.setBoost(postId, a.score);
  if (a.level === 0 || a.level <= Number(a.post.boost_alerted ?? 0)) return;
  await ctx.st.setBoostAlerted(postId, a.level);
  await ctx.st.logSecurity("boost_detected", null, postId, `score=${a.score}`);
  await ctx.alert(reportText(ctx, a, "🚨 <b>تنبيه رشق</b>"));
}

/** /fake رقم_المنشور أو رابطه */
export async function cmdFake(ctx: Ctx, m: Any, args: string) {
  const id = args.trim().replace(/\/+$/, "").split("/").pop() ?? "";
  if (!/^\d+$/.test(id)) return ctx.send(m.chat.id, "الاستخدام: /fake رقم_المنشور أو رابطه\nولفحص آخر المنشورات: /fakescan [أيام]");
  const a = await analyzePost(ctx, Number(id));
  if (!a) return ctx.send(m.chat.id, "لا توجد بيانات لهذا المنشور (تُجمع من لحظة إضافة الظل مشرفاً).");
  await ctx.st.setBoost(a.post.post_id, a.score);
  await ctx.send(m.chat.id, reportText(ctx, a));
}

/** /fakescan [أيام]: يفحص منشورات الفترة ويعرض المشبوه منها. */
export async function cmdFakeScan(ctx: Ctx, m: Any, args: string) {
  const days = /^\d+$/.test(args.trim()) ? Math.min(Number(args.trim()), 90) : 7;
  const posts = await ctx.st.postsSince(now() - days * 86400);
  if (!posts.length) return ctx.send(m.chat.id, "لا توجد منشورات مسجّلة في هذه الفترة.");
  const results = [];
  for (const p of posts) {
    const a = await analyzePost(ctx, p.post_id);
    if (!a) continue;
    await ctx.st.setBoost(p.post_id, a.score);
    results.push(a);
  }
  const bad = results.filter((a) => a.level > 0).sort((x, y) => y.score - x.score);
  const lines = [`🎭 <b>فحص الرشق — آخر ${days} يوم</b>`, `فُحص ${results.length} منشوراً.`, ""];
  if (!bad.length) lines.push("✅ لا يوجد منشور مشبوه.");
  for (const a of bad.slice(0, 15)) {
    lines.push(`${LEVELS[a.level].split(" ")[0]} ${postRef(ctx, a.post.post_id)} — ${a.score}/100 — ❤️${a.post.reaction_total}`);
    if (a.reasons[0]) lines.push(`    ${esc(a.reasons[0])}`);
  }
  if (bad.length) lines.push("", "للتفاصيل: /fake رقم_المنشور");
  await ctx.send(m.chat.id, lines.join("\n"));
}
