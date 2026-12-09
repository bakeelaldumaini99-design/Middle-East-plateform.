/* Guide data, part 3: Turkey and Malaysia (universities, scholarships, languages, tests, cities, articles).
   Universities only state facts that are well known (city, public / private); fees appear only where a source was found.
   Websites were written from knowledge and have not been machine-checked. */
(function () {
  'use strict';
  const S = window.MEEP_CATALOG_SEED = window.MEEP_CATALOG_SEED || [];
  const T = (ar, en, zh) => (zh ? { ar, en, zh } : { ar, en });
  const pos = k => S.filter(x => x.kind === k).length;
  const push = (kind, slug, title, summary, o) => S.push(Object.assign({ kind, slug, title, summary, body: null, country: 'CN', city: null, level: null, url: null, tags: [], meta: {}, position: pos(kind) }, o || {}));
  const CAUTION = T('الرقم تقريبي ويختلف حسب البرنامج والسنة، وبعض المصادر غير رسمية. تأكد من موقع الجامعة قبل التقديم.', 'Figures are approximate and vary by programme and year; some sources are unofficial. Confirm on the university site before applying.', '数据为大致范围，因专业和年份而异，部分来源非官方。申请前请以学校官网为准。');
  const www = d => 'https://' + (/^hw\./.test(d) ? '' : 'www.') + d;

  /* ================================================================ Turkey */
  /* slug, English, Arabic, city, city (ar), domain, public | private, technical (name has Technical / Technology) */
  const TR = [
    ['bogazici', 'Boğaziçi University', 'جامعة بوغازيتشي', 'Istanbul', 'إسطنبول', 'boun.edu.tr', 'public', 0],
    ['metu', 'Middle East Technical University (METU)', 'جامعة الشرق الأوسط التقنية', 'Ankara', 'أنقرة', 'metu.edu.tr', 'public', 1],
    ['itu', 'Istanbul Technical University', 'جامعة إسطنبول التقنية', 'Istanbul', 'إسطنبول', 'itu.edu.tr', 'public', 1],
    ['istanbul-u', 'Istanbul University', 'جامعة إسطنبول', 'Istanbul', 'إسطنبول', 'istanbul.edu.tr', 'public', 0],
    ['ankara-u', 'Ankara University', 'جامعة أنقرة', 'Ankara', 'أنقرة', 'ankara.edu.tr', 'public', 0],
    ['hacettepe', 'Hacettepe University', 'جامعة حجت تبه', 'Ankara', 'أنقرة', 'hacettepe.edu.tr', 'public', 0],
    ['gazi', 'Gazi University', 'جامعة غازي', 'Ankara', 'أنقرة', 'gazi.edu.tr', 'public', 0],
    ['yildiz', 'Yıldız Technical University', 'جامعة يلدز التقنية', 'Istanbul', 'إسطنبول', 'yildiz.edu.tr', 'public', 1],
    ['marmara', 'Marmara University', 'جامعة مرمرة', 'Istanbul', 'إسطنبول', 'marmara.edu.tr', 'public', 0],
    ['ege', 'Ege University', 'جامعة إيجه', 'Izmir', 'إزمير', 'ege.edu.tr', 'public', 0],
    ['deu', 'Dokuz Eylül University', 'جامعة دوقوز أيلول', 'Izmir', 'إزمير', 'deu.edu.tr', 'public', 0],
    ['iyte', 'İzmir Institute of Technology', 'معهد إزمير للتكنولوجيا', 'Izmir', 'إزمير', 'iyte.edu.tr', 'public', 1],
    ['ataturk-u', 'Atatürk University', 'جامعة أتاتورك', 'Erzurum', 'أرضروم', 'atauni.edu.tr', 'public', 0],
    ['selcuk', 'Selçuk University', 'جامعة سلجوق', 'Konya', 'قونية', 'selcuk.edu.tr', 'public', 0],
    ['ktu', 'Karadeniz Technical University', 'جامعة كارادنيز التقنية', 'Trabzon', 'طرابزون', 'ktu.edu.tr', 'public', 1],
    ['anadolu', 'Anadolu University', 'جامعة الأناضول', 'Eskişehir', 'إسكي شهير', 'anadolu.edu.tr', 'public', 0],
    ['erciyes', 'Erciyes University', 'جامعة أرجيس', 'Kayseri', 'قيصري', 'erciyes.edu.tr', 'public', 0],
    ['akdeniz', 'Akdeniz University', 'جامعة أكدنيز', 'Antalya', 'أنطاليا', 'akdeniz.edu.tr', 'public', 0],
    ['gtu', 'Gebze Technical University', 'جامعة غيبزه التقنية', 'Gebze (Kocaeli)', 'غيبزه (كوجالي)', 'gtu.edu.tr', 'public', 1],
    ['sakarya', 'Sakarya University', 'جامعة سكاريا', 'Sakarya', 'سكاريا', 'sakarya.edu.tr', 'public', 0],
    ['omu', 'Ondokuz Mayıs University', 'جامعة 19 مايو', 'Samsun', 'سامسون', 'omu.edu.tr', 'public', 0],
    ['uludag', 'Bursa Uludağ University', 'جامعة بورصة أولوداغ', 'Bursa', 'بورصة', 'uludag.edu.tr', 'public', 0],
    ['cukurova', 'Çukurova University', 'جامعة تشوكوروفا', 'Adana', 'أضنة', 'cu.edu.tr', 'public', 0],
    ['aybu', 'Ankara Yıldırım Beyazıt University', 'جامعة أنقرة يلدرم بيازيد', 'Ankara', 'أنقرة', 'aybu.edu.tr', 'public', 0],
    ['koc', 'Koç University', 'جامعة كوتش', 'Istanbul', 'إسطنبول', 'ku.edu.tr', 'private', 0],
    ['sabanci', 'Sabancı University', 'جامعة صبانجي', 'Istanbul', 'إسطنبول', 'sabanciuniv.edu', 'private', 0],
    ['bilkent', 'Bilkent University', 'جامعة بيلكنت', 'Ankara', 'أنقرة', 'bilkent.edu.tr', 'private', 0],
    ['ozyegin', 'Özyeğin University', 'جامعة أوزيغين', 'Istanbul', 'إسطنبول', 'ozyegin.edu.tr', 'private', 0],
    ['bilgi', 'Istanbul Bilgi University', 'جامعة إسطنبول بيلجي', 'Istanbul', 'إسطنبول', 'bilgi.edu.tr', 'private', 0],
    ['kadirhas', 'Kadir Has University', 'جامعة قادر هاس', 'Istanbul', 'إسطنبول', 'khas.edu.tr', 'private', 0],
    ['baskent', 'Başkent University', 'جامعة باشكنت', 'Ankara', 'أنقرة', 'baskent.edu.tr', 'private', 0],
    ['etu', 'TOBB University of Economics and Technology', 'جامعة توب للاقتصاد والتكنولوجيا', 'Ankara', 'أنقرة', 'etu.edu.tr', 'private', 1],
    ['bau', 'Bahçeşehir University', 'جامعة بهتشه شهير', 'Istanbul', 'إسطنبول', 'bau.edu.tr', 'private', 0],
    ['yeditepe', 'Yeditepe University', 'جامعة يديتبه', 'Istanbul', 'إسطنبول', 'yeditepe.edu.tr', 'private', 0]
  ];
  const TR_EXTRA = {
    koc: { scholarships: T('تُقيَّم طلبات كل المرشحين الدوليين الجدد للبكالوريوس تلقائيًا لمنحة رسوم كاملة (100%) أو جزئية (25% أو 50% أو 75%) حسب التفوق، باستثناء الطب.', 'All new international undergraduate candidates are automatically evaluated for full (100%) or partial (25%, 50%, 75%) tuition-only merit scholarships, except Medicine.'), sources: ['https://international.ku.edu.tr/undergraduate-programs/tuition-and-scholarships'], asof: '2026' },
    sabanci: { tuition: T('الدراسات العليا للطلاب الدوليين نحو 24,500 دولار (2026–2027) حسب صفحة الجامعة. البكالوريوس نحو 36,500 دولار سنويًا حسب موقع غير رسمي، مع إعفاءات جدارة 25%–75%.', 'International graduate programmes about USD 24,500 (2026–2027) per the university page. Undergraduate about USD 36,500 a year per an unofficial site, with merit waivers of 25%–75%.'), sources: ['https://sabanciuniv.edu/en/graduate-scholarships'], asof: '2026' },
    bilkent: { tuition: T('نحو 18,400 دولار سنويًا للمقبولين في 2026 (و16,300 لمن قُبلوا قبل 2023) بحسب مصدر عن رسوم الجامعة، مع إعفاءات 20% و40% و60% و80% و100%. تحقق من صفحة الرسوم.', 'About USD 18,400 a year for students admitted in 2026 (16,300 before 2023) according to a source on the university’s fees, with tuition waivers of 20%, 40%, 60%, 80% or 100%. Check the fees page.'), sources: ['https://w3.bilkent.edu.tr/bilkent/other-student-fees'], asof: '2026' },
    ozyegin: { tuition: T('تقريبًا 25,000 دولار سنويًا مع خصومات جدارة تتراوح بين 25% و100% (موقع غير رسمي، لم أتحقق).', 'Roughly USD 25,000 a year with merit discounts of 25%–100% (unofficial site, not verified).'), sources: ['https://www.ozyegin.edu.tr'], asof: '2026 (غير رسمي)' }
  };
  TR.forEach(r => {
    const [slug, en, ar, city, cityAr, domain, kind, tech] = r;
    const pub = kind === 'public';
    const meta = Object.assign({ cityAr, sources: [www(domain)] }, TR_EXTRA[slug] || {});
    if (TR_EXTRA[slug]) meta.caution = CAUTION;
    push('university', slug, T(ar, en), T('جامعة ' + (pub ? 'حكومية' : 'خاصة (وقفية)') + ' في ' + cityAr + '، تركيا.', 'A ' + (pub ? 'public' : 'private (foundation)') + ' university in ' + city + ', Turkey.'),
      { country: 'TR', city, url: www(domain), tags: [pub ? 'حكومية' : 'خاصة'].concat(tech ? ['هندسة وتقنية'] : []), meta });
  });

  const sch = (slug, title, summary, o) => push('scholarship', slug, title, summary, Object.assign({ tags: [] }, o));
  sch('koc-merit', T('منح الجدارة في جامعة كوتش', 'Koç University merit scholarships', '科奇大学优秀奖学金'), T('منحة رسوم كاملة أو جزئية (25% إلى 100%) تُقيَّم تلقائيًا للمرشحين الدوليين الجدد للبكالوريوس باستثناء الطب.', 'Full or partial (25% to 100%) tuition scholarships evaluated automatically for new international undergraduates, except Medicine.'),
    { country: 'TR', city: 'Istanbul', url: 'https://international.ku.edu.tr/undergraduate-programs/tuition-and-scholarships', tags: ['بكالوريوس'], meta: { coverage: T('الرسوم الدراسية فقط.', 'Tuition only.'), asof: '2026', sources: ['https://international.ku.edu.tr/undergraduate-programs/tuition-and-scholarships'], caution: CAUTION } });
  sch('bilkent-merit', T('إعفاءات الرسوم في جامعة بيلكنت', 'Bilkent University tuition waivers', '比尔肯特大学学费减免'), T('إعفاء من الرسوم بنسبة 20% أو 40% أو 60% أو 80% أو 100% للطلاب الدوليين المتفوقين.', 'Tuition waivers of 20%, 40%, 60%, 80% or 100% for outstanding international students.'),
    { country: 'TR', city: 'Ankara', url: 'https://w3.bilkent.edu.tr/bilkent/other-student-fees', tags: ['بكالوريوس'], meta: { asof: '2026', sources: ['https://w3.bilkent.edu.tr/bilkent/other-student-fees'], caution: CAUTION } });

  const lang = (slug, title, summary, o) => push('language', slug, title, summary, o);
  lang('tr-turkish', T('اللغة التركية وسنة TÖMER', 'Turkish language and the TÖMER year', '土耳其语与 TÖMER 语言年'),
    T('للبرامج المدرَّسة بالتركية يُطلب عادة إثبات التركية (TÖMER أو اختبار داخلي)، وقد تضيف بعض الجامعات الحكومية سنة لغة تحضيرية إن كان مستواك أقل من المطلوب. للبرامج بالإنجليزية يُطلب عادة TOEFL أو ما يعادله.', 'Turkish-taught programmes usually ask for proof of Turkish (TÖMER or an internal test), and some state universities add a preparatory language year if your level is below the requirement. English-taught programmes usually ask for TOEFL or similar.'),
    { country: 'TR', url: 'https://turkiyeburslari.gov.tr/tamzamanlibursprogram', tags: ['تركي'], meta: {
      coverage: T('حاملو منحة Türkiye Bursları يبدؤون بسنة لغة تركية ثم يدرسون: البكالوريوس 4–6 سنوات، أو الماجستير سنتين، أو الدكتوراه 4 سنوات. ويُدفع المخصص خلال سنة اللغة والدراسة معًا حسب أحد الأدلة.', 'Türkiye Scholarships holders start with a one-year Turkish course and then study: 4–6 years for a bachelor’s, 2 for a master’s or 4 for a doctorate. The stipend is paid through the language year and the degree, per one guide.'),
      asof: '2026', sources: ['https://turkiyeburslari.gov.tr/tamzamanlibursprogram', 'https://www.timeshighereducation.com/counsellor/admissions-processes-and-funding/guide-applying-university-turkey'], caution: CAUTION } });

  push('test', 'yos', T('اختبار YÖS (تركيا)', 'YÖS (Turkey)', '土耳其 YÖS 考试'), T('اختبار مركزي للطلاب الدوليين لا يشترط التركية. بعض الجامعات الحكومية تقبل SAT بدلًا منه، وصلاحية النتيجة غالبًا سنتان.', 'A central exam for international applicants that does not require Turkish. Some state universities accept SAT scores instead, and results are usually valid for two years.'),
    { country: 'TR', url: 'https://www.timeshighereducation.com/counsellor/admissions-processes-and-funding/guide-applying-university-turkey', tags: ['تركي'], meta: {
      coverage: T('المصادر تختلف في قواعد الجامعات الحكومية والخاصة (ذكر مصدر أنه منذ 2024/25 لا تستخدم الجامعات الحكومية امتحانها الخاص). تحقق من الجامعة التي تستهدفها.', 'Sources differ on state vs foundation university rules (one says that since 2024/25 state universities may not run their own exam). Check the university you target.'),
      asof: '2026', sources: ['https://www.uni2study.com/articles/turkey-yos-exam-rising-tuition-foreign-students'], caution: CAUTION } });

  const dst = (slug, ar, en, sar, sen, country) => push('destination', slug, T(ar, en), T(sar, sen), { country, city: en });
  dst('istanbul', 'إسطنبول', 'Istanbul', 'أكبر مدن تركيا وتمتد بين أوروبا وآسيا، وفيها جامعات مثل بوغازيتشي وإسطنبول التقنية وكوتش.', 'Turkey’s largest city, spanning Europe and Asia, home to Boğaziçi, Istanbul Technical and Koç universities.', 'TR');
  dst('ankara', 'أنقرة', 'Ankara', 'العاصمة، وفيها جامعات مثل الشرق الأوسط التقنية وبيلكنت وحجت تبه.', 'The capital, home to universities such as Middle East Technical, Bilkent and Hacettepe.', 'TR');
  dst('izmir', 'إزمير', 'Izmir', 'مدينة على ساحل إيجه، وفيها جامعة إيجه وجامعة دوقوز أيلول ومعهد إزمير للتكنولوجيا.', 'A city on the Aegean coast, home to Ege University, Dokuz Eylül University and İzmir Institute of Technology.', 'TR');

  const art = (slug, title, summary, body, country, tags) => push('article', slug, title, summary, { body, country, tags });
  art('study-turkey', T('الدراسة في تركيا: خطوات عامة', 'Studying in Turkey: general steps'), T('ما وجدته من معلومات موثقة نسبيًا عن الرسوم والاختبارات واللغة.', 'What I found, with sources, about fees, exams and language.'),
    T('- الجامعات الحكومية تحدد رسوم الطلاب الدوليين كل سنة. ذكرت أدلة ثانوية نحو 250–1,500 دولار سنويًا للبكالوريوس، وهي أرقام غير رسمية وقد تكون قديمة.\n- الجامعات الوقفية (الخاصة) أغلى، لكنها تمنح إعفاءات جدارة قد تصل إلى 100% (مثل كوتش وبيلكنت).\n- قد يُطلب اختبار YÖS أو SAT حسب الجامعة.\n- اللغة: التركية (TÖMER) للبرامج التركية، وTOEFL أو ما يعادله للبرامج الإنجليزية.\n- منحة Türkiye Bursları: نافذة 2026 كانت من 10 يناير إلى 20 فبراير، وتشمل سنة لغة تركية. راجع الموقع الرسمي لدورة 2027.',
      '- State universities set international fees each year. Secondary guides cite roughly USD 250–1,500 a year for bachelor’s programmes; these are unofficial and may be dated.\n- Foundation (private) universities cost more but give merit waivers up to 100% (for example Koç and Bilkent).\n- A YÖS or SAT result may be required depending on the university.\n- Language: Turkish (TÖMER) for Turkish-taught programmes, TOEFL or similar for English-taught ones.\n- Türkiye Scholarships: the 2026 window ran 10 January to 20 February and includes a Turkish language year. Check the official site for 2027.'),
    'TR', ['تركيا']);
  art('study-malaysia', T('الدراسة في ماليزيا: خطوات عامة', 'Studying in Malaysia: general steps'), T('الخيارات والتأشيرة واللغة والمنح بحسب ما وجدته.', 'Options, visa, language and scholarships as I found them.'),
    T('- الخيارات ثلاثة: جامعات حكومية وجامعات خاصة وفروع جامعات أجنبية (موناش ونوتنغهام وهيريوت وات وكيرتن وسوينبرن).\n- تأشيرة الطالب عبر EMGS (بوابة التعليم الماليزية)، وتقبل MUET وIELTS لإثبات الإنجليزية.\n- بعض الجامعات الحكومية تنشر رسوم البرنامج كاملًا لا للسنة (مثل ورقة رسوم جامعة ملايا)، فتحقق من الوحدة قبل المقارنة.\n- منحتا MIS وMTCP تستهدفان الدراسات العليا بحسب المصادر التي وجدتها: MIS للماجستير والدكتوراه، وMTCP للماجستير فقط.',
      '- There are three routes: public universities, private universities and branch campuses of foreign universities (Monash, Nottingham, Heriot-Watt, Curtin, Swinburne).\n- The student pass goes through EMGS (Education Malaysia), which accepts MUET and IELTS as English proof.\n- Some public universities publish the fee for the whole programme rather than per year (for example the University of Malaya fee sheet), so check the unit before comparing.\n- MIS and MTCP target postgraduate study according to the sources I found: MIS for master’s and PhD, MTCP for master’s only.'),
    'MY', ['ماليزيا']);

  /* ================================================================ Malaysia */
  /* slug, English, Arabic, city, city (ar), domain, public | private | branch (+ home country), technical */
  const MY = [
    ['um', 'Universiti Malaya (University of Malaya)', 'جامعة ملايا', 'Kuala Lumpur', 'كوالالمبور', 'um.edu.my', 'public', 0],
    ['ukm', 'Universiti Kebangsaan Malaysia (UKM)', 'الجامعة الوطنية الماليزية', 'Bangi', 'بانغي', 'ukm.my', 'public', 0],
    ['usm', 'Universiti Sains Malaysia (USM)', 'جامعة العلوم الماليزية', 'Penang', 'بينانغ', 'usm.my', 'public', 0],
    ['upm', 'Universiti Putra Malaysia (UPM)', 'جامعة بوترا الماليزية', 'Serdang', 'سيردانغ', 'upm.edu.my', 'public', 0],
    ['utm', 'Universiti Teknologi Malaysia (UTM)', 'جامعة التكنولوجيا الماليزية', 'Johor Bahru', 'جوهور بهرو', 'utm.my', 'public', 1],
    ['uitm', 'Universiti Teknologi MARA (UiTM)', 'جامعة التكنولوجيا مارا', 'Shah Alam', 'شاه عالم', 'uitm.edu.my', 'public', 0],
    ['iium', 'International Islamic University Malaysia (IIUM)', 'الجامعة الإسلامية العالمية بماليزيا', 'Kuala Lumpur (Gombak)', 'كوالالمبور (غومباك)', 'iium.edu.my', 'public', 0],
    ['uum', 'Universiti Utara Malaysia (UUM)', 'جامعة أوتارا الماليزية', 'Sintok', 'سينتوك', 'uum.edu.my', 'public', 0],
    ['ums', 'Universiti Malaysia Sabah (UMS)', 'جامعة ماليزيا صباح', 'Kota Kinabalu', 'كوتا كينابالو', 'ums.edu.my', 'public', 0],
    ['unimas', 'Universiti Malaysia Sarawak (UNIMAS)', 'جامعة ماليزيا سراواك', 'Kota Samarahan', 'كوتا سمارهان', 'unimas.my', 'public', 0],
    ['uthm', 'Universiti Tun Hussein Onn Malaysia (UTHM)', 'جامعة تون حسين أون الماليزية', 'Batu Pahat', 'باتو باهات', 'uthm.edu.my', 'public', 0],
    ['umpsa', 'Universiti Malaysia Pahang Al-Sultan Abdullah (UMPSA)', 'جامعة ماليزيا باهانج السلطان عبد الله', 'Pekan', 'بيكان', 'umpsa.edu.my', 'public', 0],
    ['unimap', 'Universiti Malaysia Perlis (UniMAP)', 'جامعة ماليزيا برليس', 'Arau', 'أراو', 'unimap.edu.my', 'public', 0],
    ['usim', 'Universiti Sains Islam Malaysia (USIM)', 'جامعة العلوم الإسلامية الماليزية', 'Nilai', 'نيلاي', 'usim.edu.my', 'public', 0],
    ['umt', 'Universiti Malaysia Terengganu (UMT)', 'جامعة ماليزيا ترغانو', 'Kuala Nerus', 'كوالا نيروس', 'umt.edu.my', 'public', 0],
    ['utem', 'Universiti Teknikal Malaysia Melaka (UTeM)', 'الجامعة التقنية الماليزية ملقا', 'Melaka', 'ملقا', 'utem.edu.my', 'public', 1],
    ['upsi', 'Universiti Pendidikan Sultan Idris (UPSI)', 'جامعة السلطان إدريس التربوية', 'Tanjong Malim', 'تانجونغ مالم', 'upsi.edu.my', 'public', 0],
    ['utp', 'Universiti Teknologi PETRONAS (UTP)', 'جامعة التكنولوجيا بتروناس', 'Seri Iskandar', 'سيري إسكندر', 'utp.edu.my', 'private', 1],
    ['taylors', "Taylor's University", 'جامعة تايلور', 'Subang Jaya', 'سوبانغ جايا', 'taylors.edu.my', 'private', 0],
    ['sunway', 'Sunway University', 'جامعة صنواي', 'Bandar Sunway', 'بندر صنواي', 'sunway.edu.my', 'private', 0],
    ['monash-my', 'Monash University Malaysia', 'جامعة موناش ماليزيا', 'Bandar Sunway', 'بندر صنواي', 'monash.edu.my', 'branch:AU', 0],
    ['nottingham-my', 'University of Nottingham Malaysia', 'جامعة نوتنغهام ماليزيا', 'Semenyih', 'سيمينيه', 'nottingham.edu.my', 'branch:UK', 0],
    ['hw-my', 'Heriot-Watt University Malaysia', 'جامعة هيريوت وات ماليزيا', 'Putrajaya', 'بوتراجايا', 'hw.ac.uk/malaysia', 'branch:UK', 0],
    ['mmu', 'Multimedia University (MMU)', 'جامعة الوسائط المتعددة', 'Cyberjaya', 'سايبرجايا', 'mmu.edu.my', 'private', 0],
    ['curtin-my', 'Curtin University Malaysia', 'جامعة كيرتن ماليزيا', 'Miri', 'ميري', 'curtin.edu.my', 'branch:AU', 0],
    ['swinburne-sarawak', 'Swinburne University of Technology Sarawak', 'جامعة سوينبرن للتكنولوجيا سراواك', 'Kuching', 'كوتشينغ', 'swinburne.edu.my', 'branch:AU', 1],
    ['uniten', 'Universiti Tenaga Nasional (UNITEN)', 'جامعة الطاقة الوطنية', 'Kajang', 'كاجانغ', 'uniten.edu.my', 'private', 0],
    ['utar', 'Universiti Tunku Abdul Rahman (UTAR)', 'جامعة تونكو عبد الرحمن', 'Kampar', 'كامبار', 'utar.edu.my', 'private', 0],
    ['ucsi', 'UCSI University', 'جامعة UCSI', 'Kuala Lumpur', 'كوالالمبور', 'ucsiuniversity.edu.my', 'private', 0],
    ['apu', 'Asia Pacific University (APU)', 'جامعة آسيا والمحيط الهادئ', 'Kuala Lumpur', 'كوالالمبور', 'apu.edu.my', 'private', 0]
  ];
  const MY_EXTRA = {
    um: { tuition: T('ورقة رسوم البكالوريوس للطلاب الدوليين 2025/2026 تذكر أرقامًا كبيرة (مثلًا بكالوريوس الدراسات الماليزية 76,300 رينغت)، ويبدو أنها رسوم للبرنامج كله لا للسنة، لكن الورقة لا توضح ذلك.', 'The 2025/2026 international undergraduate fee sheet lists large figures (for example Bachelor of Malay Studies RM 76,300); they look like whole-programme fees rather than per year, but the sheet does not say so.'), sources: ['https://study.um.edu.my/doc/tution-fee/tf-ug-prog-international/UG_BW.20252026%20(2)_.pdf'], asof: '2025/2026' },
    'hw-my': { tuition: T('مثال: الهندسة المدنية 24,060 رينغت سنويًا للطلاب الدوليين (2026/27).', 'Example: Civil Engineering RM 24,060 per year for international students (2026/27).'), sources: ['https://www.hw.ac.uk/malaysia/study/fees-and-funding/tuition-fees'], asof: '2026/27' },
    'nottingham-my': { tuition: T('الجامعة تذكر أن كل الرسوم المنشورة سنوية. راجع صفحة الرسوم لأرقام برنامجك.', 'The university states that all published fees are annual. See its fees page for your programme.'), sources: ['https://www.nottingham.edu.my/Study/Undergraduate-courses/Tuition-fees.aspx'], asof: '2026' }
  };
  const HOME = { AU: ['أسترالية', 'Australian'], UK: ['بريطانية', 'British'] };
  MY.forEach(r => {
    const [slug, en, ar, city, cityAr, domain, kind, tech] = r;
    const [k, home] = kind.split(':');
    const meta = Object.assign({ cityAr, sources: [www(domain)] }, MY_EXTRA[slug] || {});
    if (MY_EXTRA[slug]) meta.caution = CAUTION;
    const sar = k === 'public' ? 'جامعة حكومية' : k === 'private' ? 'جامعة خاصة' : 'حرم جامعة ' + HOME[home][0] + ' فرعي';
    const sen = k === 'public' ? 'A public university' : k === 'private' ? 'A private university' : 'A branch campus of a ' + HOME[home][1] + ' university';
    const tags = [k === 'public' ? 'حكومية' : k === 'private' ? 'خاصة' : 'فرع جامعة أجنبية'];
    if (tech) tags.push('هندسة وتقنية');
    if (/IIUM|USIM/.test(en)) tags.push('إسلامية');
    if (/UPSI/.test(en)) tags.push('تربية');
    push('university', slug, T(ar, en), T(sar + ' في ' + cityAr + '، ماليزيا.', sen + ' in ' + city + ', Malaysia.'), { country: 'MY', city, url: www(domain), tags, meta });
  });

  sch('mis', T('المنحة الماليزية الدولية (MIS)', 'Malaysia International Scholarship (MIS)'), T('منحة من وزارة التعليم العالي لطلاب الماجستير والدكتوراه في جامعات ماليزية مشاركة. تذكر أغلب المصادر أنها تغطي الرسوم ومخصصًا شهريًا.', 'A Ministry of Higher Education scholarship for master’s and PhD students at participating Malaysian universities. Most sources say it covers tuition and a monthly allowance.'),
    { country: 'MY', url: 'https://biasiswa.mohe.gov.my/INTER/index.php', tags: ['ماجستير', 'دكتوراه'], meta: {
      stipend: T('نحو 1,500 رينغت شهريًا في أغلب المصادر (موقع واحد يصفها بأنها تمويل جزئي).', 'About RM 1,500 a month in most sources (one site calls it partial funding).'),
      deadline: T('دورة 2026 أُغلقت في 3 أبريل 2026. لم أتأكد من دورة 2027 من مصدر رسمي.', 'The 2026 round closed on 3 April 2026. I could not confirm a 2027 round from an official source.'),
      coverage: T('يُشترط عادة سن أقصى 40 للماجستير (حسب إعلان UNITEN)، والتقدم أولًا إلى جامعة مشاركة ثم التسجيل في بوابة الوزارة.', 'A maximum age of 40 usually applies for master’s (per a UNITEN listing); apply to a participating university first, then register on the ministry portal.'),
      asof: '2026', sources: ['https://biasiswa.mohe.gov.my/INTER/index.php', 'https://biasiswa.mohe.gov.my/INTER/doc/MIS/Guidelines%20MIS%202026.pdf'], caution: CAUTION } });
  sch('mtcp', T('برنامج التعاون الفني الماليزي (MTCP)', 'Malaysian Technical Cooperation Programme (MTCP)'), T('منحة من وزارة الخارجية الماليزية للماجستير فقط، تُفضَّل لمن يدرس الماجستير لأول مرة، ويلزم مقعد في جامعة حكومية أو شبه حكومية قبل التقديم.', 'A Ministry of Foreign Affairs scholarship for master’s study only, prioritising first-time master’s students; a place at a public or government-linked Malaysian university is required before applying.'),
    { country: 'MY', url: 'https://mtcp.kln.gov.my/scholarship', tags: ['ماجستير'], meta: {
      deadline: T('نافذة 2026/2027 كانت من 4 مايو إلى 12 يونيو 2026.', 'The 2026/2027 window ran from 4 May to 12 June 2026.'),
      coverage: T('لمواطني الدول المستفيدة، والحد الأقصى للسن 45 (الصفحة الرسمية). مواقع غير رسمية تذكر الرسوم وتذكرة السفر ودعم المعيشة (رقم 3,500 رينغت شهريًا لم أتحقق منه).', 'For citizens of recipient countries; maximum age 45 (official page). Unofficial sites mention tuition, airfare and living support (an RM 3,500 monthly figure I could not verify).'),
      asof: '2026', sources: ['https://mtcp.kln.gov.my/scholarship', 'https://mtcp.kln.gov.my/storage/scholarship/admin/1777284272_FREQUENTLY%20ASKED%20QUESTIONS%20(FAQ)%20MTCP%20SCHOLARSHIP%202026.pdf'], caution: CAUTION } });

  lang('my-english', T('الإنجليزية للدراسة في ماليزيا', 'English for studying in Malaysia'),
    T('تقبل بوابة EMGS لتأشيرة الطالب اختبارَي MUET وIELTS (ومنه IELTS Online). في البكالوريوس يُطلب عادة IELTS بين 5.5 و6.0، والجامعات الحكومية أشد، وللتأسيسي والدبلوم من 4.0 إلى 5.5.', 'The EMGS student-pass portal accepts MUET and IELTS (including IELTS Online). Bachelor’s programmes usually ask for IELTS 5.5–6.0, public universities are stricter, and foundation or diploma courses ask for about 4.0–5.5.'),
    { country: 'MY', url: 'https://visa.educationmalaysia.gov.my/guidelines', tags: ['إنجليزي', 'IELTS'], meta: {
      coverage: T('أمثلة: جامعة ملايا بين 6.0 و6.5 وUPM 6.0 حسب IDP (موقع تجاري). مثال آخر: UMT يقبل MUET Band 3.5 أو IELTS 5.0. لم أجد اشتراطًا عامًا للغة الماليزية على الطلاب الدوليين، فتحقق من جامعتك.', 'Examples: University of Malaya 6.0–6.5 and UPM 6.0 per IDP (a commercial site). Another example: UMT accepts MUET Band 3.5 or IELTS 5.0. I found no general Malay-language requirement for international students; check your university.'),
      asof: '2026', sources: ['https://visa.educationmalaysia.gov.my/guidelines', 'https://ielts.idp.com/prepare/article-ielts-score-requirement-study-in-malaysia', 'https://ic.umt.edu.my/wp-content/uploads/2026/02/English-Requirement-Undergraduate.pdf'], caution: CAUTION } });

  dst('kuala-lumpur', 'كوالالمبور', 'Kuala Lumpur', 'عاصمة ماليزيا، وفيها جامعة ملايا والجامعة الإسلامية العالمية وجامعات خاصة كثيرة.', 'Malaysia’s capital, home to the University of Malaya, IIUM and many private universities.', 'MY');
  dst('penang', 'بينانغ', 'Penang', 'جزيرة في شمال غرب ماليزيا، وفيها جامعة العلوم الماليزية (USM).', 'An island in north-west Malaysia, home to Universiti Sains Malaysia (USM).', 'MY');
  dst('johor-bahru', 'جوهور بهرو', 'Johor Bahru', 'مدينة جنوبية قرب سنغافورة، وفيها جامعة التكنولوجيا الماليزية (UTM).', 'A southern city next to Singapore, home to Universiti Teknologi Malaysia (UTM).', 'MY');

  /* Scholarship order: China first (CSC next to its two variants), then Turkey, Malaysia, Hungary.
     This file loads last, so it renumbers positions for the whole list; any slug not listed here goes to the end. */
  const SCH_ORDER = ['csc', 'csc-bilateral', 'csc-university', 'beijing-gov', 'shanghai-gov', 'zhejiang-gov', 'jiangsu-jasmine', 'guangdong-gov', 'pkus', 'tsinghua-tuition', 'xjtu-freshman', 'turkiye', 'koc-merit', 'bilkent-merit', 'mis', 'mtcp', 'hungary'];
  S.filter(r => r.kind === 'scholarship').forEach(r => { const i = SCH_ORDER.indexOf(r.slug); r.position = i < 0 ? SCH_ORDER.length + r.position : i; });
})();
