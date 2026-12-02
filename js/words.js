/* Trilingual word bank — Arabic / English / Chinese (with pinyin).
   Format: [arabic, english, chinese, pinyin]. Chinese-language vocabulary comes from ZH.words. */
window.WORDBANK = {
  math: [
    ['مجموعة', 'set', '集合', 'jíhé'], ['عنصر', 'element', '元素', 'yuánsù'], ['مجموعة جزئية', 'subset', '子集', 'zǐjí'], ['اتحاد', 'union', '并集', 'bìngjí'],
    ['تقاطع', 'intersection', '交集', 'jiāojí'], ['مكمّلة', 'complement', '补集', 'bǔjí'], ['شرط كافٍ', 'sufficient condition', '充分条件', 'chōngfèn tiáojiàn'], ['شرط لازم', 'necessary condition', '必要条件', 'bìyào tiáojiàn'],
    ['دالة', 'function', '函数', 'hánshù'], ['المجال', 'domain', '定义域', 'dìngyìyù'], ['المدى', 'range', '值域', 'zhíyù'], ['دالة متزايدة', 'increasing function', '增函数', 'zēng hánshù'],
    ['دالة زوجية', 'even function', '偶函数', 'ǒu hánshù'], ['دالة فردية', 'odd function', '奇函数', 'jī hánshù'], ['دالة عكسية', 'inverse function', '反函数', 'fǎn hánshù'], ['دالة أسية', 'exponential function', '指数函数', 'zhǐshù hánshù'],
    ['لوغاريتم', 'logarithm', '对数', 'duìshù'], ['معادلة', 'equation', '方程', 'fāngchéng'], ['متباينة', 'inequality', '不等式', 'bùděngshì'], ['معادلة تربيعية', 'quadratic equation', '一元二次方程', 'yīyuán èrcì fāngchéng'],
    ['جذر (حل)', 'root', '根', 'gēn'], ['المميز', 'discriminant', '判别式', 'pànbiéshì'], ['معامل', 'coefficient', '系数', 'xìshù'], ['متغير', 'variable', '变量', 'biànliàng'],
    ['متتابعة', 'sequence', '数列', 'shùliè'], ['متتابعة حسابية', 'arithmetic sequence', '等差数列', 'děngchā shùliè'], ['متتابعة هندسية', 'geometric sequence', '等比数列', 'děngbǐ shùliè'], ['أساس (فرق مشترك)', 'common difference', '公差', 'gōngchā'],
    ['نسبة مشتركة', 'common ratio', '公比', 'gōngbǐ'], ['مجموع', 'sum', '和', 'hé'], ['جيب', 'sine', '正弦', 'zhèngxián'], ['جيب تمام', 'cosine', '余弦', 'yúxián'],
    ['ظل', 'tangent', '正切', 'zhèngqiē'], ['زاوية', 'angle', '角', 'jiǎo'], ['راديان', 'radian', '弧度', 'húdù'], ['الدورة', 'period', '周期', 'zhōuqī'],
    ['متجه', 'vector', '向量', 'xiàngliàng'], ['الضرب القياسي', 'dot product', '数量积', 'shùliàngjī'], ['مستقيم', 'straight line', '直线', 'zhíxiàn'], ['الميل', 'slope', '斜率', 'xiélǜ'],
    ['دائرة', 'circle', '圆', 'yuán'], ['نصف القطر', 'radius', '半径', 'bànjìng'], ['قطع ناقص', 'ellipse', '椭圆', 'tuǒyuán'], ['قطع زائد', 'hyperbola', '双曲线', 'shuāngqūxiàn'],
    ['قطع مكافئ', 'parabola', '抛物线', 'pāowùxiàn'], ['البؤرة', 'focus', '焦点', 'jiāodiǎn'], ['مثلث', 'triangle', '三角形', 'sānjiǎoxíng'], ['مساحة', 'area', '面积', 'miànjī'],
    ['حجم', 'volume', '体积', 'tǐjī'], ['هرم', 'pyramid', '棱锥', 'léngzhuī'], ['أسطوانة', 'cylinder', '圆柱', 'yuánzhù'], ['كرة', 'sphere', '球', 'qiú'],
    ['احتمال', 'probability', '概率', 'gàilǜ'], ['تباديل', 'permutation', '排列', 'páiliè'], ['توافيق', 'combination', '组合', 'zǔhé'], ['الوسط الحسابي', 'mean', '平均数', 'píngjūnshù'],
    ['الوسيط', 'median', '中位数', 'zhōngwèishù'], ['التباين', 'variance', '方差', 'fāngchā'], ['عدد مركب', 'complex number', '复数', 'fùshù'], ['المشتقة', 'derivative', '导数', 'dǎoshù'],
    ['القيمة العظمى', 'maximum', '最大值', 'zuìdàzhí'], ['القيمة الصغرى', 'minimum', '最小值', 'zuìxiǎozhí'], ['عدد أولي', 'prime number', '质数', 'zhìshù'], ['القيمة المطلقة', 'absolute value', '绝对值', 'juéduìzhí']
  ],
  physics: [
    ['إزاحة', 'displacement', '位移', 'wèiyí'], ['سرعة', 'velocity', '速度', 'sùdù'], ['تسارع', 'acceleration', '加速度', 'jiāsùdù'], ['قوة', 'force', '力', 'lì'],
    ['كتلة', 'mass', '质量', 'zhìliàng'], ['الوزن / الجاذبية', 'gravity', '重力', 'zhònglì'], ['احتكاك', 'friction', '摩擦力', 'mócālì'], ['قوة رد الفعل العمودية', 'normal force', '支持力', 'zhīchílì'],
    ['شد (توتر)', 'tension', '张力', 'zhānglì'], ['قانون نيوتن الثاني', "Newton's second law", '牛顿第二定律', 'Niúdùn dì-èr dìnglǜ'], ['القصور الذاتي', 'inertia', '惯性', 'guànxìng'], ['زخم (كمية الحركة)', 'momentum', '动量', 'dòngliàng'],
    ['دفع', 'impulse', '冲量', 'chōngliàng'], ['شغل', 'work', '功', 'gōng'], ['قدرة', 'power', '功率', 'gōnglǜ'], ['طاقة حركية', 'kinetic energy', '动能', 'dòngnéng'],
    ['طاقة وضع', 'potential energy', '势能', 'shìnéng'], ['حفظ الطاقة', 'conservation of energy', '能量守恒', 'néngliàng shǒuhéng'], ['حركة دائرية', 'circular motion', '圆周运动', 'yuánzhōu yùndòng'], ['قوة جاذبة مركزية', 'centripetal force', '向心力', 'xiàngxīnlì'],
    ['مقذوف', 'projectile', '抛体', 'pāotǐ'], ['السقوط الحر', 'free fall', '自由落体', 'zìyóu luòtǐ'], ['حركة توافقية بسيطة', 'simple harmonic motion', '简谐运动', 'jiǎnxié yùndòng'], ['سعة', 'amplitude', '振幅', 'zhènfú'],
    ['تردد', 'frequency', '频率', 'pínlǜ'], ['طول موجي', 'wavelength', '波长', 'bōcháng'], ['موجة', 'wave', '波', 'bō'], ['تداخل', 'interference', '干涉', 'gānshè'],
    ['حيود', 'diffraction', '衍射', 'yǎnshè'], ['انعكاس', 'reflection', '反射', 'fǎnshè'], ['انكسار', 'refraction', '折射', 'zhéshè'], ['معامل الانكسار', 'refractive index', '折射率', 'zhéshèlǜ'],
    ['عدسة', 'lens', '透镜', 'tòujìng'], ['البعد البؤري', 'focal length', '焦距', 'jiāojù'], ['شحنة', 'charge', '电荷', 'diànhè'], ['مجال كهربائي', 'electric field', '电场', 'diànchǎng'],
    ['جهد كهربائي', 'electric potential', '电势', 'diànshì'], ['فرق الجهد (الجهد)', 'voltage', '电压', 'diànyā'], ['تيار', 'current', '电流', 'diànliú'], ['مقاومة', 'resistance', '电阻', 'diànzǔ'],
    ['مكثف', 'capacitor', '电容器', 'diànróngqì'], ['دائرة كهربائية', 'circuit', '电路', 'diànlù'], ['توصيل على التوالي', 'series connection', '串联', 'chuànlián'], ['توصيل على التوازي', 'parallel connection', '并联', 'bìnglián'],
    ['مجال مغناطيسي', 'magnetic field', '磁场', 'cíchǎng'], ['حث كهرومغناطيسي', 'electromagnetic induction', '电磁感应', 'diàncí gǎnyìng'], ['قوة دافعة كهربائية', 'electromotive force', '电动势', 'diàndòngshì'], ['محوّل', 'transformer', '变压器', 'biànyāqì'],
    ['درجة الحرارة', 'temperature', '温度', 'wēndù'], ['ضغط', 'pressure', '压强', 'yāqiáng'], ['كثافة', 'density', '密度', 'mìdù'], ['قوة الطفو', 'buoyancy', '浮力', 'fúlì'],
    ['حرارة', 'heat', '热量', 'rèliàng'], ['الحرارة النوعية', 'specific heat capacity', '比热容', 'bǐrèróng'], ['الغاز المثالي', 'ideal gas', '理想气体', 'lǐxiǎng qìtǐ'], ['فوتون', 'photon', '光子', 'guāngzǐ'],
    ['التأثير الكهروضوئي', 'photoelectric effect', '光电效应', 'guāngdiàn xiàoyìng'], ['نواة', 'nucleus', '原子核', 'yuánzǐhé'], ['نصف العمر', 'half-life', '半衰期', 'bànshuāiqī'], ['متجه / كمية متجهة', 'vector quantity', '矢量', 'shǐliàng']
  ],
  chemistry: [
    ['ذرة', 'atom', '原子', 'yuánzǐ'], ['جزيء', 'molecule', '分子', 'fēnzǐ'], ['أيون', 'ion', '离子', 'lízǐ'], ['إلكترون', 'electron', '电子', 'diànzǐ'],
    ['بروتون', 'proton', '质子', 'zhìzǐ'], ['نيوترون', 'neutron', '中子', 'zhōngzǐ'], ['العدد الذري', 'atomic number', '原子序数', 'yuánzǐ xùshù'], ['نظير', 'isotope', '同位素', 'tóngwèisù'],
    ['الجدول الدوري', 'periodic table', '元素周期表', 'yuánsù zhōuqībiǎo'], ['دورة', 'period', '周期', 'zhōuqī'], ['مجموعة (عمود)', 'group', '族', 'zú'], ['الكهروسالبية', 'electronegativity', '电负性', 'diànfùxìng'],
    ['رابطة تساهمية', 'covalent bond', '共价键', 'gòngjiàjiàn'], ['رابطة أيونية', 'ionic bond', '离子键', 'lízǐjiàn'], ['رابطة فلزية', 'metallic bond', '金属键', 'jīnshǔjiàn'], ['رابطة هيدروجينية', 'hydrogen bond', '氢键', 'qīngjiàn'],
    ['مول', 'mole', '摩尔', 'mó\'ěr'], ['الكتلة المولية', 'molar mass', '摩尔质量', 'mó\'ěr zhìliàng'], ['التركيز', 'concentration', '浓度', 'nóngdù'], ['محلول', 'solution', '溶液', 'róngyè'],
    ['مذاب', 'solute', '溶质', 'róngzhì'], ['مذيب', 'solvent', '溶剂', 'róngjì'], ['الذوبانية', 'solubility', '溶解度', 'róngjiědù'], ['راسب', 'precipitate', '沉淀', 'chéndiàn'],
    ['حمض', 'acid', '酸', 'suān'], ['قاعدة', 'base', '碱', 'jiǎn'], ['ملح', 'salt', '盐', 'yán'], ['تعادل', 'neutralization', '中和', 'zhōnghé'],
    ['الرقم الهيدروجيني', 'pH', '酸碱度（pH）', 'suānjiǎndù'], ['أكسدة', 'oxidation', '氧化', 'yǎnghuà'], ['اختزال', 'reduction', '还原', 'huányuán'], ['عامل مؤكسد', 'oxidizing agent', '氧化剂', 'yǎnghuàjì'],
    ['عامل مختزل', 'reducing agent', '还原剂', 'huányuánjì'], ['عدد التأكسد', 'oxidation number', '化合价', 'huàhéjià'], ['تفاعل', 'reaction', '反应', 'fǎnyìng'], ['معادلة كيميائية', 'chemical equation', '化学方程式', 'huàxué fāngchéngshì'],
    ['عامل حفّاز', 'catalyst', '催化剂', 'cuīhuàjì'], ['سرعة التفاعل', 'reaction rate', '反应速率', 'fǎnyìng sùlǜ'], ['اتزان كيميائي', 'chemical equilibrium', '化学平衡', 'huàxué pínghéng'], ['تفاعل طارد للحرارة', 'exothermic reaction', '放热反应', 'fàngrè fǎnyìng'],
    ['تفاعل ماص للحرارة', 'endothermic reaction', '吸热反应', 'xīrè fǎnyìng'], ['خلية جلفانية', 'galvanic cell', '原电池', 'yuándiànchí'], ['التحليل الكهربائي', 'electrolysis', '电解', 'diànjiě'], ['قطب موجب (مصعد)', 'anode', '阳极', 'yángjí'],
    ['قطب سالب (مهبط)', 'cathode', '阴极', 'yīnjí'], ['فلز', 'metal', '金属', 'jīnshǔ'], ['لافلز', 'non-metal', '非金属', 'fēijīnshǔ'], ['غاز', 'gas', '气体', 'qìtǐ'],
    ['مركب عضوي', 'organic compound', '有机物', 'yǒujīwù'], ['هيدروكربون', 'hydrocarbon', '烃', 'tīng'], ['ألكان', 'alkane', '烷烃', 'wántīng'], ['ألكين', 'alkene', '烯烃', 'xītīng'],
    ['كحول', 'alcohol', '醇', 'chún'], ['حمض كربوكسيلي', 'carboxylic acid', '羧酸', 'suōsuān'], ['إستر', 'ester', '酯', 'zhǐ'], ['متشكلات (أيزومرات)', 'isomer', '同分异构体', 'tóngfēn yìgòutǐ'],
    ['بوليمر', 'polymer', '高分子', 'gāofēnzǐ'], ['تقطير', 'distillation', '蒸馏', 'zhēngliú'], ['ترشيح', 'filtration', '过滤', 'guòlǜ'], ['معايرة', 'titration', '滴定', 'dīdìng']
  ],
  exam: [
    ['اختيار من متعدد', 'multiple choice', '单项选择题', 'dānxiàng xuǎnzétí'], ['الإجابة الصحيحة', 'correct answer', '正确答案', 'zhèngquè dá\'àn'], ['أيٌّ مما يلي', 'which of the following', '下列哪一项', 'xiàliè nǎ yí xiàng'], ['صحيح', 'correct', '正确', 'zhèngquè'],
    ['خطأ', 'incorrect', '错误', 'cuòwù'], ['احسب', 'calculate', '计算', 'jìsuàn'], ['أثبت', 'prove', '证明', 'zhèngmíng'], ['معطى / معلوم', 'given', '已知', 'yǐzhī'],
    ['أوجد', 'find', '求', 'qiú'], ['إذن / إذًا', 'then; therefore', '则', 'zé'], ['تقريبًا', 'approximately', '约', 'yuē'], ['وحدة', 'unit', '单位', 'dānwèi'],
    ['رسم بياني', 'graph', '图像', 'túxiàng'], ['الشكل', 'figure', '如图', 'rú tú'], ['جدول', 'table', '表格', 'biǎogé'], ['تجربة', 'experiment', '实验', 'shíyàn']
  ]
};
