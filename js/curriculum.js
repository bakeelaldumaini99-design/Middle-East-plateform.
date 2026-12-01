/* CSCA curriculum map — organised by the CSCA examination syllabus
   (mathematics, physics, chemistry, professional Chinese). */
(function () {
  const T = (ar, en, zh) => ({ ar, en, zh });
  window.CURRICULUM = {
    subjects: [
      {
        id: 'math', sym: '∑', color: '#2f5fb3',
        name: T('الرياضيات', 'Mathematics', '数学'),
        desc: T('إلزامية لجميع التخصصات · ٤٨ سؤالًا · ٦٠ دقيقة', 'Compulsory for all majors · 48 questions · 60 minutes', '所有专业必考 · 48 题 · 60 分钟'),
        examInfo: T('اختبار الرياضيات في CSCA: ٤٨ سؤال اختيار من متعدد في ٦٠ دقيقة، ويُطلب من جميع المتقدمين تقريبًا (علمي وأدبي).', 'CSCA Mathematics: 48 multiple‑choice questions in 60 minutes; required of almost all applicants (science and humanities).', 'CSCA 数学：60 分钟 48 道单项选择题，几乎所有申请者（文理科）都需参加。'),
        units: [
          { id: 'mu1', title: T('أساسيات الجبر', 'Algebra foundations', '代数基础'), lessons: [
            { id: 'm-sets', title: T('المجموعات والمنطق', 'Sets & logic', '集合与常用逻辑用语'), sim: 'venn', kw: 'set union intersection complement مجموعة اتحاد تقاطع 集合' },
            { id: 'm-ineq', title: T('المتباينات', 'Inequalities', '不等式'), sim: 'numberline', kw: 'inequality متباينة 不等式 quadratic' }
          ] },
          { id: 'mu2', title: T('الدوال', 'Functions', '函数'), lessons: [
            { id: 'm-func', title: T('مفهوم الدالة وخواصها', 'Functions: concept & properties', '函数的概念与性质'), sim: 'grapher', kw: 'domain range even odd monotonic مجال مدى زوجية 定义域' },
            { id: 'm-explog', title: T('الدوال الأسية واللوغاريتمية والقوى', 'Exponential, logarithmic & power functions', '指数函数、对数函数与幂函数'), sim: 'explog', kw: 'log exponential أسية لوغاريتم 指数 对数' }
          ] },
          { id: 'mu3', title: T('حساب المثلثات', 'Trigonometry', '三角函数'), lessons: [
            { id: 'm-trig', title: T('الدوال المثلثية ورسومها', 'Trigonometric functions & graphs', '三角函数及其图像'), sim: 'unitcircle', kw: 'sin cos tan period جا جتا دورة 周期' },
            { id: 'm-trigid', title: T('المتطابقات وحل المثلث', 'Identities & solving triangles', '三角恒等变换与解三角形'), sim: 'triangle', kw: 'double angle sine law cosine law ضعف الزاوية قانون الجيب 正弦定理' }
          ] },
          { id: 'mu4', title: T('المتتابعات والمتجهات والأعداد المركبة', 'Sequences, vectors & complex numbers', '数列、向量与复数'), lessons: [
            { id: 'm-seq', title: T('المتتابعات الحسابية والهندسية', 'Arithmetic & geometric sequences', '等差数列与等比数列'), sim: 'sequence', kw: 'sequence series متتابعة 数列' },
            { id: 'm-vec', title: T('المتجهات في المستوى', 'Plane vectors', '平面向量'), sim: 'vectors', kw: 'vector dot product متجه ضرب قياسي 向量' },
            { id: 'm-cplx', title: T('الأعداد المركبة', 'Complex numbers', '复数'), sim: 'complex', kw: 'complex imaginary عدد مركب تخيلي 复数' }
          ] },
          { id: 'mu5', title: T('الهندسة التحليلية', 'Analytic geometry', '解析几何'), lessons: [
            { id: 'm-line', title: T('المستقيم والدائرة', 'Lines & circles', '直线与圆'), sim: 'linecircle', kw: 'slope line circle distance ميل مستقيم دائرة 直线 圆' },
            { id: 'm-conic', title: T('القطوع المخروطية', 'Conic sections', '圆锥曲线'), sim: 'conics', kw: 'ellipse hyperbola parabola قطع ناقص زائد مكافئ 椭圆 双曲线 抛物线' }
          ] },
          { id: 'mu6', title: T('الهندسة الفراغية والاحتمالات', 'Solid geometry & probability', '立体几何与概率统计'), lessons: [
            { id: 'm-solid', title: T('الهندسة الفراغية', 'Solid geometry', '立体几何'), sim: 'solid', kw: 'volume surface prism cone sphere حجم مساحة 体积' },
            { id: 'm-prob', title: T('العدّ والاحتمالات والإحصاء', 'Counting, probability & statistics', '计数原理、概率与统计'), sim: 'dice', kw: 'probability combination mean variance احتمال تباديل توافيق 概率' }
          ] }
        ]
      },
      {
        id: 'physics', sym: '⚛', color: '#7a3fc4',
        name: T('الفيزياء', 'Physics', '物理'),
        desc: T('للتخصصات العلمية والهندسية والطبية · ٤٨ سؤالًا · ٦٠ دقيقة', 'Science, engineering & medicine · 48 questions · 60 minutes', '理工农医类 · 48 题 · 60 分钟'),
        examInfo: T('الفيزياء مادة اختيارية؛ تطلب تخصصات العلوم والهندسة والزراعة والطب اختيار الفيزياء أو الكيمياء على الأقل. خمس وحدات: الميكانيكا، الكهرباء والمغناطيسية، الحرارة، البصريات، الفيزياء الحديثة.', 'Physics is optional; science, engineering, agriculture and medicine programmes require at least one of physics or chemistry. Five units: mechanics, electromagnetism, thermodynamics, optics, modern physics.', '物理为选考科目；理工农医类专业须至少选考物理或化学之一。共五个单元：力学、电磁学、热学、光学、近代物理。'),
        units: [
          { id: 'pu1', title: T('الميكانيكا', 'Mechanics', '力学'), lessons: [
            { id: 'p-kin', title: T('علم الحركة (الكينماتيكا)', 'Kinematics', '运动学'), sim: 'projectile', ctx: 'phys', kw: 'velocity acceleration free fall سرعة تسارع سقوط حر 自由落体' },
            { id: 'p-force', title: T('القوى والاتزان', 'Forces & equilibrium', '力与平衡'), sim: 'incline', ctx: 'phys', kw: 'friction resultant قوة احتكاك محصلة 摩擦力 合力' },
            { id: 'p-newton', title: T('قوانين نيوتن للحركة', "Newton's laws of motion", '牛顿运动定律'), sim: 'incline', ctx: 'phys', kw: 'newton inertia نيوتن قصور 牛顿' },
            { id: 'p-circ', title: T('الحركة الدائرية والجاذبية', 'Circular motion & gravitation', '圆周运动与万有引力'), sim: 'circular', ctx: 'phys', kw: 'centripetal satellite orbit مركزية قمر صناعي 向心力 卫星' },
            { id: 'p-energy', title: T('الشغل والطاقة والقدرة', 'Work, energy & power', '功、能与功率'), sim: 'energy', ctx: 'phys', kw: 'work kinetic potential power شغل طاقة حركة وضع قدرة 动能 势能' },
            { id: 'p-mom', title: T('الزخم (كمية الحركة) والتصادم', 'Momentum & collisions', '动量与碰撞'), sim: 'collision', ctx: 'phys', kw: 'momentum impulse collision زخم دفع تصادم 动量' },
            { id: 'p-wave', title: T('الاهتزازات والموجات', 'Oscillations & waves', '机械振动与机械波'), sim: 'wave', ctx: 'phys', kw: 'pendulum spring wave frequency بندول نابض موجة تردد 波' }
          ] },
          { id: 'pu2', title: T('الكهرباء والمغناطيسية', 'Electricity & magnetism', '电磁学'), lessons: [
            { id: 'p-estat', title: T('الكهرباء الساكنة', 'Electrostatics', '静电场'), sim: 'efield', ctx: 'elec', kw: 'coulomb field potential capacitor كولوم مجال جهد مكثف 库仑' },
            { id: 'p-circuit', title: T('الدوائر الكهربائية المستمرة', 'Direct‑current circuits', '恒定电流'), sim: 'circuit', ctx: 'elec', kw: 'ohm resistance series parallel أوم مقاومة توالي توازي 欧姆' },
            { id: 'p-mag', title: T('المجال المغناطيسي', 'Magnetic fields & forces', '磁场'), sim: 'lorentz', ctx: 'elec', kw: 'magnetic lorentz ampere مغناطيسي لورنتز 洛伦兹力' },
            { id: 'p-induct', title: T('الحث الكهرومغناطيسي والتيار المتردد', 'Electromagnetic induction & AC', '电磁感应与交变电流'), sim: 'induction', ctx: 'elec', kw: 'faraday lenz transformer فاراداي لنز محول 法拉第 变压器' }
          ] },
          { id: 'pu3', title: T('الحرارة (الديناميكا الحرارية)', 'Thermodynamics', '热学'), lessons: [
            { id: 'p-kinetic', title: T('النظرية الحركية للغازات', 'Kinetic theory of gases', '分子动理论'), sim: 'gas', ctx: 'thermo', kw: 'molecules brownian avogadro جزيئات براونية أفوجادرو 分子' },
            { id: 'p-gas', title: T('معادلة حالة الغاز المثالي', 'Ideal‑gas equation of state', '理想气体状态方程'), sim: 'piston', ctx: 'thermo', kw: 'pv=nrt boyle charles بويل شارل 理想气体' },
            { id: 'p-first', title: T('القانون الأول للديناميكا الحرارية', 'First law of thermodynamics', '热力学第一定律'), sim: 'piston', ctx: 'thermo', kw: 'internal energy heat work طاقة داخلية حرارة 内能' }
          ] },
          { id: 'pu4', title: T('البصريات', 'Optics', '光学'), lessons: [
            { id: 'p-geo', title: T('البصريات الهندسية', 'Geometrical optics', '几何光学'), sim: 'refraction', ctx: 'optics', kw: 'refraction snell total internal reflection lens انكسار سنل انعكاس كلي عدسة 折射 全反射' },
            { id: 'p-phys', title: T('البصريات الفيزيائية', 'Physical optics', '物理光学'), sim: 'doubleslit', ctx: 'optics', kw: 'interference diffraction polarization تداخل حيود استقطاب 干涉 衍射' }
          ] },
          { id: 'pu5', title: T('الفيزياء الحديثة', 'Modern physics', '近代物理'), lessons: [
            { id: 'p-photo', title: T('الظاهرة الكهروضوئية', 'Photoelectric effect', '光电效应'), sim: 'photoelectric', ctx: 'optics', kw: 'photon work function einstein فوتون دالة الشغل أينشتاين 光电效应' },
            { id: 'p-atom', title: T('الذرة والنواة', 'Atoms & nuclei', '原子与原子核'), sim: 'bohr', ctx: 'optics', kw: 'bohr decay half-life fission بور اضمحلال عمر النصف انشطار 衰变 半衰期' }
          ] }
        ]
      },
      {
        id: 'chemistry', sym: '⚗', color: '#0f8a7a',
        name: T('الكيمياء', 'Chemistry', '化学'),
        desc: T('للتخصصات العلمية والطبية · ٤٨ سؤالًا · ٦٠ دقيقة', 'Science & medicine · 48 questions · 60 minutes', '理工农医类 · 48 题 · 60 分钟'),
        examInfo: T('الكيمياء مادة اختيارية بجانب الفيزياء. يغطي المنهج: المفاهيم الأساسية، بنية المادة، النظريات والقوانين الكيميائية، الكيمياء غير العضوية، والكيمياء العضوية.', 'Chemistry is an optional science subject. The syllabus covers basic concepts, structure of matter, chemical theories and laws, inorganic chemistry and organic chemistry.', '化学为选考科目。大纲包括：基本概念、物质结构、化学基本理论、无机化学和有机化学。'),
        units: [
          { id: 'cu1', title: T('المفاهيم الأساسية', 'Basic concepts', '化学基本概念'), lessons: [
            { id: 'c-matter', title: T('تصنيف المادة وتغيراتها', 'Classification & changes of matter', '物质的分类与变化'), sim: 'states', ctx: 'chem', kw: 'mixture compound element physical chemical change مخلوط مركب عنصر 混合物' },
            { id: 'c-mole', title: T('المول والحسابات الكيميائية', 'The mole & stoichiometry', '物质的量'), sim: 'mole', ctx: 'chem', kw: 'mole avogadro molar mass مول كتلة مولية 摩尔' },
            { id: 'c-sol', title: T('المحاليل والتركيز', 'Solutions & concentration', '溶液与浓度'), sim: 'dilution', ctx: 'chem', kw: 'molarity concentration dilution تركيز مولارية تخفيف 浓度' }
          ] },
          { id: 'cu2', title: T('بنية المادة', 'Structure of matter', '物质结构'), lessons: [
            { id: 'c-atom', title: T('بنية الذرة', 'Atomic structure', '原子结构'), sim: 'atom', ctx: 'chem', kw: 'proton neutron electron isotope بروتون نيوترون نظير 同位素' },
            { id: 'c-period', title: T('الجدول الدوري والقانون الدوري', 'Periodic table & periodic law', '元素周期表与元素周期律'), sim: 'periodic', ctx: 'chem', kw: 'period group electronegativity radius دورة مجموعة سالبية 周期' },
            { id: 'c-bond', title: T('الروابط الكيميائية', 'Chemical bonding', '化学键'), sim: 'bonds', ctx: 'chem', kw: 'ionic covalent polar أيونية تساهمية قطبية 离子键 共价键' }
          ] },
          { id: 'cu3', title: T('النظريات والقوانين الكيميائية', 'Chemical theories & laws', '化学基本理论'), lessons: [
            { id: 'c-redox', title: T('تفاعلات الأكسدة والاختزال', 'Redox reactions', '氧化还原反应'), sim: 'redox', ctx: 'chem', kw: 'oxidation reduction agent أكسدة اختزال عامل مؤكسد 氧化剂' },
            { id: 'c-ionic', title: T('الإلكتروليتات والتفاعلات الأيونية', 'Electrolytes & ionic reactions', '电解质与离子反应'), sim: 'ions', ctx: 'chem', kw: 'electrolyte ionic equation precipitate إلكتروليت معادلة أيونية راسب 离子方程式' },
            { id: 'c-rate', title: T('سرعة التفاعل والاتزان الكيميائي', 'Reaction rate & chemical equilibrium', '化学反应速率与化学平衡'), sim: 'equilibrium', ctx: 'chem', kw: 'rate catalyst le chatelier equilibrium سرعة حفاز لوشاتلييه اتزان 平衡' },
            { id: 'c-thermo', title: T('الكيمياء الحرارية', 'Thermochemistry', '化学反应与能量'), sim: 'enthalpy', ctx: 'chem', kw: 'enthalpy exothermic endothermic إنثالبي طارد ماص 焓变 放热' },
            { id: 'c-acid', title: T('الأحماض والقواعد والرقم الهيدروجيني', 'Acids, bases & pH', '酸碱与 pH'), sim: 'ph', ctx: 'chem', kw: 'ph acid base hydrolysis حمض قاعدة تميؤ 水解' },
            { id: 'c-electro', title: T('الكيمياء الكهربائية', 'Electrochemistry', '电化学'), sim: 'cell', ctx: 'chem', kw: 'galvanic cell electrolysis anode cathode خلية جلفانية تحليل كهربائي أنود كاثود 原电池 电解' }
          ] },
          { id: 'cu4', title: T('الكيمياء غير العضوية', 'Inorganic chemistry', '无机化学'), lessons: [
            { id: 'c-metal', title: T('الفلزات ومركباتها', 'Metals & their compounds', '金属及其化合物'), sim: 'flame', ctx: 'chem', kw: 'sodium aluminium iron صوديوم ألومنيوم حديد 钠 铝 铁' },
            { id: 'c-nonmetal', title: T('اللافلزات ومركباتها', 'Non‑metals & their compounds', '非金属及其化合物'), sim: 'flame', ctx: 'chem', kw: 'chlorine sulfur nitrogen silicon كلور كبريت نيتروجين سيليكون 氯 硫 氮' }
          ] },
          { id: 'cu5', title: T('الكيمياء العضوية', 'Organic chemistry', '有机化学'), lessons: [
            { id: 'c-org', title: T('الهيدروكربونات', 'Hydrocarbons', '烃'), sim: 'molecule', ctx: 'chem', kw: 'alkane alkene alkyne benzene ألكان ألكين بنزين 烷烃 苯' },
            { id: 'c-func', title: T('المركبات ذات المجموعات الوظيفية', 'Compounds with functional groups', '烃的衍生物'), sim: 'molecule', ctx: 'chem', kw: 'alcohol acid ester كحول حمض كربوكسيلي إستر 乙醇 乙酸 酯' }
          ] }
        ]
      },
      {
        id: 'chinese', sym: '中', color: '#c0392b',
        name: T('اللغة الصينية', 'Professional Chinese', '专业中文'),
        desc: T('صيني إنساني أو علمي · ٨٠ سؤالًا · ٩٠ دقيقة', 'Humanities or Science Chinese · 80 questions · 90 minutes', '文科中文 / 理科中文 · 80 题 · 90 分钟'),
        examInfo: T('اختبار الصينية في CSCA بنسختين: «صيني العلوم الإنسانية» (文科中文) للتخصصات الأدبية، و«صيني العلوم» (理科中文) للتخصصات العلمية. ٨٠ سؤالًا في ٩٠ دقيقة، بستة أقسام: التعرف على الحروف، ملء الفراغ بالكلمات، المترادفات والأضداد، اختيار الكلمة في النص، إكمال الجمل، الفهم القرائي.', 'The CSCA Chinese test has two versions: Humanities Chinese (文科中文) and Science Chinese (理科中文). 80 questions in 90 minutes, in six parts: character recognition, word fill‑in, synonyms & antonyms, cloze passages, sentence completion and reading comprehension.', 'CSCA 中文分为文科中文与理科中文两种。共 80 题，90 分钟，六个部分：识解汉字、词语填空、近义·反义词、选词填空、补全语句、阅读理解。'),
        units: [
          { id: 'zu1', title: T('الأساسيات: النطق والحروف', 'Foundations: pronunciation & characters', '基础：语音与汉字'), lessons: [
            { id: 'z-pinyin', title: T('البينيين والنغمات', 'Pinyin & tones', '拼音与声调'), sim: 'tones', ctx: 'none', kw: 'pinyin tone polyphonic بينيين نغمة 多音字' },
            { id: 'z-char', title: T('الحروف الصينية والجذور', 'Characters & radicals', '汉字与部首'), sim: 'radicals', ctx: 'none', kw: 'radical character جذر حرف 部首 形近字' }
          ] },
          { id: 'zu2', title: T('المفردات', 'Vocabulary', '词汇'), lessons: [
            { id: 'z-vocab', title: T('المفردات واختيار الكلمة', 'Core vocabulary & word choice', '核心词汇与选词'), sim: 'flashcards', ctx: 'none', kw: 'vocabulary word مفردات كلمة 词语' },
            { id: 'z-syn', title: T('المترادفات والأضداد', 'Synonyms & antonyms', '近义词与反义词'), sim: 'flashcards', ctx: 'none', kw: 'synonym antonym مترادف ضد 近义词 反义词' }
          ] },
          { id: 'zu3', title: T('القواعد وبناء الجملة', 'Grammar & sentence building', '语法与句子'), lessons: [
            { id: 'z-gram', title: T('أنماط القواعد الأساسية', 'Key grammar patterns', '重点语法'), sim: 'sentence', ctx: 'none', kw: 'grammar 把 被 了 过 complement قواعد 语法 补语' },
            { id: 'z-order', title: T('ترتيب الكلمات وأدوات الربط', 'Word order & connectives', '语序与关联词'), sim: 'sentence', ctx: 'none', kw: 'word order connective ترتيب أدوات ربط 语序 关联词' }
          ] },
          { id: 'zu4', title: T('القراءة', 'Reading', '阅读'), lessons: [
            { id: 'z-read', title: T('استراتيجيات الفهم القرائي', 'Reading comprehension strategies', '阅读理解技巧'), sim: 'flashcards', ctx: 'none', kw: 'reading comprehension passage قراءة فهم 阅读' }
          ] },
          { id: 'zu5', title: T('الصيني الإنساني', 'Humanities Chinese', '文科中文'), track: 'h', lessons: [
            { id: 'z-hum', title: T('الثقافة والأدب والتعابير', 'Culture, literature & idioms', '文化、文学与成语'), sim: 'flashcards', ctx: 'none', kw: 'idiom culture festival literature تعابير ثقافة أعياد 成语 节日' }
          ] },
          { id: 'zu6', title: T('الصيني العلمي', 'Science Chinese', '理科中文'), track: 's', lessons: [
            { id: 'z-sci', title: T('مصطلحات الرياضيات والعلوم بالصينية', 'Math & science terminology in Chinese', '数理化专业词汇'), sim: 'flashcards', ctx: 'none', kw: 'terminology science math مصطلحات علمية 术语' }
          ] }
        ]
      }
    ]
  };
})();
