/* Mathematics lessons — trilingual content (AR / EN / ZH). Math in $…$ renders RTL with Arabic symbols in Arabic mode. */
(function () {
  const L = window.LESSONS = window.LESSONS || {};
  const T = (ar, en, zh) => ({ ar, en, zh });
  const K = (ar, en, zh) => ({ ar, en, zh });

  L['m-sets'] = {
    lead: T('المجموعة تجمع عناصر محددة دون تكرار. في CSCA تأتي أسئلة الاتحاد والتقاطع والمكمّلة، والشرط الكافي واللازم، غالبًا في أول الاختبار.',
      'A set collects distinct, well‑defined elements. CSCA usually opens with union, intersection, complement and necessary/sufficient‑condition questions.',
      '集合由确定的、互不相同的元素组成。CSCA 常在开头考查交集、并集、补集以及充分必要条件。'),
    ki: K(['$x\\in A$ تعني أن $x$ عنصر في $A$، و $A\\subseteq B$ تعني أن كل عنصر في $A$ موجود في $B$.', 'الاتحاد $A\\cup B$: ما ينتمي لأحدهما على الأقل؛ التقاطع $A\\cap B$: المشترك بينهما.', 'المكمّلة: عناصر المجموعة الشاملة $U$ غير الموجودة في $A$.', 'عدد المجموعات الجزئية لمجموعة فيها $n$ عنصرًا هو $2^n$.', 'إذا كان $p\\Rightarrow q$ فإن $p$ شرط كافٍ لـ $q$، و $q$ شرط لازم لـ $p$.'],
      ['$x\\in A$ means $x$ is an element of $A$; $A\\subseteq B$ means every element of $A$ is in $B$.', 'Union $A\\cup B$: in at least one; intersection $A\\cap B$: in both.', 'Complement: elements of the universal set $U$ not in $A$.', 'A set with $n$ elements has $2^n$ subsets ($2^n-1$ proper subsets).', 'If $p\\Rightarrow q$, then $p$ is sufficient for $q$ and $q$ is necessary for $p$.'],
      ['$x\\in A$ 表示 $x$ 属于 $A$；$A\\subseteq B$ 表示 $A$ 的元素都在 $B$ 中。', '并集 $A\\cup B$：至少属于一个；交集 $A\\cap B$：同时属于两个。', '补集：全集 $U$ 中不属于 $A$ 的元素。', '$n$ 个元素的集合有 $2^n$ 个子集。', '若 $p\\Rightarrow q$，则 $p$ 是 $q$ 的充分条件，$q$ 是 $p$ 的必要条件。']),
    f: [{ m: '|A\\cup B|=|A|+|B|-|A\\cap B|', l: T('مبدأ الاحتواء والاستبعاد', 'Inclusion–exclusion', '容斥原理') }, { m: '2^n', l: T('عدد المجموعات الجزئية', 'number of subsets', '子集个数') }],
    ex: { q: T('إذا كانت $A=\\{x|-1<x<3\\}$ و $B=\\{x|x\\ge 2\\}$ فأوجد $A\\cap B$ و $A\\cup B$.', 'If $A=\\{x|-1<x<3\\}$ and $B=\\{x|x\\ge 2\\}$, find $A\\cap B$ and $A\\cup B$.', '设 $A=\\{x|-1<x<3\\}$，$B=\\{x|x\\ge 2\\}$，求 $A\\cap B$、$A\\cup B$。'),
      s: T('نرسم المجموعتين على خط الأعداد.\nالمشترك: $2\\le x<3$ إذن $A\\cap B=[2,3)$.\nالاتحاد: $x>-1$ إذن $A\\cup B=(-1,+\\infty)$.', 'Draw both on a number line.\nOverlap: $2\\le x<3$, so $A\\cap B=[2,3)$.\nTogether: $x>-1$, so $A\\cup B=(-1,+\\infty)$.', '在数轴上表示两个集合。\n$A\\cap B=[2,3)$。\n$A\\cup B=(-1,+\\infty)$。') },
    tip: T('ارسم خط الأعداد دائمًا، وانتبه لنقاط الطرف: مغلقة [ ] أم مفتوحة ( ).', 'Always sketch a number line and watch endpoints: closed [ ] or open ( ).', '画数轴，注意端点的开闭。'),
    trap: T('المجموعة الخالية $\\varnothing$ مجموعة جزئية من كل مجموعة — لا تنسها عند عدّ المجموعات الجزئية.', 'The empty set $\\varnothing$ is a subset of every set — don’t forget it when counting subsets.', '空集是任何集合的子集，计数时别漏掉。')
  };

  L['m-ineq'] = {
    lead: T('المتباينات التربيعية والكسرية والمطلقة تُحل بإيجاد الجذور ثم دراسة الإشارة.', 'Quadratic, rational and absolute‑value inequalities are solved by finding roots and then studying signs.', '一元二次、分式、绝对值不等式：先求根，再看符号。'),
    ki: K(['لحل $ax^2+bx+c>0$ (مع $a>0$): الحل «خارج الجذرين»، وللإشارة $<0$ الحل «بين الجذرين».', 'المتباينة الكسرية $\\frac{f(x)}{g(x)}\\le 0$ تكافئ $f(x)g(x)\\le 0$ مع $g(x)\\ne 0$.', '$|x|<a$ تكافئ $-a<x<a$، و $|x|>a$ تكافئ $x<-a$ أو $x>a$.', 'ضرب طرفي المتباينة في عدد سالب يعكس اتجاهها.', 'متباينة الوسطين: $\\frac{a+b}{2}\\ge\\sqrt{ab}$ لكل $a,b>0$، والمساواة عند $a=b$.'],
      ['For $ax^2+bx+c>0$ ($a>0$): solution is outside the roots; for $<0$ it is between them.', 'A rational inequality $\\frac{f(x)}{g(x)}\\le 0$ is equivalent to $f(x)g(x)\\le 0$ with $g(x)\\ne 0$.', '$|x|<a$ means $-a<x<a$; $|x|>a$ means $x<-a$ or $x>a$.', 'Multiplying both sides by a negative number reverses the inequality.', 'AM–GM: $\\frac{a+b}{2}\\ge\\sqrt{ab}$ for $a,b>0$, equality when $a=b$.'],
      ['$a>0$ 时 $ax^2+bx+c>0$ 取两根之外，$<0$ 取两根之间。', '分式不等式 $\\frac{f}{g}\\le 0$ 等价于 $fg\\le 0$ 且 $g\\ne 0$。', '$|x|<a$ 即 $-a<x<a$；$|x|>a$ 即 $x<-a$ 或 $x>a$。', '两边乘负数，不等号方向改变。', '基本不等式 $\\frac{a+b}{2}\\ge\\sqrt{ab}$，$a=b$ 时取等号。']),
    f: [{ m: '\\frac{a+b}{2}\\ge\\sqrt{ab}', l: T('متباينة الوسطين', 'AM–GM', '基本不等式') }, { m: '|x-a|<r \\iff a-r<x<a+r' }],
    ex: { q: T('حل $|2x-1|\\le 3$.', 'Solve $|2x-1|\\le 3$.', '解 $|2x-1|\\le 3$。'), s: T('$-3\\le 2x-1\\le 3$.\nنضيف $1$: $-2\\le 2x\\le 4$.\nنقسم على $2$: $-1\\le x\\le 2$.', '$-3\\le 2x-1\\le 3$.\nAdd $1$: $-2\\le 2x\\le 4$.\nDivide by $2$: $-1\\le x\\le 2$.', '$-3\\le 2x-1\\le 3$，得 $-1\\le x\\le 2$。') },
    tip: T('في المتباينة الكسرية لا تضرب في المقام مباشرة — إشارته مجهولة.', 'Never multiply a rational inequality by the denominator directly — its sign is unknown.', '分式不等式不要直接去分母。'),
    trap: T('جذر المقام يُستبعد دائمًا حتى لو كانت المتباينة $\\le$.', 'A root of the denominator is always excluded, even for $\\le$.', '分母的零点永远取不到。')
  };

  L['m-func'] = {
    lead: T('الدالة تربط كل $x$ في المجال بقيمة واحدة فقط $f(x)$. نركز على المجال، المدى، الزوجية، والرتابة.', 'A function assigns exactly one value $f(x)$ to each $x$ in its domain. Focus: domain, range, parity and monotonicity.', '函数：定义域内每个 $x$ 对应唯一的 $f(x)$。重点：定义域、值域、奇偶性、单调性。'),
    ki: K(['شروط المجال: المقام $\\ne 0$، ما تحت الجذر الزوجي $\\ge 0$، داخل اللوغاريتم $>0$.', 'زوجية: $f(-x)=f(x)$ (تماثل حول محور الصادات). فردية: $f(-x)=-f(x)$ (تماثل حول الأصل). يشترط تماثل المجال.', 'الدالة المتزايدة: $x_1<x_2 \\Rightarrow f(x_1)<f(x_2)$.', 'الدالة العكسية: نحل $y=f(x)$ لإيجاد $x$ ثم نبدل $x$ و $y$؛ مجال العكسية = مدى الأصلية.', 'التحويلات: $f(x-a)$ إزاحة يمينًا بمقدار $a$، و $f(x)+b$ إزاحة لأعلى.'],
      ['Domain conditions: denominator $\\ne 0$, even root radicand $\\ge 0$, logarithm argument $>0$.', 'Even: $f(-x)=f(x)$ (symmetric about the $y$‑axis). Odd: $f(-x)=-f(x)$ (symmetric about the origin). The domain must be symmetric.', 'Increasing: $x_1<x_2 \\Rightarrow f(x_1)<f(x_2)$.', 'Inverse: solve $y=f(x)$ for $x$, then swap $x$ and $y$; domain of the inverse = range of $f$.', 'Transformations: $f(x-a)$ shifts right by $a$; $f(x)+b$ shifts up by $b$.'],
      ['定义域：分母不为 0，偶次根式被开方数 $\\ge 0$，对数真数 $>0$。', '偶函数 $f(-x)=f(x)$，奇函数 $f(-x)=-f(x)$，定义域需关于原点对称。', '增函数：$x_1<x_2 \\Rightarrow f(x_1)<f(x_2)$。', '反函数：解出 $x$ 再互换；反函数定义域为原函数值域。', '平移：$f(x-a)$ 右移 $a$，$f(x)+b$ 上移 $b$。']),
    f: [{ m: 'f(-x)=f(x)', l: T('دالة زوجية', 'even', '偶函数') }, { m: 'f(-x)=-f(x)', l: T('دالة فردية', 'odd', '奇函数') }, { m: 'x=-\\frac{b}{2a}', l: T('محور تماثل القطع المكافئ', 'axis of a parabola', '对称轴') }],
    ex: { q: T('أوجد مجال $f(x)=\\frac{\\sqrt{x+2}}{x-1}$.', 'Find the domain of $f(x)=\\frac{\\sqrt{x+2}}{x-1}$.', '求 $f(x)=\\frac{\\sqrt{x+2}}{x-1}$ 的定义域。'), s: T('$x+2\\ge 0$ إذن $x\\ge -2$.\n$x-1\\ne 0$ إذن $x\\ne 1$.\nالمجال $[-2,1)\\cup(1,+\\infty)$.', '$x+2\\ge 0$ so $x\\ge -2$.\n$x-1\\ne 0$ so $x\\ne 1$.\nDomain $[-2,1)\\cup(1,+\\infty)$.', '$x\\ge -2$ 且 $x\\ne 1$，定义域 $[-2,1)\\cup(1,+\\infty)$。') },
    tip: T('للتحقق من الزوجية بسرعة: عوّض $x=1$ و $x=-1$ في الخيارات.', 'For quick parity checks, plug in $x=1$ and $x=-1$.', '判断奇偶可代入 $x=\\pm 1$ 检验。'),
    trap: T('لا تختصر قبل تحديد المجال: $\\frac{x^2-1}{x-1}$ ليست هي $x+1$ عند $x=1$.', 'Find the domain before simplifying: $\\frac{x^2-1}{x-1}$ is not $x+1$ at $x=1$.', '先求定义域再化简。')
  };

  L['m-explog'] = {
    lead: T('الدوال الأسية $a^x$ واللوغاريتمية $\\log_a x$ متعاكستان. أساس أكبر من $1$ يعني تزايدًا، وأساس بين $0$ و $1$ يعني تناقصًا.', 'Exponential $a^x$ and logarithmic $\\log_a x$ are inverses. Base $>1$ → increasing; base in $(0,1)$ → decreasing.', '指数函数 $a^x$ 与对数函数 $\\log_a x$ 互为反函数。底数大于 1 递增，介于 0 与 1 之间递减。'),
    ki: K(['$a^x$ تمر دائمًا بالنقطة $(0,1)$، و $\\log_a x$ بالنقطة $(1,0)$.', '$\\log_a(MN)=\\log_a M+\\log_a N$ و $\\log_a\\frac{M}{N}=\\log_a M-\\log_a N$ و $\\log_a M^n=n\\log_a M$.', 'تغيير الأساس: $\\log_a b=\\frac{\\lg b}{\\lg a}$، حيث $\\lg$ هو اللوغاريتم العشري.', 'للمقارنة: وحّد الأساس أو الأس، أو قارن بالعددين $0$ و $1$.', 'دالة القوة $y=x^\\alpha$ متزايدة على $(0,+\\infty)$ عندما $\\alpha>0$.'],
      ['$a^x$ always passes $(0,1)$; $\\log_a x$ passes $(1,0)$.', '$\\log_a(MN)=\\log_a M+\\log_a N$, $\\log_a\\frac{M}{N}=\\log_a M-\\log_a N$, $\\log_a M^n=n\\log_a M$.', 'Change of base: $\\log_a b=\\frac{\\lg b}{\\lg a}$ ($\\lg$ = base‑10 log).', 'To compare: make bases or exponents equal, or compare with $0$ and $1$.', 'Power function $y=x^\\alpha$ increases on $(0,+\\infty)$ when $\\alpha>0$.'],
      ['$a^x$ 过 $(0,1)$，$\\log_a x$ 过 $(1,0)$。', '对数运算法则：积、商、幂。', '换底公式 $\\log_a b=\\frac{\\lg b}{\\lg a}$。', '比较大小：化同底或同指数，或与 0、1 比较。', '$\\alpha>0$ 时幂函数在 $(0,+\\infty)$ 递增。']),
    f: [{ m: '\\log_a(MN)=\\log_a M+\\log_a N' }, { m: '\\log_a b=\\frac{\\lg b}{\\lg a}', l: T('تغيير الأساس', 'change of base', '换底公式') }, { m: 'a^{\\log_a N}=N' }],
    ex: { q: T('احسب $\\lg 2+\\lg 5+\\log_2 8$.', 'Compute $\\lg 2+\\lg 5+\\log_2 8$.', '计算 $\\lg 2+\\lg 5+\\log_2 8$。'), s: T('$\\lg 2+\\lg 5=\\lg 10=1$.\n$\\log_2 8=3$.\nالمجموع $4$.', '$\\lg 2+\\lg 5=\\lg 10=1$.\n$\\log_2 8=3$.\nTotal $4$.', '$\\lg 10=1$，$\\log_2 8=3$，和为 $4$。') },
    tip: T('$\\lg 2\\approx 0.301$ و $\\lg 3\\approx 0.477$ — تفيد في التقدير السريع.', '$\\lg 2\\approx 0.301$, $\\lg 3\\approx 0.477$ — handy for estimates.', '记住 $\\lg 2\\approx 0.301$。'),
    trap: T('عند حل متباينة لوغاريتمية لا تنسَ شرط المجال: ما داخل اللوغاريتم موجب.', 'When solving log inequalities, keep the domain condition: argument $>0$.', '解对数不等式别忘真数大于 0。')
  };

  L['m-trig'] = {
    lead: T('نعرّف $\\sin$ و $\\cos$ على دائرة الوحدة. شكل الدالة $y=A\\sin(\\omega x+\\varphi)$ يحدد السعة والدورة والإزاحة.', 'We define $\\sin$ and $\\cos$ on the unit circle. $y=A\\sin(\\omega x+\\varphi)$ fixes amplitude, period and phase.', '在单位圆上定义正弦、余弦。$y=A\\sin(\\omega x+\\varphi)$ 决定振幅、周期、相位。'),
    ki: K(['$\\sin^2\\alpha+\\cos^2\\alpha=1$ و $\\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}$.', 'الإشارات: الربع الأول كلها موجبة، الثاني $\\sin$ فقط، الثالث $\\tan$ فقط، الرابع $\\cos$ فقط.', 'الدورة: $T=\\frac{2\\pi}{|\\omega|}$ لـ $\\sin$ و $\\cos$، و $T=\\frac{\\pi}{|\\omega|}$ لـ $\\tan$.', 'قواعد الاختزال: $\\sin(\\pi-\\alpha)=\\sin\\alpha$ و $\\cos(\\pi-\\alpha)=-\\cos\\alpha$ و $\\cos(\\frac{\\pi}{2}+\\alpha)=-\\sin\\alpha$.', '$\\sin$ فردية و $\\cos$ زوجية و $\\tan$ فردية.'],
      ['$\\sin^2\\alpha+\\cos^2\\alpha=1$, $\\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}$.', 'Signs: QI all positive, QII only sin, QIII only tan, QIV only cos.', 'Period: $T=\\frac{2\\pi}{|\\omega|}$ for sin/cos; $T=\\frac{\\pi}{|\\omega|}$ for tan.', 'Reduction: $\\sin(\\pi-\\alpha)=\\sin\\alpha$, $\\cos(\\pi-\\alpha)=-\\cos\\alpha$, $\\cos(\\frac{\\pi}{2}+\\alpha)=-\\sin\\alpha$.', 'sin is odd, cos is even, tan is odd.'],
      ['$\\sin^2\\alpha+\\cos^2\\alpha=1$。', '符号：一全正，二正弦，三正切，四余弦。', '周期 $T=\\frac{2\\pi}{|\\omega|}$（正切为 $\\frac{\\pi}{|\\omega|}$）。', '诱导公式：奇变偶不变，符号看象限。', '正弦奇、余弦偶、正切奇。']),
    f: [{ m: '\\sin^2\\alpha+\\cos^2\\alpha=1' }, { m: 'T=\\frac{2\\pi}{|\\omega|}', l: T('الدورة', 'period', '周期') }, { m: '\\pi \\text{ rad}=180°' }],
    ex: { q: T('أوجد السعة وأصغر دورة موجبة للدالة $y=2\\sin(3x-\\frac{\\pi}{4})$.', 'Find the amplitude and period of $y=2\\sin(3x-\\frac{\\pi}{4})$.', '求 $y=2\\sin(3x-\\frac{\\pi}{4})$ 的振幅与周期。'), s: T('السعة $|A|=2$.\nالدورة $T=\\frac{2\\pi}{3}$.', 'Amplitude $|A|=2$.\nPeriod $T=\\frac{2\\pi}{3}$.', '振幅 2，周期 $\\frac{2\\pi}{3}$。') },
    tip: T('احفظ جدول الزوايا الخاصة: $30°$ و $45°$ و $60°$.', 'Memorise the special angles: $30°$, $45°$, $60°$.', '熟记特殊角三角函数值。'),
    trap: T('الإزاحة الأفقية لـ $\\sin(\\omega x+\\varphi)$ هي $\\frac{\\varphi}{\\omega}$ وليست $\\varphi$.', 'The horizontal shift of $\\sin(\\omega x+\\varphi)$ is $\\frac{\\varphi}{\\omega}$, not $\\varphi$.', '平移量是 $\\frac{\\varphi}{\\omega}$ 而不是 $\\varphi$。')
  };

  L['m-trigid'] = {
    lead: T('صيغ الجمع وضعف الزاوية، وقانونا الجيب وجيب التمام لحل المثلثات.', 'Sum and double‑angle formulas, plus the sine and cosine laws for solving triangles.', '两角和、二倍角公式，以及正弦、余弦定理解三角形。'),
    ki: K(['$\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta$.', '$\\cos 2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha=1-2\\sin^2\\alpha=2\\cos^2\\alpha-1$.', '$\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha$.', 'قانون الجيب: $\\frac{a}{\\sin A}=\\frac{b}{\\sin B}=\\frac{c}{\\sin C}=2R$.', 'قانون جيب التمام: $a^2=b^2+c^2-2bc\\cos A$، ومساحة المثلث $S=\\frac{1}{2}ab\\sin C$.'],
      ['$\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta$.', '$\\cos 2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha=1-2\\sin^2\\alpha=2\\cos^2\\alpha-1$.', '$\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha$.', 'Sine law: $\\frac{a}{\\sin A}=\\frac{b}{\\sin B}=\\frac{c}{\\sin C}=2R$.', 'Cosine law: $a^2=b^2+c^2-2bc\\cos A$; area $S=\\frac{1}{2}ab\\sin C$.'],
      ['两角和差公式。', '二倍角余弦三种形式。', '$\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha$。', '正弦定理 $\\frac{a}{\\sin A}=2R$。', '余弦定理与面积公式 $S=\\frac{1}{2}ab\\sin C$。']),
    f: [{ m: '\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha' }, { m: '\\cos 2\\alpha=1-2\\sin^2\\alpha' }, { m: 'a^2=b^2+c^2-2bc\\cos A', l: T('قانون جيب التمام', 'cosine law', '余弦定理') }, { m: 'S=\\frac{1}{2}ab\\sin C', l: T('مساحة المثلث', 'triangle area', '面积') }],
    ex: { q: T('في المثلث $ABC$: $a=3$ و $b=5$ و $C=120°$. أوجد $c$.', 'In $\\triangle ABC$: $a=3$, $b=5$, $C=120°$. Find $c$.', '$\\triangle ABC$ 中 $a=3,b=5,C=120°$，求 $c$。'), s: T('$c^2=9+25-2\\cdot 3\\cdot 5\\cos 120°$.\n$=34+15=49$.\n$c=7$.', '$c^2=9+25-2\\cdot 3\\cdot 5\\cos 120°$.\n$=34+15=49$.\n$c=7$.', '$c^2=49$，$c=7$。') },
    tip: T('إذا أُعطيت ضلعين والزاوية بينهما فاستخدم جيب التمام، وإذا أُعطيت زاويتين وضلعًا فاستخدم الجيب.', 'Two sides and the included angle → cosine law. Two angles and a side → sine law.', '两边夹角用余弦定理，两角一边用正弦定理。'),
    trap: T('عند حساب $\\sin\\frac{\\alpha}{2}$ أو $\\tan\\frac{\\alpha}{2}$ حدّد ربع الزاوية النصفية لتختار الإشارة.', 'For $\\sin\\frac{\\alpha}{2}$ or $\\tan\\frac{\\alpha}{2}$, locate the half‑angle’s quadrant to choose the sign.', '半角公式注意判断符号。')
  };

  L['m-seq'] = {
    lead: T('المتتابعة الحسابية: فرق ثابت $d$. الهندسية: نسبة ثابتة $q$. معظم الأسئلة: إيجاد حد أو مجموع.', 'Arithmetic: constant difference $d$. Geometric: constant ratio $q$. Most questions ask for a term or a sum.', '等差数列公差 $d$，等比数列公比 $q$。常考通项与求和。'),
    ki: K(['حسابية: $a_n=a_1+(n-1)d$ و $S_n=\\frac{n(a_1+a_n)}{2}$.', 'هندسية: $a_n=a_1q^{n-1}$ و $S_n=\\frac{a_1(1-q^n)}{1-q}$ حيث $q\\ne 1$.', 'في الحسابية: إذا $m+n=p+k$ فإن $a_m+a_n=a_p+a_k$، وفي الهندسية حاصل الضرب.', 'الوسط الحسابي لـ $a,b$ هو $\\frac{a+b}{2}$، والوسط الهندسي $\\pm\\sqrt{ab}$.', 'إذا كانت $\\frac{1}{a_n}$ حسابية فحوّل السؤال إليها أولًا.'],
      ['Arithmetic: $a_n=a_1+(n-1)d$, $S_n=\\frac{n(a_1+a_n)}{2}$.', 'Geometric: $a_n=a_1q^{n-1}$, $S_n=\\frac{a_1(1-q^n)}{1-q}$ ($q\\ne 1$).', 'Arithmetic: if $m+n=p+k$ then $a_m+a_n=a_p+a_k$ (products for geometric).', 'Arithmetic mean of $a,b$: $\\frac{a+b}{2}$; geometric mean: $\\pm\\sqrt{ab}$.', 'If $\\frac{1}{a_n}$ is arithmetic, work with it first.'],
      ['等差：$a_n=a_1+(n-1)d$，$S_n=\\frac{n(a_1+a_n)}{2}$。', '等比：$a_n=a_1q^{n-1}$，$S_n=\\frac{a_1(1-q^n)}{1-q}$。', '下标和性质。', '等差中项与等比中项。', '倒数成等差时先构造新数列。']),
    f: [{ m: 'a_n=a_1+(n-1)d' }, { m: 'S_n=\\frac{n(a_1+a_n)}{2}' }, { m: 'a_n=a_1q^{n-1}' }, { m: 'S_n=\\frac{a_1(1-q^n)}{1-q}' }],
    ex: { q: T('متتابعة حسابية فيها $a_3=7$ و $a_7=19$. أوجد $S_{10}$.', 'Arithmetic: $a_3=7$, $a_7=19$. Find $S_{10}$.', '等差数列 $a_3=7,a_7=19$，求 $S_{10}$。'), s: T('$4d=12$ إذن $d=3$ و $a_1=1$.\n$a_{10}=28$.\n$S_{10}=\\frac{10(1+28)}{2}=145$.', '$4d=12$ so $d=3$, $a_1=1$.\n$a_{10}=28$.\n$S_{10}=\\frac{10(1+28)}{2}=145$.', '$d=3,a_1=1$，$S_{10}=145$。') },
    tip: T('في مجموع حدود مثل $2^{k+1}-3k$ افصل إلى متتابعتين واجمع كل واحدة.', 'Split sums like $2^{k+1}-3k$ into two sequences and add each.', '分组求和。'),
    trap: T('صيغة المجموع الهندسي لا تصلح إذا $q=1$؛ عندها $S_n=na_1$.', 'The geometric sum formula fails when $q=1$; then $S_n=na_1$.', '$q=1$ 时 $S_n=na_1$。')
  };

  L['m-vec'] = {
    lead: T('المتجه له مقدار واتجاه. نجمع المتجهات بالإحداثيات، والضرب القياسي يعطي الزاوية والتعامد.', 'A vector has magnitude and direction. Add with coordinates; the dot product gives angles and perpendicularity.', '向量有大小和方向。坐标运算；数量积求夹角与垂直。'),
    ki: K(['إذا $\\vec{a}=(x_1,y_1)$ و $\\vec{b}=(x_2,y_2)$ فإن $\\vec{a}\\pm\\vec{b}=(x_1\\pm x_2,y_1\\pm y_2)$.', 'الضرب القياسي: $\\vec{a}\\cdot\\vec{b}=x_1x_2+y_1y_2=|\\vec{a}||\\vec{b}|\\cos\\theta$.', 'التعامد: $x_1x_2+y_1y_2=0$.', 'التوازي: $x_1y_2-x_2y_1=0$.', 'المقدار: $|\\vec{a}|=\\sqrt{x^2+y^2}$.'],
      ['$\\vec{a}\\pm\\vec{b}=(x_1\\pm x_2,y_1\\pm y_2)$.', 'Dot product: $\\vec{a}\\cdot\\vec{b}=x_1x_2+y_1y_2=|\\vec{a}||\\vec{b}|\\cos\\theta$.', 'Perpendicular: $x_1x_2+y_1y_2=0$.', 'Parallel: $x_1y_2-x_2y_1=0$.', 'Magnitude: $|\\vec{a}|=\\sqrt{x^2+y^2}$.'],
      ['坐标加减。', '数量积 $\\vec{a}\\cdot\\vec{b}=x_1x_2+y_1y_2$。', '垂直：数量积为 0。', '平行：$x_1y_2-x_2y_1=0$。', '模 $|\\vec{a}|=\\sqrt{x^2+y^2}$。']),
    f: [{ m: '\\cos\\theta=\\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}' }, { m: '|\\vec{a}|=\\sqrt{x^2+y^2}' }],
    ex: { q: T('إذا كان $\\vec{a}=(1,2)$ و $\\vec{b}=(m,-1)$ و $\\vec{a}\\perp\\vec{b}$ فأوجد $m$.', 'If $\\vec{a}=(1,2)$, $\\vec{b}=(m,-1)$ and $\\vec{a}\\perp\\vec{b}$, find $m$.', '$\\vec{a}=(1,2)$，$\\vec{b}=(m,-1)$，$\\vec{a}\\perp\\vec{b}$，求 $m$。'), s: T('$1\\cdot m+2\\cdot(-1)=0$.\n$m=2$.', '$1\\cdot m+2\\cdot(-1)=0$.\n$m=2$.', '$m-2=0$，$m=2$。') },
    tip: T('في التعامد: الضرب القياسي = صفر. في التوازي: الضرب التبادلي متساوٍ.', 'Perpendicular → dot = 0. Parallel → cross terms equal.', '垂直数量积为零，平行交叉相乘相等。'),
    trap: T('لا تخلط بين شرطي التعامد والتوازي!', 'Don’t mix up the perpendicular and parallel conditions!', '别混淆垂直与平行条件。')
  };

  L['m-cplx'] = {
    lead: T('العدد المركب $z=a+bi$ حيث $i^2=-1$، ونمثله نقطةً في المستوى المركب.', 'A complex number $z=a+bi$ with $i^2=-1$, represented as a point in the complex plane.', '复数 $z=a+bi$，$i^2=-1$，对应复平面上的点。'),
    ki: K(['$a$ الجزء الحقيقي و $b$ الجزء التخيلي؛ و $z$ تخيلي بحت إذا $a=0$ و $b\\ne 0$.', 'المرافق $\\bar{z}=a-bi$، والمقياس $|z|=\\sqrt{a^2+b^2}$، و $z\\bar{z}=|z|^2$.', 'القسمة: نضرب البسط والمقام في مرافق المقام.', 'قوى $i$ دورية: $i,-1,-i,1$ كل أربع خطوات.', 'جذرا معادلة تربيعية حقيقية مميزها سالب عددان مترافقان.'],
      ['$a$ is the real part, $b$ the imaginary part; $z$ is purely imaginary if $a=0$, $b\\ne 0$.', 'Conjugate $\\bar{z}=a-bi$; modulus $|z|=\\sqrt{a^2+b^2}$; $z\\bar{z}=|z|^2$.', 'Division: multiply top and bottom by the conjugate of the denominator.', 'Powers of $i$ cycle: $i,-1,-i,1$ every four steps.', 'A real quadratic with negative discriminant has conjugate roots.'],
      ['实部 $a$，虚部 $b$。', '共轭复数与模。', '除法：分母实数化。', '$i$ 的幂周期为 4。', '实系数方程虚根成对共轭。']),
    f: [{ m: 'i^2=-1' }, { m: '|z|=\\sqrt{a^2+b^2}' }, { m: '\\frac{1}{a+bi}=\\frac{a-bi}{a^2+b^2}' }],
    ex: { q: T('احسب $\\frac{3+i}{1-i}$.', 'Compute $\\frac{3+i}{1-i}$.', '计算 $\\frac{3+i}{1-i}$。'), s: T('نضرب البسط والمقام في $1+i$.\nالبسط $(3+i)(1+i)=2+4i$، والمقام $2$.\nالناتج $1+2i$.', 'Multiply top and bottom by $1+i$.\nNumerator $(3+i)(1+i)=2+4i$; denominator $2$.\nResult $1+2i$.', '分子分母同乘 $1+i$，得 $1+2i$。') },
    tip: T('$(1+i)^2=2i$ و $(1-i)^2=-2i$ — تختصر كثيرًا من الحساب.', '$(1+i)^2=2i$ and $(1-i)^2=-2i$ save a lot of work.', '$(1\\pm i)^2=\\pm 2i$。'),
    trap: T('النقطة الممثلة لـ $a+bi$ هي $(a,b)$ وليست $(a,bi)$.', 'The point for $a+bi$ is $(a,b)$, not $(a,bi)$.', '对应点是 $(a,b)$。')
  };

  L['m-line'] = {
    lead: T('المستقيم يُحدد بميل ونقطة، والدائرة بمركز ونصف قطر. البعد بين نقطتين وبعد نقطة عن مستقيم أدوات أساسية.', 'A line is fixed by a slope and a point; a circle by a centre and radius. Point‑point and point‑line distances are key tools.', '直线由斜率和点确定，圆由圆心和半径确定。'),
    ki: K(['الميل $k=\\frac{y_2-y_1}{x_2-x_1}=\\tan\\theta$ حيث $\\theta$ زاوية الميل بين $0°$ و $180°$.', 'للمستقيم $Ax+By+C=0$ الميل $-\\frac{A}{B}$. التوازي: ميلان متساويان. التعامد: $k_1k_2=-1$.', 'البعد بين نقطتين $d=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$.', 'بعد نقطة عن مستقيم $d=\\frac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}$.', 'الدائرة $(x-a)^2+(y-b)^2=r^2$؛ والمستقيم يمسها إذا كان بعد المركز عنه يساوي $r$.'],
      ['Slope $k=\\frac{y_2-y_1}{x_2-x_1}=\\tan\\theta$, with inclination $\\theta$ between $0°$ and $180°$.', 'For $Ax+By+C=0$ the slope is $-\\frac{A}{B}$. Parallel: equal slopes. Perpendicular: $k_1k_2=-1$.', 'Distance $d=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$.', 'Point‑to‑line: $d=\\frac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}$.', 'Circle $(x-a)^2+(y-b)^2=r^2$; a line is tangent when its distance from the centre equals $r$.'],
      ['斜率与倾斜角。', '平行斜率相等，垂直 $k_1k_2=-1$。', '两点距离公式。', '点到直线距离公式。', '圆的标准方程，相切条件 $d=r$。']),
    f: [{ m: 'k=\\frac{y_2-y_1}{x_2-x_1}' }, { m: 'd=\\frac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}', l: T('بعد نقطة عن مستقيم', 'point‑line distance', '点线距离') }, { m: '(x-a)^2+(y-b)^2=r^2' }],
    ex: { q: T('أوجد بعد النقطة $(1,2)$ عن المستقيم $3x+4y-1=0$.', 'Distance from $(1,2)$ to $3x+4y-1=0$.', '求点 $(1,2)$ 到 $3x+4y-1=0$ 的距离。'), s: T('$d=\\frac{|3+8-1|}{\\sqrt{9+16}}$.\n$=\\frac{10}{5}=2$.', '$d=\\frac{|3+8-1|}{\\sqrt{9+16}}$.\n$=\\frac{10}{5}=2$.', '$d=\\frac{10}{5}=2$。') },
    tip: T('لتحويل $x^2+y^2+Dx+Ey+F=0$ إلى الصورة القياسية أكمل المربع.', 'Complete the square to convert $x^2+y^2+Dx+Ey+F=0$ to standard form.', '一般方程配方化标准方程。'),
    trap: T('المستقيم الرأسي $x=a$ ليس له ميل (زاويته $90°$).', 'A vertical line $x=a$ has no slope (inclination $90°$).', '竖直直线斜率不存在。')
  };

  L['m-conic'] = {
    lead: T('القطع الناقص والزائد والمكافئ: تعريف بالبؤرة، ومعادلة قياسية، وعلاقة بين $a$ و $b$ و $c$.', 'Ellipse, hyperbola, parabola: focus definition, standard equation, and the relation between $a$, $b$, $c$.', '椭圆、双曲线、抛物线：定义、标准方程、$a,b,c$ 关系。'),
    ki: K(['القطع الناقص $\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1$: $a>b>0$ و $c^2=a^2-b^2$ والاختلاف المركزي $e=\\frac{c}{a}<1$.', 'القطع الزائد $\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=1$: $c^2=a^2+b^2$ و $e>1$ والخطان المقاربان $y=\\pm\\frac{b}{a}x$.', 'القطع المكافئ $y^2=2px$: البؤرة $(\\frac{p}{2},0)$ والدليل $x=-\\frac{p}{2}$.', 'كل نقطة على القطع المكافئ بعدها عن البؤرة يساوي بعدها عن الدليل.', 'المعادلة $mx^2+ny^2=1$ قطع ناقص إذا $m,n>0$ و $m\\ne n$، وقطع زائد إذا $mn<0$.'],
      ['Ellipse $\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1$: $a>b>0$, $c^2=a^2-b^2$, eccentricity $e=\\frac{c}{a}<1$.', 'Hyperbola $\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=1$: $c^2=a^2+b^2$, $e>1$, asymptotes $y=\\pm\\frac{b}{a}x$.', 'Parabola $y^2=2px$: focus $(\\frac{p}{2},0)$, directrix $x=-\\frac{p}{2}$.', 'Any parabola point is equidistant from the focus and the directrix.', '$mx^2+ny^2=1$ is an ellipse if $m,n>0$, $m\\ne n$; a hyperbola if $mn<0$.'],
      ['椭圆 $c^2=a^2-b^2$，$e<1$。', '双曲线 $c^2=a^2+b^2$，渐近线 $y=\\pm\\frac{b}{a}x$。', '抛物线 $y^2=2px$ 焦点 $(\\frac{p}{2},0)$，准线 $x=-\\frac{p}{2}$。', '抛物线定义：到焦点距离等于到准线距离。', '$mx^2+ny^2=1$ 表示双曲线需 $mn<0$。']),
    f: [{ m: '\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1, c^2=a^2-b^2' }, { m: '\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=1, c^2=a^2+b^2' }, { m: 'y^2=2px, x=-\\frac{p}{2}' }],
    ex: { q: T('أوجد بؤرة ودليل القطع $x^2=8y$.', 'Find the focus and directrix of $x^2=8y$.', '求 $x^2=8y$ 的焦点与准线。'), s: T('$x^2=2py$ مع $2p=8$ أي $p=4$.\nالبؤرة $(0,2)$.\nالدليل $y=-2$.', '$x^2=2py$ with $2p=8$, $p=4$.\nFocus $(0,2)$.\nDirectrix $y=-2$.', '$p=4$，焦点 $(0,2)$，准线 $y=-2$。') },
    tip: T('حدد أولًا على أي محور البؤرتان؛ المقام الأكبر في القطع الناقص يحدد المحور الأكبر.', 'First decide which axis has the foci: in an ellipse, the larger denominator marks the major axis.', '先判断焦点在哪个轴上。'),
    trap: T('في $y=ax^2$ حوّل أولًا إلى $x^2=\\frac{1}{a}y$ قبل قراءة $p$.', 'For $y=ax^2$, rewrite as $x^2=\\frac{1}{a}y$ before reading $p$.', '$y=ax^2$ 先化为标准形式。')
  };

  L['m-solid'] = {
    lead: T('الحجوم والمساحات للمجسمات، والعلاقات بين المستقيمات والمستويات في الفراغ.', 'Volumes and surface areas of solids, and line–plane relations in space.', '几何体的体积与表面积，空间点线面位置关系。'),
    ki: K(['المنشور والأسطوانة: $V=Sh$. الهرم والمخروط: $V=\\frac{1}{3}Sh$.', 'الكرة: $V=\\frac{4}{3}\\pi R^3$ و $S=4\\pi R^2$.', 'المساحة الجانبية للأسطوانة $2\\pi rh$ وللمخروط $\\pi rl$ حيث $l$ الراسم.', 'المستقيم عمودي على مستوى إذا كان عموديًا على مستقيمين متقاطعين فيه.', 'قطر المكعب $\\sqrt{3}a$، وقطر متوازي المستطيلات $\\sqrt{a^2+b^2+c^2}$.'],
      ['Prism & cylinder: $V=Sh$. Pyramid & cone: $V=\\frac{1}{3}Sh$.', 'Sphere: $V=\\frac{4}{3}\\pi R^3$, $S=4\\pi R^2$.', 'Lateral area: cylinder $2\\pi rh$; cone $\\pi rl$ ($l$ = slant height).', 'A line is perpendicular to a plane if it is perpendicular to two intersecting lines in it.', 'Cube diagonal $\\sqrt{3}a$; cuboid diagonal $\\sqrt{a^2+b^2+c^2}$.'],
      ['柱体 $V=Sh$，锥体 $V=\\frac{1}{3}Sh$。', '球 $V=\\frac{4}{3}\\pi R^3$，$S=4\\pi R^2$。', '侧面积公式。', '线面垂直判定定理。', '长方体体对角线。']),
    f: [{ m: 'V=\\frac{1}{3}\\pi r^2h', l: T('حجم المخروط', 'cone', '圆锥') }, { m: 'V=\\frac{4}{3}\\pi R^3', l: T('حجم الكرة', 'sphere', '球') }, { m: 'S=4\\pi R^2' }],
    ex: { q: T('مكعب طول حرفه $2$ تمر كرة برؤوسه. أوجد مساحة سطح الكرة.', 'A cube of edge $2$ is inscribed in a sphere. Find the sphere’s surface area.', '棱长为 2 的正方体内接于球，求球的表面积。'), s: T('قطر الكرة يساوي قطر المكعب $2\\sqrt{3}$ إذن $R=\\sqrt{3}$.\n$S=4\\pi R^2=12\\pi$.', 'Sphere diameter = cube diagonal $2\\sqrt{3}$, so $R=\\sqrt{3}$.\n$S=4\\pi R^2=12\\pi$.', '$R=\\sqrt{3}$，$S=12\\pi$。') },
    tip: T('في المسائل المركبة ابحث عن مثلث قائم واستخدم فيثاغورس.', 'In composite problems, find a right triangle and use Pythagoras.', '找直角三角形用勾股定理。'),
    trap: T('لا تنسَ $\\frac{1}{3}$ في حجم الهرم والمخروط.', 'Don’t forget the $\\frac{1}{3}$ in pyramid and cone volumes.', '锥体体积别忘 $\\frac{1}{3}$。')
  };

  L['m-prob'] = {
    lead: T('العدّ (التباديل والتوافيق)، والاحتمال الكلاسيكي، ومقاييس الإحصاء كالوسط والتباين.', 'Counting (permutations, combinations), classical probability and statistics such as mean and variance.', '计数原理、古典概型与统计量（平均数、方差）。'),
    ki: K(['التباديل $A_n^m=\\frac{n!}{(n-m)!}$ (الترتيب مهم)، والتوافيق $C_n^m=\\frac{n!}{m!(n-m)!}$ (الترتيب غير مهم).', 'الاحتمال الكلاسيكي = عدد الحالات المواتية ÷ عدد الحالات الكلية.', 'الحدث المتمم: $P(\\bar{A})=1-P(A)$ — مفيد لعبارات «على الأقل».', 'حدثان مستقلان: $P(AB)=P(A)P(B)$.', 'الوسط $\\bar{x}=\\frac{1}{n}\\sum x_i$ والتباين $s^2=\\frac{1}{n}\\sum(x_i-\\bar{x})^2$.'],
      ['Permutations $A_n^m=\\frac{n!}{(n-m)!}$ (order matters); combinations $C_n^m=\\frac{n!}{m!(n-m)!}$ (order doesn’t).', 'Classical probability = favourable outcomes ÷ total outcomes.', 'Complement: $P(\\bar{A})=1-P(A)$ — great for “at least one”.', 'Independent events: $P(AB)=P(A)P(B)$.', 'Mean $\\bar{x}=\\frac{1}{n}\\sum x_i$; variance $s^2=\\frac{1}{n}\\sum(x_i-\\bar{x})^2$.'],
      ['排列 $A_n^m$、组合 $C_n^m$。', '古典概型。', '对立事件 $P(\\bar{A})=1-P(A)$。', '独立事件同时发生概率相乘。', '平均数与方差。']),
    f: [{ m: 'C_n^m=\\frac{n!}{m!(n-m)!}' }, { m: 'P(\\bar{A})=1-P(A)' }, { m: 's^2=\\frac{1}{n}\\sum(x_i-\\bar{x})^2' }],
    ex: { q: T('رُمي حجرا نرد. ما احتمال أن يكون المجموع $7$؟', 'Two dice are rolled. What is the probability that the sum is $7$?', '掷两枚骰子，点数和为 7 的概率？'), s: T('عدد النتائج $36$.\nالنتائج المواتية: $(1,6),(2,5),\\dots,(6,1)$ أي $6$.\n$P=\\frac{6}{36}=\\frac{1}{6}$.', 'Total outcomes $36$.\nFavourable: $(1,6),(2,5),\\dots,(6,1)$, i.e. $6$.\n$P=\\frac{1}{6}$.', '共 36 种，和为 7 有 6 种，$P=\\frac{1}{6}$。') },
    tip: T('«على الأقل واحد»: احسب المتمم «ولا واحد».', '“At least one” → compute the complement “none”.', '“至少一个”用对立事件。'),
    trap: T('السحب «دون إرجاع» يغيّر العدد الكلي في السحبة الثانية.', 'Drawing “without replacement” changes the total for the second draw.', '不放回抽取总数会变。')
  };
})();
