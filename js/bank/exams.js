/* Registry of exam sessions / papers that bank questions come from.
   kind: 'official'  = paper published as an official CSCA examination paper
         'mock'      = official CSCA mock test
         'recalled'  = questions recalled by candidates after the real exam session
   Each bank question carries src: { k: 'exam', exam: <key>, n: <number in paper> }
   or src: { k: 'trial' } for platform‑written practice questions.            */
window.EXAMS = {
  '2025-12': { kind: 'recalled', date: '2025-12', name: { ar: 'اختبار CSCA — ديسمبر ٢٠٢٥', en: 'CSCA exam — December 2025', zh: 'CSCA 考试 — 2025年12月' },
    note: { ar: 'أسئلة مسترجعة من دورة ديسمبر ٢٠٢٥، أعيدت صياغتها وحُلّت وتُرجمت على المنصة', en: 'Recalled from the December 2025 session; re‑typeset, solved and translated by the platform', zh: '2025年12月考试回忆题，由平台重新排版、解答并翻译' } },
  '2026-01': { kind: 'recalled', date: '2026-01', name: { ar: 'اختبار CSCA — يناير ٢٠٢٦', en: 'CSCA exam — January 2026', zh: 'CSCA 考试 — 2026年1月' },
    note: { ar: 'أسئلة مسترجعة من دورة يناير، أعيدت صياغتها وحُلّت وتُرجمت على المنصة', en: 'Recalled from the January session; re‑typeset, solved and translated by the platform', zh: '1月考试回忆题，由平台重新排版、解答并翻译' } },
  '2026-03': { kind: 'recalled', date: '2026-03-15', name: { ar: 'اختبار CSCA — مارس ٢٠٢٦', en: 'CSCA exam — March 2026', zh: 'CSCA 考试 — 2026年3月' },
    note: { ar: 'أسئلة مسترجعة من دورة ١٥ مارس ٢٠٢٦، أعيدت صياغتها وحُلّت وتُرجمت على المنصة', en: 'Recalled from the 15 March 2026 session; re‑typeset, solved and translated by the platform', zh: '2026年3月15日考试回忆题，由平台重新排版、解答并翻译' } },
  '2026-03-zh-h': { kind: 'official', date: '2026-03-15', name: { ar: 'ورقة رسمية — صيني إنساني ١٥/٠٣/٢٠٢٦', en: 'Official paper — Humanities Chinese 2026‑03‑15', zh: '官方试卷 — 文科中文 2026-03-15' },
    note: { ar: 'الأسئلة الثمانون كاملة من ورقة الاختبار الرسمية، مع شرح عربي وإنجليزي وصيني', en: 'All 80 questions of the official paper, with Arabic, English and Chinese explanations', zh: '官方试卷全部 80 题，附阿、英、中三语解析' } },
  '2026-03-math-mock': { kind: 'mock', date: '2026-03-15', name: { ar: 'نموذج رسمي تجريبي — رياضيات ١٥/٠٣/٢٠٢٦', en: 'Official mock — Mathematics 2026‑03‑15', zh: '官方模拟卷 — 数学 2026-03-15' },
    note: { ar: 'من نموذج CSCA الرسمي للرياضيات (صيني/إنجليزي) مع الإجابات', en: 'From the official CSCA mathematics mock test (Chinese/English) with answers', zh: '选自 CSCA 官方数学模拟卷（中英双语）及答案' } },
  '2026-04-phys': { kind: 'official', date: '2026-04-25', name: { ar: 'ورقة رسمية — فيزياء ٢٥/٠٤/٢٠٢٦', en: 'Official paper — Physics 2026‑04‑25', zh: '官方试卷 — 物理 2026-04-25' },
    note: { ar: 'من ورقة اختبار الفيزياء الرسمية بتاريخ ٢٥ أبريل ٢٠٢٦', en: 'From the official physics examination paper of 25 April 2026', zh: '选自 2026年4月25日物理官方试卷' } },
  '2026-06': { kind: 'recalled', date: '2026-06', name: { ar: 'اختبار CSCA — يونيو ٢٠٢٦', en: 'CSCA exam — June 2026', zh: 'CSCA 考试 — 2026年6月' },
    note: { ar: 'أسئلة مسترجعة من دورة يونيو ٢٠٢٦ (نسخة غير مكتملة)، أعيدت صياغتها وحُلّت وتُرجمت', en: 'Recalled from the June 2026 session (incomplete set); re‑typeset, solved and translated', zh: '2026年6月考试回忆题（不完整），由平台重新排版、解答并翻译' } }
};
window.BANK = window.BANK || [];
window.PASSAGES = window.PASSAGES || {};
