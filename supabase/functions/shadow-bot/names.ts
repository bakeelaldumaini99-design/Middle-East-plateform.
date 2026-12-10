// 🪪 فحص الأسماء: لا يقبل الظل إلا اسماً حقيقياً محترماً.
// الكلمات أدناه موجودة لغرض الحجب فقط.

/** توحيد الكتابة العربية واللاتينية لكشف التحايل (تشكيل، تطويل، أشكال الألف، أرقام بدل الحروف...). */
export function normalize(s: string): string {
  return (s ?? "")
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "") // التشكيل والتطويل
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/ک/g, "ك").replace(/[یې]/g, "ي").replace(/گ/g, "ك")
    .replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t")
    .replace(/@/g, "a").replace(/\$/g, "s");
}

const collapse = (s: string) => s.replace(/(.)\1+/g, "$1");

/** كلمات تُحجب إن وردت كلمة كاملة (قصيرة أو قد تظهر داخل أسماء سليمة مثل: الزبيدي، حسن، نيكولا). */
const TOKENS = [
  // عربي
  "كس", "كسم", "كسمك", "كسك", "كسها", "طيز", "طيزك", "زب", "زبي", "زبك", "عير", "نيك", "نياك", "انيك", "نيكني", "منيوك",
  "منيوكه", "متناك", "متناكه", "خول", "لوطي", "عرص", "معرص", "ديوث", "زاني", "زانيه", "عاهر", "عاهره", "شرموط", "شرموطه",
  "قحبه", "قحاب", "سكس", "بورن", "جنس", "حمار", "كلب", "كلبه", "حيوان", "حيوانه", "خنزير", "حقير", "حقيره", "وسخ", "وسخه",
  "تافه", "تافهه", "غبي", "غبيه", "اهبل", "هبله", "سفيه", "سفيهه", "خرا", "خرى", "زق", "منيك", "مص", "بزاز", "بز",
  // English
  "fuck", "fucker", "fucking", "shit", "bitch", "whore", "slut", "dick", "cock", "pussy", "cunt", "ass", "asshole", "bastard",
  "porn", "sex", "sexy", "nude", "nudes", "xxx", "nigger", "nigga", "fag", "faggot", "retard", "idiot", "stupid", "boobs",
  "penis", "vagina", "horny", "milf", "hoe",
];
/** مقاطع تُحجب أينما وردت (طويلة وواضحة، لا تظهر في أسماء سليمة). */
const SUBSTRINGS = [
  "شرموط", "قحب", "منيوك", "متناك", "معرص", "ديوث", "عاهر", "سكس", "اباحي", "نيكني", "كسمك", "كسامك", "كساختك",
  "fuck", "shit", "bitch", "porn", "pussy", "cunt", "whore", "slut", "nigg", "faggot", "asshole",
];
/** أسماء تنتحل صفة الإدارة أو وهمية. */
const RESERVED = [
  "admin", "administrator", "owner", "support", "bot", "telegram", "official", "test", "anonymous", "unknown", "null", "name",
  "مشرف", "ادمن", "اداره", "الاداره", "مدير", "المدير", "الدعم", "دعم", "رسمي", "تيليجرام", "تلجرام", "بوت", "مجهول", "تجربه",
  "اختبار", "اسمي", "اسم", "لايوجد",
];
const RESERVED_PHRASES = ["ظل الشرق", "الشرق الاوسط", "مؤسسه الشرق", "الدعم الفني", "لا يوجد", "middle east"];

/** كل الكلمات بعد التوحيد، مع نسخة بدون «ال» التعريف. */
function tokensOf(s: string): string[] {
  const n = normalize(s);
  const toks = n.split(/[^a-zء-ي]+/).filter(Boolean);
  const out = new Set<string>();
  for (const t of toks) {
    for (const v of [t, collapse(t)]) {
      out.add(v);
      if (v.startsWith("ال") && v.length > 3) out.add(v.slice(2));
      if (/^[وب]ال/.test(v) && v.length > 4) out.add(v.slice(3)); // والكلب / بالكلب
    }
  }
  return [...out];
}

const TOKSET = new Set(TOKENS.map(normalize));

/** يرجع الكلمة المسيئة إن وُجدت، وإلا null. يصلح للاسم المكتوب ولاسم تيليجرام الظاهر. */
export function offensiveTerm(text: string, extra: string[] = []): string | null {
  const toks = tokensOf(text);
  const extraSet = new Set(extra.map((w) => normalize(w.trim())).filter(Boolean));
  for (const t of toks) if (TOKSET.has(t) || extraSet.has(t)) return t;
  // نسخة ملتصقة بلا فواصل لكشف «ك س م ك» و«f.u.c.k»
  const glued = normalize(text).replace(/[^a-zء-ي]/g, "");
  for (const g of [glued, collapse(glued)]) {
    for (const s of SUBSTRINGS) if (g.includes(normalize(s))) return s;
  }
  return null;
}

export type NameCheck = { ok: true; name: string } | { ok: false; reason: string };

const AR = /^[ء-يکگیپچ\s]+$/;
const LA = /^[A-Za-z\s'-]+$/;

/** يتحقق أن النص اسم حقيقي محترم: كلمتان إلى أربع، حروف عربية أو إنجليزية فقط، بلا إساءة أو انتحال. */
export function validateRealName(raw: string, extraBad: string[] = []): NameCheck {
  const text = (raw ?? "").replace(/[ً-ٰٟـ]/g, "").replace(/\s+/g, " ").trim();
  if (!text) return { ok: false, reason: "لم تكتب شيئاً." };
  if (text.length > 40) return { ok: false, reason: "الاسم طويل جداً (الحد 40 حرفاً)." };
  if (/[0-9٠-٩]/.test(text)) return { ok: false, reason: "الاسم لا يحتوي أرقاماً." };
  if (/https?:|www\.|t\.me|@|\.(com|net|org)/i.test(text)) return { ok: false, reason: "الاسم لا يحتوي روابط أو معرّفات." };
  const isAr = AR.test(text), isLa = LA.test(text);
  if (!isAr && !isLa) {
    return { ok: false, reason: "اكتب الاسم بحروف عربية فقط أو إنجليزية فقط، بدون رموز أو إيموجي أو خلط بين اللغتين." };
  }
  const words = text.split(" ");
  if (words.length < 2) return { ok: false, reason: "اكتب اسمك الأول واسم العائلة (كلمتان على الأقل)." };
  if (words.length > 4) return { ok: false, reason: "يكفي اسمك الأول واسم العائلة (4 كلمات كحد أقصى)." };
  if (words.some((w) => w.replace(/['-]/g, "").length < 2)) return { ok: false, reason: "كل كلمة في الاسم حرفان على الأقل." };
  if (words.some((w) => w.length > 15)) return { ok: false, reason: "إحدى الكلمات طويلة بشكل غير طبيعي." };
  if (/(.)\1\1/.test(normalize(text))) return { ok: false, reason: "الاسم يحتوي حروفاً مكررة بشكل غير طبيعي." };
  if (isLa && words.some((w) => w.length >= 3 && !/[aeiouy]/i.test(w))) return { ok: false, reason: "هذا لا يبدو اسماً حقيقياً." };
  if (offensiveTerm(text, extraBad)) return { ok: false, reason: "الاسم يحتوي كلمات مسيئة أو غير لائقة." };
  const toks = tokensOf(text), n = normalize(text);
  if (toks.some((t) => RESERVED.map(normalize).includes(t)) || RESERVED_PHRASES.some((p) => n.includes(normalize(p)))) {
    return { ok: false, reason: "لا يُسمح بأسماء تنتحل صفة الإدارة أو أسماء وهمية. اكتب اسمك الحقيقي." };
  }
  const name = isLa ? words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ") : words.join(" ");
  return { ok: true, name };
}
