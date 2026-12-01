/* Professional Chinese lessons — explanations in AR/EN/ZH, examples in Chinese. */
(function () {
  const L = window.LESSONS = window.LESSONS || {};
  const T = (ar, en, zh) => ({ ar, en, zh });
  const Z = window.ZH;
  const table = (rows, heads) => lang => '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:15px">' +
    '<tr>' + heads.map(h => '<th style="text-align:start;padding:8px;border-bottom:2px solid var(--line)">' + (h[lang] || h.en) + '</th>').join('') + '</tr>' +
    rows(lang).map(r => '<tr>' + r.map((c, i) => '<td style="padding:8px;border-bottom:1px solid var(--line)" class="' + (i === 0 ? 'zh' : '') + '"' + (i === 0 ? ' lang="zh" style="font-size:18px"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>';
  const H = (ar, en, zh) => ({ ar, en, zh });

  L['z-pinyin'] = {
    lead: T('البينيين هو نظام كتابة نطق الحروف الصينية بالحروف اللاتينية. للصينية أربع نغمات، ونغمة خفيفة. القسم الأول من الاختبار يسأل عن نطق الحروف متعددة القراءات.', 'Pinyin writes Chinese pronunciation in Latin letters. Mandarin has four tones plus a neutral tone. Part 1 of the test asks about characters with several readings.', '拼音用拉丁字母标注汉字读音。普通话有四个声调和轻声。考试第一部分常考多音字。'),
    ki: T(['النغمة الأولى ā مستوية عالية، الثانية á صاعدة، الثالثة ǎ هابطة ثم صاعدة، الرابعة à هابطة حادة.', 'الحرف متعدد القراءات (多音字) يتغير نطقه ومعناه حسب الكلمة: 长 cháng «طويل» و zhǎng «ينمو».', 'تغير النغمة: 不 تصبح bú قبل النغمة الرابعة (不是 búshì)، و 一 تتغير حسب ما بعدها.', 'نغمتان ثالثتان متتاليتان: الأولى تُنطق ثانية (你好 ní hǎo).', 'استمع وكرر — استخدم زر «استمع» في الأداة التفاعلية.'],
      ['Tone 1 ā high level, tone 2 á rising, tone 3 ǎ falling‑rising, tone 4 à sharp falling.', 'Polyphonic characters (多音字) change sound and meaning by word: 长 cháng “long”, zhǎng “grow”.', 'Tone sandhi: 不 becomes bú before tone 4 (不是 búshì); 一 changes with what follows.', 'Two third tones in a row: the first becomes tone 2 (你好 ní hǎo).', 'Listen and repeat — use the “Listen” button in the interactive tool.'],
      ['一声平，二声扬，三声拐弯，四声降。', '多音字：长 cháng / zhǎng。', '“不”“一”的变调。', '两个三声相连，第一个读二声。', '多听多读。']),
    extra: table(lang => Z.poly.slice(0, 12).map(p => [p[0], p[1] + ' <span class="py">' + p[2] + '</span>', p[3] + ' <span class="py">' + p[4] + '</span>']),
      [H('الحرف', 'Character', '汉字'), H('القراءة ١', 'Reading 1', '读音一'), H('القراءة ٢', 'Reading 2', '读音二')]),
    tip: T('اربط كل قراءة بكلمة مألوفة: 银行 háng (بنك) و 行走 xíng (يمشي).', 'Anchor each reading to a familiar word: 银行 háng (bank), 行走 xíng (walk).', '每个读音记一个常用词。'),
    trap: T('لا تعتمد على شكل الحرف فقط؛ النطق يتبع المعنى في الجملة.', 'Don’t rely on the character alone; the reading follows the meaning in context.', '读音随意义变化。')
  };
  L['z-char'] = {
    lead: T('معظم الحروف الصينية مركبة من جذر يدل على المعنى وجزء يدل على الصوت. معرفة الجذور تساعدك على تخمين المعنى واختيار الحرف الصحيح.', 'Most characters combine a meaning radical with a sound component. Knowing radicals helps you guess meanings and pick the right character.', '大多数汉字是形声字：形旁表义，声旁表音。'),
    ki: T(['氵 (الماء): 河 نهر، 洗 يغسل، 流 يتدفق.', '冫 (الجليد/البرد): 冷 بارد، 冰 ثلج — لا تخلط بينه وبين 氵.', 'الحروف المتشابهة شكلًا (形近字): 白/百/自/目، 准/谁/推/难 — اقرأ الجملة لتختار.', 'في أسئلة «اختر الحرف الصحيح» يُعطى البينيين: طابق الصوت ثم المعنى.', 'الجزء الصوتي يساعد: 青 qīng ← 清 qīng، 请 qǐng، 晴 qíng.'],
      ['氵 (water): 河 river, 洗 wash, 流 flow.', '冫 (ice/cold): 冷 cold, 冰 ice — don’t confuse with 氵.', 'Look‑alike characters (形近字): 白/百/自/目, 准/谁/推/难 — use context.', 'In “choose the correct character”, pinyin is given: match sound, then meaning.', 'Sound components help: 青 qīng → 清 qīng, 请 qǐng, 晴 qíng.'],
      ['三点水与水有关。', '两点水与寒冷有关。', '辨析形近字。', '先对读音再对意思。', '声旁提示读音。']),
    extra: table(() => Z.radicals.map(r => [r[0], '', r[3]]).map((r, i) => [r[0], (Z.radicals[i][1]) + ' · ' + Z.radicals[i][2], '<span class="zh">' + r[2] + '</span>']),
      [H('الجذر', 'Radical', '部首'), H('المعنى', 'Meaning', '意义'), H('أمثلة', 'Examples', '例字')]),
    tip: T('عند الشك، فكّر: هل الكلمة تتعلق بماء؟ كلام؟ يد؟ ثم اختر الجذر المناسب.', 'When unsure, ask: is it about water? speech? hands? Then pick the matching radical.', '想想词义与哪个部首有关。'),
    trap: T('况 و 冷 بجذر 冫 لا 氵.', '况 and 冷 use 冫, not 氵.', '“况、冷”是两点水。')
  };
  L['z-vocab'] = {
    lead: T('في القسمين الثاني والرابع (ملء الفراغ) تختار الكلمة المناسبة من قائمة. السر في «التلازم اللفظي» (搭配): كلمات تأتي معًا عادةً.', 'Parts 2 and 4 (fill‑in) give a word bank. The key is collocation (搭配): words that habitually go together.', '词语填空的关键是词语搭配。'),
    ki: T(['缓解压力 «يخفف الضغط»، 避免事故 «يتجنب حادثًا»، 提高能力 «يرفع القدرة».', '实施措施 «ينفذ إجراءات»، 享受快乐 «يستمتع بالسعادة»، 充满快乐 «مليء بالفرح».', 'حدّد نوع الكلمة المطلوبة: فعل؟ اسم؟ صفة قبل 的؟ حال قبل 地؟', 'كل كلمة في القائمة تُستخدم مرة واحدة — احذف ما استخدمته.', 'اقرأ الجملة كاملة قبل الاختيار؛ الكلمات بعد الفراغ تحدد التلازم.'],
      ['缓解压力 relieve pressure, 避免事故 avoid an accident, 提高能力 improve ability.', '实施措施 implement measures, 享受快乐 enjoy happiness, 充满快乐 full of joy.', 'Identify the needed word class: verb? noun? adjective before 的? adverbial before 地?', 'Each word in the bank is used once — cross off used ones.', 'Read the whole sentence; words after the blank decide the collocation.'],
      ['常见搭配。', '固定搭配。', '先判断词性。', '每个词只用一次。', '看空格后面的词。']),
    extra: table(lang => Z.words.filter(w => w[4] === 'c').slice(0, 24).map(w => [w[0], '<span class="py">' + w[1] + '</span>', lang === 'ar' ? w[3] : w[2]]),
      [H('الكلمة', 'Word', '词语'), H('البينيين', 'Pinyin', '拼音'), H('المعنى', 'Meaning', '意思')]),
    tip: T('احفظ الكلمات ضمن عبارات لا منفردة.', 'Learn words inside phrases, not alone.', '把词放在短语里记。'),
    trap: T('كلمتان متقاربتا المعنى قد تختلفان في التلازم: 参观博物馆 لكن 游览长城.', 'Near‑synonyms differ in collocation: 参观博物馆 but 游览长城.', '近义词搭配不同。')
  };
  L['z-syn'] = {
    lead: T('القسم الثالث: اختر كلمة قريبة المعنى (近义词) أو معاكسة (反义词) لكلمة في جملة.', 'Part 3: choose a word close in meaning (近义词) or opposite (反义词) to a word in a sentence.', '第三部分：近义词与反义词。'),
    ki: T(['اقرأ الجملة: المعنى في السياق أهم من المعنى المعجمي.', 'المترادفات تشترك غالبًا في حرف: 保存/保留، 必须/务必.', 'لكن الحرف المشترك قد يخدع: 保持 ≠ 保存.', 'للأضداد فكّر في الإيجابي/السلبي: 成果 (إيجابي) ↔ 后果 (سلبي).', 'استخدم بطاقات المفردات في الأداة التفاعلية للتدرب.'],
      ['Read the sentence: meaning in context matters more than dictionary meaning.', 'Synonyms often share a character: 保存/保留, 必须/务必.', 'But a shared character can mislead: 保持 ≠ 保存.', 'For antonyms think positive/negative: 成果 (good result) ↔ 后果 (bad consequence).', 'Practise with the flashcards in the interactive tool.'],
      ['结合语境判断。', '近义词常有相同语素。', '注意干扰项。', '褒义与贬义。', '用词卡练习。']),
    extra: lang => '<div class="grid g2"><div><b>' + (lang === 'ar' ? 'مترادفات' : lang === 'zh' ? '近义词' : 'Synonyms') + '</b><p class="zh" lang="zh" style="font-size:17px;line-height:2.2">' + Z.syn.map(p => p[0] + ' ≈ ' + p[1]).join('　') + '</p></div><div><b>' + (lang === 'ar' ? 'أضداد' : lang === 'zh' ? '反义词' : 'Antonyms') + '</b><p class="zh" lang="zh" style="font-size:17px;line-height:2.2">' + Z.ant.map(p => p[0] + ' ↔ ' + p[1]).join('　') + '</p></div></div>',
    tip: T('إذا تردّدت، ضع كل خيار مكان الكلمة واقرأ الجملة.', 'If unsure, substitute each option into the sentence and read it.', '代入原句读一读。'),
    trap: T('السؤال قد يطلب «الضد» — اقرأ آخر السؤال جيدًا: 意思相反.', 'The question may ask for the opposite — check for 意思相反.', '注意“相近”还是“相反”。')
  };
  L['z-gram'] = {
    lead: T('القسم الخامس (إكمال الجمل) يختبر القواعد: المتممات، 把 و 被، 是…的، والكلمات الظرفية 才 و 就.', 'Part 5 (sentence completion) tests grammar: complements, 把/被, 是…的, and adverbs 才/就.', '补全语句考查补语、把字句、被字句、“是……的”、才/就等。'),
    ki: T(['متمم النتيجة: 做完 أنهى، 听懂 فهم بالسمع، 看见 رأى.', '把: فاعل + 把 + مفعول + فعل + متمم (把作业做完).', '被: مفعول + 被 + فاعل + فعل (书被我看完了).', '是…的 للتأكيد على الزمن أو المكان أو الطريقة لحدث ماضٍ.', '才 = متأخر/بعد جهد، 就 = مبكر/بسهولة. مع 比 استخدم 更 لا 很.'],
      ['Result complements: 做完 finish, 听懂 understand by listening, 看见 see.', '把: S + 把 + O + V + complement (把作业做完).', '被: O + 被 + agent + V (书被我看完了).', '是…的 emphasises time, place or manner of a past event.', '才 = late/after effort; 就 = early/easily. With 比 use 更, not 很.'],
      ['结果补语。', '把字句结构。', '被字句结构。', '“是……的”强调句。', '才与就；比字句用“更”。']),
    extra: lang => '<ol style="display:grid;gap:10px;padding-inline-start:20px">' + Z.grammar.slice(0, 10).map(g => '<li><span class="zh" lang="zh" style="font-size:17px">' + g[0].replace('____', '<b style="color:var(--crimson)">' + g[1].split('|')[g[2]] + '</b>') + '</span><br><small class="muted">' + (lang === 'ar' ? g[4] : g[3]) + '</small></li>').join('') + '</ol>',
    tip: T('الفعل الانفصالي يُفصل: 跑步 → 跑个步، 见面 → 见个面.', 'Separable verbs split: 跑步 → 跑个步, 见面 → 见个面.', '离合词中间可插入成分。'),
    trap: T('لا تضع 很 بعد 比: «比昨天很冷» خطأ.', 'Never put 很 after 比: “比昨天很冷” is wrong.', '“比”字句不用“很”。')
  };
  L['z-order'] = {
    lead: T('ترتيب الكلمات في الصينية ثابت: فاعل + زمن/مكان + فعل + مفعول. وأدوات الربط تأتي أزواجًا.', 'Chinese word order is fixed: subject + time/place + verb + object. Connectives come in pairs.', '汉语语序：主语＋时间/地点＋谓语＋宾语；关联词成对使用。'),
    ki: T(['الزمن قبل الفعل: 我昨天去了北京 (لا: 我去了北京昨天).', 'ترتيب النعوت: عبارة فعلية + 的 ثم الصفة القريبة ثم الاسم: 站在树下微笑的白衣姑娘.', 'أزواج الربط: 因为…所以، 虽然…但是، 不但…而且، 只要…就، 只有…才، 无论…都.', 'إذا اختلف الفاعلان مع 不但 فضعها قبل الفاعل الأول: 不但中国人喜欢，外国人也喜欢.', '尽管…但… مثل 虽然…但是 (التنازل).'],
      ['Time before the verb: 我昨天去了北京 (not 我去了北京昨天).', 'Attribute order: verb phrase + 的, then the close modifier, then the noun: 站在树下微笑的白衣姑娘.', 'Paired connectives: 因为…所以, 虽然…但是, 不但…而且, 只要…就, 只有…才, 无论…都.', 'With different subjects, 不但 goes before the first subject.', '尽管…但… works like 虽然…但是 (concession).'],
      ['时间状语在动词前。', '多项定语顺序。', '常用关联词。', '“不但”的位置。', '“尽管……但……”。']),
    extra: lang => '<div class="grid g2">' + Z.grammar.filter(g => g[0].includes('…') || g[1].includes('…')).slice(0, 8).map(g => '<div class="card" style="box-shadow:none;background:var(--card-2)"><div class="zh" lang="zh" style="font-size:17px">' + g[1].split('|')[g[2]] + '</div><small class="muted">' + (lang === 'ar' ? g[4] : g[3]) + '</small></div>').join('') + '</div>',
    tip: T('في أسئلة الترتيب اقرأ الخيارات بصوت داخلي؛ الصحيح يبدو طبيعيًا.', 'Read each ordering option in your head; the right one sounds natural.', '读一读，语感很重要。'),
    trap: T('只有…才 (شرط ضروري) ≠ 只要…就 (شرط كافٍ).', '只有…才 (necessary condition) ≠ 只要…就 (sufficient condition).', '“只有……才”与“只要……就”不同。')
  };
  L['z-read'] = {
    lead: T('القسم السادس: نصوص قصيرة وطويلة مع أسئلة. الإجابة غالبًا موجودة في النص بكلمات مشابهة.', 'Part 6: short and long passages with questions. The answer usually appears in the text with similar wording.', '阅读理解：答案多在原文中。'),
    ki: T(['اقرأ السؤال أولًا ثم ابحث في النص عن الكلمات المفتاحية.', 'السؤال عن «الفكرة الرئيسية» (主要) جوابه غالبًا في الجملة الأولى أو الأخيرة.', 'كلمات مثل 首先، 其次، 另外، 总之 ترتب النص.', 'احذر الخيارات التي فيها كلمات من النص لكن بمعنى مختلف.', 'في أسئلة الفراغ داخل النص ركّز على أدوات الربط (尽管…但، 尤其).'],
      ['Read the question first, then scan the passage for keywords.', '“Main idea” (主要) questions: answer usually in the first or last sentence.', 'Markers like 首先, 其次, 另外, 总之 structure the text.', 'Beware options reusing text words with a different meaning.', 'For blanks inside a passage, focus on connectives (尽管…但, 尤其).'],
      ['先看题再读文。', '主旨题看首尾句。', '注意篇章标志词。', '警惕偷换概念。', '关注关联词。']),
    tip: T('لا تترجم كل كلمة؛ ابحث عن المعلومة المطلوبة فقط.', 'Don’t translate every word; hunt for the needed information.', '不必逐字翻译。'),
    trap: T('الخيار «الصحيح في الواقع» ليس بالضرورة ما يقوله النص.', 'An option that is “true in real life” may not be what the text says.', '以原文为准。')
  };
  L['z-hum'] = {
    lead: T('الصيني الإنساني يتناول الثقافة الصينية: الأعياد، الأدب (الروايات الأربع الكبرى، لي باي، لاو شه)، الخط، والتعابير الاصطلاحية (成语).', 'Humanities Chinese covers Chinese culture: festivals, literature (Four Great Novels, Li Bai, Lao She), calligraphy, and idioms (成语).', '文科中文涉及中国文化：节日、文学、书法、成语。'),
    ki: T(['الأعياد الأربعة الكبرى: 春节 الربيع، 清明节 تشينغمينغ، 端午节 قوارب التنين، 中秋节 منتصف الخريف.', '«四大名著» الروايات الأربع الكلاسيكية من عصري مينغ وتشينغ.', 'لي باي 李白 شاعر رومانسي من عصر تانغ؛ لاو شه 老舍 مؤلف «骆驼祥子» و«茶馆».', 'عظام الوحي 甲骨文 أقدم كتابة صينية معروفة.', 'التعابير 成语 غالبًا من أربعة حروف ولها قصة.'],
      ['Four major festivals: 春节 Spring, 清明节 Qingming, 端午节 Dragon Boat, 中秋节 Mid‑Autumn.', '“四大名著”: four classical novels of the Ming–Qing period.', 'Li Bai 李白: romantic Tang poet; Lao She 老舍 wrote 骆驼祥子 and 茶馆.', 'Oracle‑bone script 甲骨文 is the oldest known Chinese writing.', 'Idioms (成语) usually have four characters and a story.'],
      ['四大传统节日。', '四大名著。', '李白、老舍。', '甲骨文。', '成语多为四字。']),
    extra: table(lang => Z.idioms.map(i => [i[0], '<span class="py">' + i[1] + '</span>', lang === 'ar' ? i[3] : i[2]]), [H('التعبير', 'Idiom', '成语'), H('البينيين', 'Pinyin', '拼音'), H('المعنى', 'Meaning', '意思')]),
    tip: T('اربط كل عيد بطعامه: 饺子 للربيع، 粽子 لقوارب التنين، 月饼 لمنتصف الخريف.', 'Link each festival to its food: 饺子 Spring, 粽子 Dragon Boat, 月饼 Mid‑Autumn.', '节日与食物：饺子、粽子、月饼。'),
    trap: T('画蛇添足 ليس مدحًا — يعني إفساد الشيء بالزيادة.', '画蛇添足 is not praise — it means spoiling by overdoing.', '“画蛇添足”是贬义。')
  };
  L['z-sci'] = {
    lead: T('الصيني العلمي يقرأ مسائل الرياضيات والفيزياء والكيمياء بالصينية. إتقان المصطلحات يحوّل السؤال إلى مسألة مألوفة.', 'Science Chinese means reading math, physics and chemistry problems in Chinese. Knowing the terms turns a question into a familiar problem.', '理科中文：用中文读懂数理化题目。'),
    ki: T(['رياضيات: 函数 دالة، 定义域 مجال، 值域 مدى، 方程 معادلة، 不等式 متباينة.', 'فيزياء: 速度 سرعة، 加速度 تسارع، 质量 كتلة، 摩擦力 احتكاك، 电流 تيار.', 'كيمياء: 元素 عنصر، 化合物 مركب، 溶液 محلول، 催化剂 حفاز، 沉淀 راسب.', 'عبارات الأسئلة: 下列说法正确的是 «أي العبارات صحيحة»، 求 «أوجد»، 已知 «علمًا أن».', 'الأرقام: 倍 مرات، 分之 كسر (三分之一 = ⅓)، 百分之 نسبة مئوية.'],
      ['Math: 函数 function, 定义域 domain, 值域 range, 方程 equation, 不等式 inequality.', 'Physics: 速度 velocity, 加速度 acceleration, 质量 mass, 摩擦力 friction, 电流 current.', 'Chemistry: 元素 element, 化合物 compound, 溶液 solution, 催化剂 catalyst, 沉淀 precipitate.', 'Question phrases: 下列说法正确的是 “which statement is correct”, 求 “find”, 已知 “given”.', 'Numbers: 倍 times, 分之 fraction (三分之一 = ⅓), 百分之 percent.'],
      ['数学术语。', '物理术语。', '化学术语。', '题干常用语。', '数量表达。']),
    extra: table(lang => Z.words.filter(w => w[4] === 's').map(w => [w[0], '<span class="py">' + w[1] + '</span>', lang === 'ar' ? w[3] : w[2]]), [H('المصطلح', 'Term', '术语'), H('البينيين', 'Pinyin', '拼音'), H('المعنى', 'Meaning', '意思')]),
    tip: T('ركز على الأفعال الرياضية: 求 أوجد، 证明 أثبت، 化简 بسّط، 计算 احسب.', 'Focus on task verbs: 求 find, 证明 prove, 化简 simplify, 计算 compute.', '注意题目动词。'),
    trap: T('不正确的是 / 错误的是 = «أي العبارات خاطئة» — انتبه للنفي!', '不正确的是 / 错误的是 = “which is incorrect” — watch the negation!', '注意“不正确的是”。')
  };
})();
