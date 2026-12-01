/* Chemistry lessons — trilingual. Chemical formulas stay Latin (international convention); units localise. */
(function () {
  const L = window.LESSONS = window.LESSONS || {};
  const T = (ar, en, zh) => ({ ar, en, zh });
  const c = s => '$\\ce{' + s + '}$';

  L['c-matter'] = {
    lead: T('تُصنَّف المادة إلى نقية (عناصر ومركبات) ومخاليط، وتتغير تغيرًا فيزيائيًا أو كيميائيًا.', 'Matter is pure (elements, compounds) or a mixture, and changes physically or chemically.', '物质分为纯净物（单质、化合物）和混合物；变化分为物理变化和化学变化。'),
    ki: T(['المخلوط: مكونان أو أكثر دون اتحاد كيميائي (هواء، ماء الجير، محلول الأمونيا).', 'الأكسيد: مركب من عنصرين أحدهما الأكسجين، مثل ' + c('H2O') + ' و ' + c('CO2') + '.', 'الصور التآصلية: مواد بسيطة مختلفة لعنصر واحد (الألماس والجرافيت، ' + c('O2') + ' و ' + c('O3') + ').', 'أنواع التفاعلات: اتحاد، تفكك، إحلال، تبادل مزدوج.', 'الحمض + القاعدة ← ملح + ماء (تعادل).'],
      ['Mixture: two or more substances not chemically combined (air, limewater, aqueous ammonia).', 'Oxide: two elements, one oxygen, e.g. ' + c('H2O') + ', ' + c('CO2') + '.', 'Allotropes: different simple substances of one element (diamond/graphite, ' + c('O2') + '/' + c('O3') + ').', 'Reaction types: combination, decomposition, displacement, double displacement.', 'Acid + base → salt + water (neutralisation).'],
      ['混合物：如空气、石灰水、氨水。', '氧化物：两种元素其一为氧。', '同素异形体：同种元素的不同单质。', '四种基本反应类型。', '酸碱中和生成盐和水。']),
    f: [{ m: '\\ce{2NaHCO3 -> Na2CO3 + CO2 + H2O}', l: T('تفكك', 'decomposition', '分解') }, { m: '\\ce{Zn + H2SO4 -> ZnSO4 + H2}', l: T('إحلال', 'displacement', '置换') }],
    ex: { q: T('صنّف: ' + c('CaO') + '، ماء البحر، ' + c('O3') + '.', 'Classify: ' + c('CaO') + ', seawater, ' + c('O3') + '.', '分类：' + c('CaO') + '、海水、' + c('O3') + '。'), s: T(c('CaO') + ' أكسيد (مركب).\nماء البحر مخلوط.\n' + c('O3') + ' عنصر (مادة بسيطة).', c('CaO') + ': oxide (compound).\nSeawater: mixture.\n' + c('O3') + ': element (simple substance).', '氧化物；混合物；单质。') },
    tip: T('كلمة «محلول» أو «ماء…» غالبًا تعني مخلوطًا.', 'Words like “solution” or “…water” usually mean a mixture.', '“溶液、水”多为混合物。'),
    trap: T('النظائر ليست صورًا تآصلية: النظائر ذرات، والصور التآصلية مواد.', 'Isotopes are not allotropes: isotopes are atoms; allotropes are substances.', '同位素≠同素异形体。')
  };
  L['c-mole'] = {
    lead: T('المول يربط بين عدد الجسيمات والكتلة والحجم. الحسابات الكيميائية تعتمد على نسب المولات في المعادلة.', 'The mole links particle number, mass and volume. Stoichiometry uses mole ratios from the equation.', '物质的量联系粒子数、质量与体积；化学计算用方程式中的物质的量之比。'),
    ki: T(['$n=\\frac{m}{M}=\\frac{N}{N_A}=\\frac{V}{V_m}$ حيث $V_m=22.4\\u{L/mol}$ للغاز في الظروف القياسية.', 'عدد الذرات = عدد المولات × عدد الذرات في الصيغة.', 'معاملات المعادلة الموزونة تعطي نسب المولات.', 'الكتلة المولية بالجرام = الكتلة الجزيئية النسبية.', 'المتفاعل المحدِّد هو الذي يُستهلك أولًا.'],
      ['$n=\\frac{m}{M}=\\frac{N}{N_A}=\\frac{V}{V_m}$ with $V_m=22.4\\u{L/mol}$ for gases at STP.', 'Number of atoms = moles × atoms per formula unit.', 'Coefficients of a balanced equation give mole ratios.', 'Molar mass in g/mol equals relative formula mass.', 'The limiting reagent is used up first.'],
      ['$n=\\frac{m}{M}=\\frac{N}{N_A}=\\frac{V}{V_m}$。', '原子数=物质的量×角标。', '化学计量数之比=物质的量之比。', '摩尔质量。', '限量反应物。']),
    f: [{ m: 'n=\\frac{m}{M}' }, { m: 'n=\\frac{V}{22.4}' }, { m: 'N=nN_A' }],
    ex: { q: T('كم لترًا من ' + c('CO2') + ' (ظروف قياسية) ينتج من $10\\u{g}$ ' + c('CaCO3') + ' مع حمض وافر؟', 'What volume of ' + c('CO2') + ' (STP) comes from $10\\u{g}$ ' + c('CaCO3') + ' with excess acid?', '10 g ' + c('CaCO3') + ' 与足量酸反应生成多少升 ' + c('CO2') + '？'), s: T('$n=\\frac{10}{100}=0.1\\u{mol}$ والنسبة ١:١.\n$V=0.1\\times 22.4=2.24\\u{L}$.', '$n=\\frac{10}{100}=0.1\\u{mol}$, ratio 1:1.\n$V=2.24\\u{L}$.', '$V=2.24\\u{L}$。') },
    tip: T('احفظ: H=1، C=12، N=14، O=16، Na=23، Cl=35.5، Ca=40، Cu=64.', 'Remember: H 1, C 12, N 14, O 16, Na 23, Cl 35.5, Ca 40, Cu 64.', '记住常见相对原子质量。'),
    trap: T('$22.4\\u{L/mol}$ للغازات فقط وفي الظروف القياسية فقط.', '$22.4\\u{L/mol}$ applies only to gases at STP.', '22.4 L/mol 仅适用于标况气体。')
  };
  L['c-sol'] = {
    lead: T('التركيز المولاري يقيس عدد مولات المذاب في لتر من المحلول.', 'Molarity measures moles of solute per litre of solution.', '物质的量浓度：每升溶液中溶质的物质的量。'),
    ki: T(['$c=\\frac{n}{V}$ بوحدة $\\u{mol/L}$.', 'المحلول متجانس: أي جزء منه له التركيز نفسه.', 'التخفيف: $c_1V_1=c_2V_2$ (عدد المولات لا يتغير).', 'تحويل النسبة الكتلية: $c=\\frac{1000\\rho w}{M}$.', 'تحضير محلول: ميزان، دورق حجمي، ثم الإكمال حتى العلامة.'],
      ['$c=\\frac{n}{V}$ in $\\u{mol/L}$.', 'A solution is homogeneous: any portion has the same concentration.', 'Dilution: $c_1V_1=c_2V_2$ (moles unchanged).', 'From mass fraction: $c=\\frac{1000\\rho w}{M}$.', 'Preparing a solution: weigh, volumetric flask, fill to the mark.'],
      ['$c=\\frac{n}{V}$。', '溶液均一。', '稀释定律。', '质量分数换算。', '配制一定浓度溶液。']),
    f: [{ m: 'c=\\frac{n}{V}' }, { m: 'c_1V_1=c_2V_2' }],
    ex: { q: T('كم مل من محلول $2\\u{mol/L}$ يلزم لتحضير $500\\u{mL}$ تركيزه $0.4\\u{mol/L}$؟', 'How many mL of $2\\u{mol/L}$ make $500\\u{mL}$ of $0.4\\u{mol/L}$?', '配制 500 mL 0.4 mol/L 溶液需 2 mol/L 溶液多少毫升？'), s: T('$V_1=\\frac{0.4\\times 500}{2}=100\\u{mL}$.', '$V_1=\\frac{0.4\\times 500}{2}=100\\u{mL}$.', '$100\\u{mL}$。') },
    tip: T('أخذ جزء من محلول لا يغير تركيزه، بل عدد المولات فقط.', 'Taking a portion changes the moles, not the concentration.', '取出部分溶液浓度不变。'),
    trap: T('$V$ هو حجم المحلول لا حجم الماء المضاف.', '$V$ is the solution volume, not the water added.', '$V$ 是溶液体积。')
  };
  L['c-atom'] = {
    lead: T('الذرة: نواة (بروتونات ونيوترونات) وإلكترونات. العدد الذري يحدد العنصر، والنظائر تختلف في النيوترونات.', 'An atom: nucleus (protons, neutrons) plus electrons. Atomic number defines the element; isotopes differ in neutrons.', '原子由原子核（质子、中子）和核外电子构成。'),
    ki: T(['$A=Z+N$: العدد الكتلي = البروتونات + النيوترونات.', 'في الذرة المتعادلة عدد الإلكترونات = $Z$.', 'النظائر: نفس $Z$ واختلاف $N$ (مثل ' + c('^12C') + ' و ' + c('^14C') + ').', 'التوزيع الإلكتروني: $1s^2 2s^2 2p^6 3s^2 3p^6 4s^2\\dots$', 'إلكترونات التكافؤ تحدد الخواص الكيميائية.'],
      ['$A=Z+N$: mass number = protons + neutrons.', 'In a neutral atom, electrons = $Z$.', 'Isotopes: same $Z$, different $N$ (e.g. carbon‑12, carbon‑14).', 'Configuration: $1s^2 2s^2 2p^6 3s^2 3p^6 4s^2\\dots$', 'Valence electrons decide chemical properties.'],
      ['质量数=质子数+中子数。', '核外电子数=质子数。', '同位素。', '电子排布式。', '最外层电子决定化学性质。']),
    f: [{ m: 'A=Z+N' }],
    ex: { q: T('أيون ' + c('^35Cl^-') + ': كم بروتونًا ونيوترونًا وإلكترونًا؟', 'Chloride ion ' + c('^35Cl^-') + ': protons, neutrons, electrons?', c('^35Cl^-') + ' 的质子、中子、电子数？'), s: T('$Z=17$ بروتونًا.\n$N=35-17=18$.\nالإلكترونات $17+1=18$.', '$Z=17$ protons.\n$N=18$.\nElectrons $18$.', '17、18、18。') },
    tip: T('الأيون السالب يكسب إلكترونات، والموجب يفقد.', 'Anions gain electrons; cations lose them.', '阴离子得电子，阳离子失电子。'),
    trap: T('الهيدروجين العادي ليس فيه نيوترونات.', 'Ordinary hydrogen has no neutron.', '普通氢原子无中子。')
  };
  L['c-period'] = {
    lead: T('الجدول الدوري مرتب بالعدد الذري؛ الخواص تتكرر دوريًا مع إلكترونات التكافؤ.', 'The periodic table is ordered by atomic number; properties repeat with valence electrons.', '元素周期表按原子序数排列，性质呈周期性变化。'),
    ki: T(['عبر الدورة (يسارًا ← يمينًا): ينقص نصف القطر وتزداد السالبية الكهربائية واللافلزية.', 'نزولًا في المجموعة: يزداد نصف القطر وتزداد الفلزية.', 'أعلى حمض أكسجيني للكلور ' + c('HClO4') + ' هو الأقوى.', 'حمضية الهيدريدات في الدورة الثالثة: ' + c('H2S') + ' < HCl.', 'عناصر المجموعة الواحدة متشابهة كيميائيًا (Na و K).'],
      ['Across a period (left → right): radius decreases, electronegativity and non‑metallic character increase.', 'Down a group: radius and metallic character increase.', 'Chlorine’s highest oxoacid ' + c('HClO4') + ' is the strongest.', 'Hydride acidity in period 3: ' + c('H2S') + ' < HCl.', 'Elements in one group behave alike (Na and K).'],
      ['同周期从左到右半径减小，非金属性增强。', '同主族从上到下金属性增强。', c('HClO4') + ' 是最强含氧酸。', '氢化物酸性。', '同主族性质相似。']),
    f: [{ m: '\\text{period}=\\text{shells}, \\text{group}=\\text{valence } e^-' }],
    ex: { q: T('رتّب تصاعديًا حسب نصف القطر: Na، Mg، Cl.', 'Order by increasing radius: Na, Mg, Cl.', '按原子半径由小到大排列：Na、Mg、Cl。'), s: T('نفس الدورة، ونصف القطر يقل يمينًا.\nCl < Mg < Na.', 'Same period, radius decreases to the right.\nCl < Mg < Na.', 'Cl < Mg < Na。') },
    tip: T('ارسم الجزء الصغير من الجدول (الدورات ١–٣) في ذهنك.', 'Keep a mental map of periods 1–3.', '熟记前三周期。'),
    trap: T('الغازات النبيلة لا تُقارن عادةً في السالبية الكهربائية.', 'Noble gases are usually excluded from electronegativity trends.', '稀有气体一般不比较电负性。')
  };
  L['c-bond'] = {
    lead: T('الروابط الأيونية بين فلز ولافلز، والتساهمية بين لافلزات، وقد تكون قطبية أو غير قطبية.', 'Ionic bonds form between metals and non‑metals; covalent bonds between non‑metals, polar or non‑polar.', '离子键（金属与非金属）、共价键（非金属间，分极性与非极性）。'),
    ki: T(['NaCl و KCl مركبات أيونية.', c('H2O') + ' و ' + c('CO2') + ' و ' + c('SO2') + ' مركبات تساهمية.', 'الرابطة بين ذرتين متماثلتين غير قطبية (' + c('Cl2') + ').', 'الجزيء غير القطبي قد يحوي روابط قطبية إذا كان متماثلًا (' + c('CO2') + ').', 'الروابط الهيدروجينية ترفع درجة غليان الماء.'],
      ['NaCl, KCl are ionic compounds.', c('H2O') + ', ' + c('CO2') + ', ' + c('SO2') + ' are covalent.', 'A bond between identical atoms is non‑polar (' + c('Cl2') + ').', 'A symmetric molecule can be non‑polar despite polar bonds (' + c('CO2') + ').', 'Hydrogen bonds raise the boiling point of water.'],
      ['离子化合物。', '共价化合物。', '非极性键。', '极性键可组成非极性分子。', '氢键。']),
    f: [{ m: '\\ce{Na^+ + Cl^- -> NaCl}' }],
    ex: { q: T('هل ' + c('NaOH') + ' فيه رابطة تساهمية؟', 'Does ' + c('NaOH') + ' contain a covalent bond?', c('NaOH') + ' 含共价键吗？'), s: T('بين ' + c('Na^+') + ' و ' + c('OH^-') + ' رابطة أيونية.\nداخل ' + c('OH^-') + ' رابطة تساهمية. إذن نعم.', 'Ionic between ' + c('Na^+') + ' and ' + c('OH^-') + '.\nCovalent within ' + c('OH^-') + '. So yes.', '含离子键和共价键。') },
    tip: T('الأمونيوم ' + c('NH4^+') + ' يكوّن مركبات أيونية رغم عدم وجود فلز.', 'Ammonium ' + c('NH4^+') + ' forms ionic compounds without a metal.', '铵盐是离子化合物。'),
    trap: T('ليس كل مركب فيه فلز أيونيًا تمامًا، لكن في CSCA اعتبر مركبات Na و K أيونية.', 'Not every metal compound is purely ionic, but in CSCA treat Na/K compounds as ionic.', '钠钾化合物按离子化合物处理。')
  };
  L['c-redox'] = {
    lead: T('الأكسدة فقد إلكترونات وارتفاع عدد التأكسد، والاختزال كسب إلكترونات وانخفاضه.', 'Oxidation = losing electrons (oxidation number rises); reduction = gaining electrons (it falls).', '氧化：失电子化合价升高；还原：得电子化合价降低。'),
    ki: T(['مجموع أعداد التأكسد في المركب = صفر، وفي الأيون = شحنته.', 'العامل المؤكسد يُختزل، والعامل المختزل يتأكسد.', 'O غالبًا $-2$ و H غالبًا $+1$ والفلزات القلوية $+1$.', c('Cl2') + ' يؤكسد ' + c('Fe^2+') + ' إلى ' + c('Fe^3+') + '.', 'الإلكترونات المفقودة = الإلكترونات المكتسبة (أساس الموازنة).'],
      ['Oxidation numbers sum to zero in a compound, to the charge in an ion.', 'The oxidising agent is reduced; the reducing agent is oxidised.', 'O usually $-2$, H usually $+1$, alkali metals $+1$.', c('Cl2') + ' oxidises ' + c('Fe^2+') + ' to ' + c('Fe^3+') + '.', 'Electrons lost = electrons gained (basis of balancing).'],
      ['化合价代数和为零。', '氧化剂被还原。', '常见元素化合价。', '氯气氧化亚铁离子。', '得失电子守恒。']),
    f: [{ m: '\\ce{2Fe^2+ + Cl2 -> 2Fe^3+ + 2Cl^-}' }],
    ex: { q: T('ما عدد تأكسد Mn في ' + c('KMnO4') + '؟', 'Oxidation number of Mn in ' + c('KMnO4') + '?', c('KMnO4') + ' 中 Mn 的化合价？'), s: T('$+1+x+4(-2)=0$.\n$x=+7$.', '$+1+x-8=0$.\n$x=+7$.', '$+7$。') },
    tip: T('«يفقد يتأكسد، يكسب يُختزل».', '“LEO the lion says GER”: Lose Electrons Oxidation, Gain Electrons Reduction.', '升失氧，降得还。'),
    trap: T('العامل المؤكسد هو الذي يُختزل — لا تعكس!', 'The oxidising agent is the one reduced — don’t flip it!', '氧化剂被还原。')
  };
  L['c-ionic'] = {
    lead: T('الإلكتروليتات القوية تتأين كليًا، والضعيفة جزئيًا. المعادلات الأيونية تُظهر الأيونات المشاركة فقط.', 'Strong electrolytes ionise fully, weak ones partly. Net ionic equations show only the ions that react.', '强电解质完全电离，弱电解质部分电离；离子方程式只写参加反应的离子。'),
    ki: T(['أحماض قوية: HCl و ' + c('HNO3') + ' و ' + c('H2SO4') + '؛ قواعد قوية: NaOH و KOH؛ ومعظم الأملاح.', 'إلكتروليتات ضعيفة: ' + c('CH3COOH') + ' و ' + c('NH3·H2O') + ' و ' + c('H2O') + '.', 'في المعادلة الأيونية تُكتب المواد غير الذائبة والغازات والأكاسيد والإلكتروليتات الضعيفة بصيغتها.', 'لا تتعايش أيونات تكوّن راسبًا أو غازًا أو ماءً.', 'الكشف عن ' + c('Cl^-') + ': ' + c('AgNO3') + ' مع ' + c('HNO3') + ' المخفف ← راسب أبيض.'],
      ['Strong acids: HCl, ' + c('HNO3') + ', ' + c('H2SO4') + '; strong bases: NaOH, KOH; most salts.', 'Weak electrolytes: ' + c('CH3COOH') + ', ' + c('NH3·H2O') + ', ' + c('H2O') + '.', 'In net ionic equations write insoluble solids, gases, oxides and weak electrolytes as formulas.', 'Ions that form a precipitate, gas or water cannot coexist.', 'Test for ' + c('Cl^-') + ': ' + c('AgNO3') + ' with dilute ' + c('HNO3') + ' → white precipitate.'],
      ['强电解质。', '弱电解质。', '离子方程式书写规则。', '离子共存。', '氯离子检验。']),
    f: [{ m: '\\ce{Ag^+ + Cl^- -> AgCl}' }, { m: '\\ce{Ba^2+ + SO4^2- -> BaSO4}' }, { m: '\\ce{H^+ + OH^- -> H2O}' }],
    ex: { q: T('اكتب المعادلة الأيونية لتفاعل ' + c('CaCO3') + ' مع HCl.', 'Write the net ionic equation for ' + c('CaCO3') + ' + HCl.', '写出 ' + c('CaCO3') + ' 与盐酸反应的离子方程式。'), s: T(c('CaCO3') + ' غير ذائب فيُكتب بصيغته.\n' + c('CaCO3 + 2H^+ -> Ca^2+ + CO2 + H2O') + '.', c('CaCO3') + ' is insoluble — keep the formula.\n' + c('CaCO3 + 2H^+ -> Ca^2+ + CO2 + H2O') + '.', c('CaCO3 + 2H^+ -> Ca^2+ + CO2 + H2O') + '。') },
    tip: T('في أسئلة التعايش انتبه لشرط الوسط: حمضي ($H^+$) أو قاعدي ($OH^-$).', 'In coexistence questions, watch the medium: acidic ($H^+$) or basic ($OH^-$).', '注意题干隐含的酸碱性。'),
    trap: T(c('HCO3^-') + ' لا يتعايش مع $H^+$ ولا مع $OH^-$.', c('HCO3^-') + ' coexists with neither $H^+$ nor $OH^-$.', c('HCO3^-') + ' 与 H⁺、OH⁻ 都不共存。')
  };
  L['c-rate'] = {
    lead: T('سرعة التفاعل تتأثر بالتركيز والحرارة والحفاز ومساحة السطح. الاتزان ديناميكي: السرعتان متساويتان.', 'Rate depends on concentration, temperature, catalyst and surface area. Equilibrium is dynamic: equal forward and reverse rates.', '反应速率受浓度、温度、催化剂、接触面积影响；化学平衡是动态平衡。'),
    ki: T(['علامة الاتزان: $v_{forward}=v_{reverse}$ وثبات التراكيز (لا تساويها).', 'مبدأ لوشاتلييه: النظام يعاكس التغيير المفروض عليه.', 'رفع الحرارة يزيح الاتزان نحو التفاعل الماص.', 'رفع الضغط يزيح نحو عدد مولات غاز أقل.', 'الحفاز يسرّع التفاعلين بالقدر نفسه ولا يزيح الاتزان.'],
      ['Equilibrium sign: $v_{forward}=v_{reverse}$ and constant (not equal) concentrations.', 'Le Chatelier: the system opposes the imposed change.', 'Raising temperature shifts toward the endothermic direction.', 'Raising pressure shifts toward fewer gas moles.', 'A catalyst speeds both directions equally; no shift.'],
      ['平衡标志：正逆速率相等，浓度不变。', '勒夏特列原理。', '升温向吸热方向移动。', '加压向气体分子数减小方向移动。', '催化剂不影响平衡。']),
    f: [{ m: 'v=\\frac{\\Delta c}{\\Delta t}' }, { m: 'K=\\frac{[C]^c[D]^d}{[A]^a[B]^b}' }],
    ex: { q: T('للتفاعل الطارد ' + c('2SO2 + O2 <=> 2SO3') + '، كيف نزيد ' + c('SO3') + '؟', 'For exothermic ' + c('2SO2 + O2 <=> 2SO3') + ', how to increase ' + c('SO3') + '?', '放热反应 ' + c('2SO2 + O2 <=> 2SO3') + '，如何提高 ' + c('SO3') + '？'), s: T('طارد للحرارة: نخفض الحرارة.\nالمولات $3\\to 2$: نرفع الضغط.', 'Exothermic: lower the temperature.\nMoles $3\\to 2$: raise the pressure.', '降温、加压。') },
    tip: T('إضافة غاز خامل عند حجم ثابت لا تزيح الاتزان.', 'Adding an inert gas at constant volume causes no shift.', '恒容充稀有气体平衡不移动。'),
    trap: T('الاتزان لا يعني تساوي التراكيز!', 'Equilibrium does not mean equal concentrations!', '平衡不等于浓度相等。')
  };
  L['c-thermo'] = {
    lead: T('كل تفاعل يصاحبه تغير في الطاقة: طارد ($\\Delta H<0$) أو ماص ($\\Delta H>0$).', 'Every reaction involves an energy change: exothermic ($\\Delta H<0$) or endothermic ($\\Delta H>0$).', '放热反应 $\\Delta H<0$，吸热反应 $\\Delta H>0$。'),
    ki: T(['الاحتراق والتعادل ومعظم الاتحادات طاردة للحرارة.', 'تفكك ' + c('CaCO3') + ' وتفاعل C مع ' + c('H2O') + ' ماصّان.', 'كسر الروابط يمتص طاقة، وتكوينها يطلق طاقة.', 'قانون هس: $\\Delta H$ لا يعتمد على المسار.', 'المعادلة الكيميائية الحرارية تحدد الحالة الفيزيائية لكل مادة.'],
      ['Combustion, neutralisation and most combinations are exothermic.', 'Decomposing ' + c('CaCO3') + ' and C + ' + c('H2O') + ' are endothermic.', 'Breaking bonds absorbs energy; forming bonds releases it.', 'Hess’s law: $\\Delta H$ is path‑independent.', 'Thermochemical equations specify each state.'],
      ['燃烧、中和多为放热。', '吸热反应示例。', '断键吸热，成键放热。', '盖斯定律。', '热化学方程式注明状态。']),
    f: [{ m: '\\Delta H=E_{\\text{broken}}-E_{\\text{formed}}' }],
    ex: { q: T('إذا كان $\\Delta H=-286\\u{kJ/mol}$ لاحتراق ' + c('H2') + '، فكم الطاقة من $4\\u{g}$ هيدروجين؟', 'If $\\Delta H=-286\\u{kJ/mol}$ for burning ' + c('H2') + ', energy from $4\\u{g}$?', '4 g 氢气燃烧放热多少？'), s: T('$n=2\\u{mol}$.\nالطاقة $2\\times 286=572\\u{kJ}$ منبعثة.', '$n=2\\u{mol}$.\n$572\\u{kJ}$ released.', '放出 572 kJ。') },
    tip: T('الإشارة السالبة لـ $\\Delta H$ تعني طاقة منبعثة.', 'A negative $\\Delta H$ means energy released.', '负号表示放热。'),
    trap: T('الحاجة للتسخين لبدء التفاعل لا تعني أنه ماص.', 'Needing heat to start does not make a reaction endothermic.', '需要加热的不一定是吸热反应。')
  };
  L['c-acid'] = {
    lead: T('الرقم الهيدروجيني $pH=-\\lg[H^+]$. تميؤ الأملاح يجعل محاليلها حمضية أو قاعدية.', '$pH=-\\lg[H^+]$. Salt hydrolysis makes solutions acidic or basic.', '$pH=-\\lg[H^+]$；盐类水解。'),
    ki: T(['عند $25°C$: $pH<7$ حمضي، $=7$ متعادل، $>7$ قاعدي.', 'تباع الشمس: أحمر في الحمض وأزرق في القاعدة؛ الفينولفثالين: وردي في القاعدة.', 'ملح حمض قوي وقاعدة ضعيفة (' + c('AlCl3') + '، ' + c('NH4Cl') + ') محلوله حمضي.', 'ملح قاعدة قوية وحمض ضعيف (' + c('Na2CO3') + '، ' + c('CH3COONa') + ') محلوله قاعدي.', '$K_w=[H^+][OH^-]=10^{-14}$ عند $25°C$.'],
      ['At $25°C$: $pH<7$ acidic, $=7$ neutral, $>7$ basic.', 'Litmus: red in acid, blue in base; phenolphthalein: pink in base.', 'Salt of strong acid + weak base (' + c('AlCl3') + ', ' + c('NH4Cl') + '): acidic.', 'Salt of strong base + weak acid (' + c('Na2CO3') + ', ' + c('CH3COONa') + '): basic.', '$K_w=[H^+][OH^-]=10^{-14}$ at $25°C$.'],
      ['pH 与酸碱性。', '指示剂颜色。', '强酸弱碱盐显酸性。', '强碱弱酸盐显碱性。', '水的离子积。']),
    f: [{ m: 'pH=-\\lg[H^+]' }, { m: 'K_w=10^{-14}' }],
    ex: { q: T('ما pH لمحلول NaOH تركيزه $0.01\\u{mol/L}$؟', 'pH of $0.01\\u{mol/L}$ NaOH?', '0.01 mol/L NaOH 的 pH？'), s: T('$[OH^-]=10^{-2}$ إذن $[H^+]=10^{-12}$.\n$pH=12$.', '$[OH^-]=10^{-2}$, so $[H^+]=10^{-12}$.\n$pH=12$.', '$pH=12$。') },
    tip: T('«من يكون أقوى يحدد الطبع»: الحمض القوي يغلب في الملح فيصبح حمضيًا.', 'The stronger parent decides: a strong‑acid salt solution turns acidic.', '谁强显谁性。'),
    trap: T('تخفيف حمض قوي 10 مرات يرفع pH بمقدار 1 فقط.', 'Diluting a strong acid 10× raises pH by only 1.', '强酸稀释 10 倍 pH 加 1。')
  };
  L['c-electro'] = {
    lead: T('الخلية الجلفانية تحول الطاقة الكيميائية إلى كهربائية، والتحليل الكهربائي يعكس ذلك.', 'A galvanic cell converts chemical to electrical energy; electrolysis does the reverse.', '原电池化学能转化为电能，电解池电能转化为化学能。'),
    ki: T(['في الخلية الجلفانية: القطب السالب (الأكثر نشاطًا) يتأكسد، والموجب يحدث عنده اختزال.', 'في التحليل الكهربائي: الأنود (المتصل بالموجب) أكسدة، والكاثود اختزال.', 'الأكسدة دائمًا عند الأنود، والاختزال دائمًا عند الكاثود.', 'الإلكترونات تتحرك في السلك من السالب إلى الموجب.', 'الكيمياء الكمية: $1\\u{mol}$ إلكترونات يرسب $1\\u{mol}$ من Na أو $\\frac{1}{2}\\u{mol}$ من Cu.'],
      ['Galvanic cell: the negative (more active) electrode is oxidised; reduction at the positive.', 'Electrolysis: anode (to +) oxidation, cathode reduction.', 'Oxidation always at the anode; reduction always at the cathode.', 'Electrons flow through the wire from negative to positive.', '$1\\u{mol}$ of electrons deposits $1\\u{mol}$ Na or $\\frac{1}{2}\\u{mol}$ Cu.'],
      ['原电池负极氧化。', '电解池阳极氧化。', '阳极氧化，阴极还原。', '电子由负极流向正极。', '电子守恒计算。']),
    f: [{ m: '\\ce{Zn - 2e^- -> Zn^2+}', l: T('القطب السالب', 'negative electrode', '负极') }, { m: '\\ce{2H^+ + 2e^- -> H2}', l: T('القطب الموجب', 'positive electrode', '正极') }],
    ex: { q: T('في خلية Zn–Cu في محلول ' + c('H2SO4') + '، أين يتصاعد ' + c('H2') + '؟', 'In a Zn–Cu cell in ' + c('H2SO4') + ', where is ' + c('H2') + ' evolved?', 'Zn-Cu 原电池中哪极产生氢气？'), s: T('Zn أنشط فهو القطب السالب ويذوب.\nيتصاعد ' + c('H2') + ' عند Cu (القطب الموجب).', 'Zn is more active → negative, dissolves.\n' + c('H2') + ' forms on Cu (positive).', '铜极（正极）产生氢气。') },
    tip: T('«أنود = أكسدة» يبدآن بحرف علة في الإنجليزية: Anode–Oxidation.', 'Vowels go together: Anode–Oxidation; consonants: Cathode–Reduction.', '阳氧阴还。'),
    trap: T('في الشحن تنعكس التفاعلات، لكن الأكسدة تبقى عند الأنود.', 'On charging reactions reverse, but oxidation is still at the anode.', '充电时阳极仍发生氧化。')
  };
  L['c-metal'] = {
    lead: T('الصوديوم والألومنيوم والحديد ومركباتها: تفاعلات مميزة وألوان واختبارات.', 'Sodium, aluminium, iron and their compounds: characteristic reactions, colours and tests.', '钠、铝、铁及其化合物。'),
    ki: T(['Na يتفاعل بعنف مع الماء: ' + c('2Na + 2H2O -> 2NaOH + H2') + '، ولهب الصوديوم أصفر.', 'Al مذبذب: ' + c('Al(OH)3') + ' يذوب في الحمض والقاعدة.', 'Fe و Al يُخمَّلان في ' + c('HNO3') + ' أو ' + c('H2SO4') + ' المركزين عند درجة الغرفة.', c('Fe^3+') + ' مع KSCN يعطي لونًا أحمر دمويًا.', 'كربونات Na و K و ' + c('NH4^+') + ' ذائبة، ومعظم الكربونات الأخرى غير ذائبة.'],
      ['Na reacts violently with water: ' + c('2Na + 2H2O -> 2NaOH + H2') + '; sodium flame is yellow.', 'Al is amphoteric: ' + c('Al(OH)3') + ' dissolves in acid and base.', 'Fe and Al are passivated by concentrated ' + c('HNO3') + '/' + c('H2SO4') + ' at room temperature.', c('Fe^3+') + ' with KSCN gives a blood‑red colour.', 'Na, K and ' + c('NH4^+') + ' carbonates are soluble; most others are not.'],
      ['钠与水反应，焰色黄。', '铝及氢氧化铝两性。', '常温钝化。', 'Fe³⁺ 遇 KSCN 变红。', '碳酸盐溶解性。']),
    f: [{ m: '\\ce{2Al + 2NaOH + 2H2O -> 2NaAlO2 + 3H2}' }, { m: '\\ce{Fe^3+ + 3SCN^- -> Fe(SCN)3}' }],
    ex: { q: T('كيف تميّز ' + c('Na2CO3') + ' من ' + c('NaHCO3') + ' الصلبين؟', 'How to tell solid ' + c('Na2CO3') + ' from ' + c('NaHCO3') + '?', '如何鉴别 ' + c('Na2CO3') + ' 与 ' + c('NaHCO3') + ' 固体？'), s: T('نسخّن كلًا منهما.\n' + c('NaHCO3') + ' يتفكك ويطلق ' + c('CO2') + ' يعكّر ماء الجير، أما ' + c('Na2CO3') + ' فمستقر.', 'Heat each.\n' + c('NaHCO3') + ' decomposes releasing ' + c('CO2') + ' (turns limewater milky); ' + c('Na2CO3') + ' is stable.', '加热，' + c('NaHCO3') + ' 分解产生 ' + c('CO2') + '。') },
    tip: T('ألوان اللهب: Na أصفر، K بنفسجي (عبر زجاج الكوبالت)، Cu أخضر، Ca برتقالي محمر.', 'Flame colours: Na yellow, K violet (through cobalt glass), Cu green, Ca brick‑red.', '焰色反应颜色。'),
    trap: T('التخميل تفاعل كيميائي يكوّن طبقة أكسيد — ليس «عدم تفاعل».', 'Passivation is a reaction forming an oxide layer — not “no reaction”.', '钝化是化学变化。')
  };
  L['c-nonmetal'] = {
    lead: T('الكلور والكبريت والنيتروجين والسيليكون: خواص، تحضير، واختبارات الكشف.', 'Chlorine, sulfur, nitrogen and silicon: properties, preparation and tests.', '氯、硫、氮、硅及其化合物。'),
    ki: T([c('Cl2') + ' غاز أصفر مخضر سام؛ ' + c('HClO') + ' مبيّض بالأكسدة.', c('SO2') + ' يبيّض بالاتحاد (عكوس) ويزيل لون البرمنجنات (اختزال).', c('H2SO4') + ' المركز: ماص للماء (تجفيف)، نازع للماء (تفحم السكر)، مؤكسد قوي.', c('NH3') + ' الغاز القاعدي الوحيد الشائع، يزرّق ورق تباع الشمس الأحمر المبلل.', c('CO2') + ' يعكّر ماء الجير؛ ' + c('NO2') + ' غاز بني محمر.'],
      [c('Cl2') + ' is a toxic yellow‑green gas; ' + c('HClO') + ' bleaches by oxidation.', c('SO2') + ' bleaches by combination (reversible) and decolourises permanganate (reduction).', 'Concentrated ' + c('H2SO4') + ': hygroscopic (drying), dehydrating (chars sugar), strong oxidiser.', c('NH3') + ' is the common basic gas; turns moist red litmus blue.', c('CO2') + ' turns limewater milky; ' + c('NO2') + ' is red‑brown.'],
      ['氯气黄绿色有毒。', '二氧化硫漂白可逆。', '浓硫酸三大特性。', '氨气是碱性气体。', '常见气体颜色与检验。']),
    f: [{ m: '\\ce{MnO2 + 4HCl -> MnCl2 + Cl2 + 2H2O}', l: T('تحضير الكلور', 'chlorine preparation', '实验室制氯气') }, { m: '\\ce{2NH4Cl + Ca(OH)2 -> CaCl2 + 2NH3 + 2H2O}' }],
    ex: { q: T('لماذا لا يُجفف ' + c('NH3') + ' بحمض الكبريتيك المركز؟', 'Why can’t ' + c('NH3') + ' be dried with concentrated ' + c('H2SO4') + '?', '为什么不能用浓硫酸干燥氨气？'), s: T(c('NH3') + ' قاعدي فيتفاعل مع الحمض.\nنستخدم الجير الصودي (قاعدي) بدلًا منه.', c('NH3') + ' is basic and reacts with the acid.\nUse soda lime instead.', '氨气与硫酸反应，用碱石灰干燥。') },
    tip: T('احفظ ألوان الغازات: ' + c('Cl2') + ' أصفر مخضر، ' + c('NO2') + ' بني محمر، والباقي غالبًا عديم اللون.', 'Gas colours: ' + c('Cl2') + ' yellow‑green, ' + c('NO2') + ' red‑brown; most others colourless.', '记住常见气体颜色。'),
    trap: T('«امتصاص الماء» (تجفيف) ≠ «نزع الماء» (تفحم).', 'Water absorption (drying) ≠ dehydration (charring).', '吸水性≠脱水性。')
  };
  L['c-org'] = {
    lead: T('الهيدروكربونات: الألكانات (روابط أحادية)، الألكينات (مزدوجة)، الألكاينات (ثلاثية)، والبنزين (حلقي أروماتي).', 'Hydrocarbons: alkanes (single bonds), alkenes (double), alkynes (triple) and benzene (aromatic ring).', '烃：烷烃、烯烃、炔烃与苯。'),
    ki: T(['الألكانات $C_nH_{2n+2}$ تتفاعل بالاستبدال مع ' + c('Cl2') + ' في الضوء.', 'الألكينات $C_nH_{2n}$ تتفاعل بالإضافة وتزيل لون البروم و ' + c('KMnO4') + '.', 'المتماثلات (السلسلة المتجانسة): نفس البنية وتختلف بـ ' + c('CH2') + '.', 'المتشكلات: نفس الصيغة الجزيئية وبنية مختلفة.', 'لإيجاد الصيغة من الاحتراق: احسب نسبة C:H من ' + c('CO2') + ' و ' + c('H2O') + '.'],
      ['Alkanes $C_nH_{2n+2}$ undergo substitution with ' + c('Cl2') + ' in light.', 'Alkenes $C_nH_{2n}$ undergo addition and decolourise bromine and ' + c('KMnO4') + '.', 'Homologues: same structure type, differing by ' + c('CH2') + '.', 'Isomers: same molecular formula, different structure.', 'From combustion: find C:H from ' + c('CO2') + ' and ' + c('H2O') + '.'],
      ['烷烃取代反应。', '烯烃加成反应。', '同系物。', '同分异构体。', '燃烧法确定分子式。']),
    f: [{ m: '\\ce{CH4 + Cl2 -> CH3Cl + HCl}' }, { m: '\\ce{CH2=CH2 + Br2 -> CH2BrCH2Br}' }],
    ex: { q: T('هيدروكربون ينتج $0.3\\u{mol}$ ' + c('CO2') + ' و $0.4\\u{mol}$ ' + c('H2O') + ' من $0.1\\u{mol}$. ما صيغته؟', '$0.1\\u{mol}$ hydrocarbon gives $0.3\\u{mol}$ ' + c('CO2') + ' and $0.4\\u{mol}$ ' + c('H2O') + '. Formula?', '0.1 mol 烃燃烧生成 0.3 mol CO₂、0.4 mol H₂O，求分子式。'), s: T('C: $\\frac{0.3}{0.1}=3$.\nH: $\\frac{0.8}{0.1}=8$.\n' + c('C3H8') + ' (بروبان).', 'C: 3; H: 8.\n' + c('C3H8') + ' (propane).', c('C3H8') + '。') },
    tip: T('الإيثين يُميَّز من الإيثان بماء البروم.', 'Ethene vs ethane: bromine water.', '溴水鉴别乙烯与乙烷。'),
    trap: T('البنزين لا يزيل لون ماء البروم بالإضافة (قد يستخلصه فقط).', 'Benzene doesn’t decolourise bromine water by addition (it may extract it).', '苯不与溴水加成。')
  };
  L['c-func'] = {
    lead: T('الكحولات والأحماض الكربوكسيلية والإسترات والفينول: المجموعة الوظيفية تحدد التفاعلات.', 'Alcohols, carboxylic acids, esters and phenol: the functional group decides the reactions.', '醇、羧酸、酯、酚：官能团决定性质。'),
    ki: T(['الإيثانول ' + c('C2H5OH') + ' يتفاعل مع Na ويطلق ' + c('H2') + '.', 'حمض الأسيتيك ' + c('CH3COOH') + ' حمض ضعيف لكنه أقوى من حمض الكربونيك.', 'الأسترة: حمض + كحول ⇌ إستر + ماء (بحفاز ' + c('H2SO4') + ' مركز).', 'الإسترات تتحلل مائيًا في الحمض أو القاعدة.', 'الفينول: أضعف من حمض الكربونيك، ويعطي لونًا بنفسجيًا مع ' + c('FeCl3') + '.'],
      ['Ethanol ' + c('C2H5OH') + ' reacts with Na releasing ' + c('H2') + '.', 'Acetic acid ' + c('CH3COOH') + ' is weak but stronger than carbonic acid.', 'Esterification: acid + alcohol ⇌ ester + water (conc. ' + c('H2SO4') + ' catalyst).', 'Esters hydrolyse in acid or base.', 'Phenol: weaker than carbonic acid; purple with ' + c('FeCl3') + '.'],
      ['乙醇与钠反应。', '乙酸酸性强于碳酸。', '酯化反应。', '酯的水解。', '苯酚遇 FeCl₃ 显紫色。']),
    f: [{ m: '\\ce{CH3COOH + C2H5OH <=> CH3COOC2H5 + H2O}', l: T('الأسترة', 'esterification', '酯化') }, { m: '\\ce{2C2H5OH + 2Na -> 2C2H5ONa + H2}' }],
    ex: { q: T('ما كتلة الإيثانول التي تعطي $1.12\\u{L}$ ' + c('H2') + ' (قياسي) مع Na؟', 'What mass of ethanol gives $1.12\\u{L}$ ' + c('H2') + ' (STP) with Na?', '多少克乙醇与钠反应生成 1.12 L 氢气？'), s: T('$n(H_2)=0.05\\u{mol}$ إذن $n(C_2H_5OH)=0.1\\u{mol}$.\n$m=0.1\\times 46=4.6\\u{g}$.', '$n(H_2)=0.05$, so ethanol $0.1\\u{mol}$.\n$m=4.6\\u{g}$.', '$4.6\\u{g}$。') },
    tip: T('رتّب الحمضية: حمض الأسيتيك > حمض الكربونيك > الفينول > الماء > الإيثانول.', 'Acidity: acetic acid > carbonic acid > phenol > water > ethanol.', '酸性顺序。'),
    trap: T('الإستر لا يتفاعل مع Na — لا يوجد هيدروجين نشط.', 'Esters don’t react with Na — no active hydrogen.', '酯不与钠反应。')
  };
})();
