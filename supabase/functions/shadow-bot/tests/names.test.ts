import { assert, assertEquals } from "jsr:@std/assert@1";
import { offensiveTerm, validateRealName } from "../names.ts";

const OK = ["محمد أحمد", "بكيل شاجع الدميني", "عبدالله الزبيدي", "حسن علي", "نيكولا حداد", "فاطمة الزهراء", "سالم الكلباني",
  "Mohammed Ali", "Hassan Al-Sayed", "sara o'neil", "عبد الرحمن بن سعيد", "Nicole Smith", "Cassandra Lee", "أسماء عبدالله"];
for (const n of OK) Deno.test(`اسم مقبول: ${n}`, () => assert(validateRealName(n).ok, JSON.stringify(validateRealName(n))));

const BAD: [string, string][] = [
  ["محمد", "كلمتان"], ["ahmed", "كلمتان"], ["علي 123", "أرقام"], ["Ali أحمد", "عربية فقط أو إنجليزية"],
  ["😎 علي", "عربية فقط"], ["علييييي حسن", "مكررة"], ["admin team", "الإدارة"], ["مشرف القناة", "الإدارة"],
  ["ظل الشرق الرسمي", "الإدارة"], ["xzqv ahmed", "حقيقياً"], ["كلب الشوارع", "مسيئة"], ["ابو الشرموط", "مسيئة"],
  ["fuck you", "مسيئة"], ["ahmed sexy", "مسيئة"], ["@ali hassan", "روابط"], ["", "لم تكتب"],
  ["أ ب", "حرفان"], ["مجهول الهوية", "وهمية"], ["Big Ass", "مسيئة"],
];
for (const [n, why] of BAD) {
  Deno.test(`اسم مرفوض: «${n}»`, () => {
    const r = validateRealName(n);
    assert(!r.ok && r.reason.includes(why), JSON.stringify(r));
  });
}

Deno.test("تطبيع الإنجليزية: حروف كبيرة أول كل كلمة", () => {
  assertEquals(validateRealName("  mohammed   ALI ").ok && (validateRealName("mohammed ALI") as { name: string }).name, "Mohammed Ali");
});

Deno.test("كشف التحايل في اسم تيليجرام الظاهر", () => {
  assert(offensiveTerm("ك س م ك 🔥"));
  assert(offensiveTerm("f.u.c.k boy"));
  assert(offensiveTerm("ShIiiT"));
  assert(offensiveTerm("شَرْمُوطَة"));
  assert(offensiveTerm("p0rn star"));
  assertEquals(offensiveTerm("عبدالله الزبيدي"), null);
  assertEquals(offensiveTerm("Hassan 🌙"), null);
  assertEquals(offensiveTerm("Nicole"), null);
  assertEquals(offensiveTerm("كلمة", ["كلمة"]), "كلمه");
});
