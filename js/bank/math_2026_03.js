/* CSCA Mathematics — March 2026 session (recalled questions), 48 items.
   Re‑typeset, solved and translated by the platform. */
(function () {
  const B = window.BANK;
  function Q(n, l, d, q, o, a, e, x) {
    B.push(Object.assign({ id: 'M-2603-' + String(n).padStart(2, '0'), s: 'math', l, d, src: { k: 'exam', exam: '2026-03', n },
      q: { en: q[0], ar: q[1], zh: q[2] }, o: o.map(s => typeof s === 'string' ? '$' + s + '$' : s), a, e: { en: e[0], ar: e[1], zh: e[2] } }, x || {}));
  }
  Q(1, 'm-sets', 1, ['For $A=\\{x | -2<x\\le 3\\}$, which statement is true?', 'إذا كانت $A=\\{x | -2<x\\le 3\\}$ فأي العبارات صحيحة؟', '设 $A=\\{x | -2<x\\le 3\\}$，下列关系正确的是'],
    ['-3 \\in A', '3 \\in A', '-2 \\in A', '2 \\notin A'], 1,
    ['$A$ contains numbers greater than $-2$ and up to $3$ inclusive.\n$3\\le 3$ so $3\\in A$; $-3$ and $-2$ are not in $A$; $2\\in A$. Answer B.',
     'المجموعة $A$ تضم الأعداد الأكبر من $-2$ وحتى $3$ (مع $3$).\n$3\\le 3$ إذن $3\\in A$؛ بينما $-3$ و $-2$ ليسا في $A$، و $2\\in A$. الإجابة B.',
     '$A$ 包含大于 $-2$ 且小于等于 $3$ 的数。\n$3\\le 3$，所以 $3\\in A$；$-3,-2\\notin A$，$2\\in A$。选 B。']);
  Q(2, 'm-sets', 1, ['Let $M=[-5,2)$ and $N=[-4,2]$. Find $M\\cap N$.', 'لتكن $M=[-5,2)$ و $N=[-4,2]$. أوجد $M\\cap N$.', '设 $M=[-5,2)$，$N=[-4,2]$，求 $M\\cap N$。'],
    ['[-4,2)', '(-5,2)', '[-5,2]', '(-4,2)'], 0,
    ['The intersection starts at the larger left end $-4$ (included in both) and ends at $2$, which is excluded from $M$.\n$M\\cap N=[-4,2)$. Answer A.',
     'التقاطع يبدأ من الطرف الأيسر الأكبر $-4$ (موجود في الاثنتين) وينتهي عند $2$ غير المحتواة في $M$.\n$M\\cap N=[-4,2)$. الإجابة A.',
     '交集左端取较大的 $-4$（两集合都含），右端 $2$ 不属于 $M$。\n$M\\cap N=[-4,2)$，选 A。']);
  Q(3, 'm-ineq', 1, ['Solve $x^2-x-6>0$.', 'حل المتباينة $x^2-x-6>0$.', '解不等式 $x^2-x-6>0$。'],
    ['x<-2 \\text{ or } x>3', '-2<x<3', 'x>3', 'x<-2'], 0,
    ['Factor: $(x-3)(x+2)>0$.\nRoots $-2$ and $3$; a product of two factors is positive outside the roots.\n$x<-2$ or $x>3$. Answer A.',
     'نحلل: $(x-3)(x+2)>0$.\nالجذران $-2$ و $3$، والقوس الموجب يكون خارج الجذرين.\n$x<-2$ أو $x>3$. الإجابة A.',
     '因式分解：$(x-3)(x+2)>0$。\n两根为 $-2,3$，“大于取两边”。\n$x<-2$ 或 $x>3$，选 A。']);
  Q(4, 'm-func', 1, ['Find the domain of $f(x)=\\frac{1-x^2}{1-x}$.', 'أوجد مجال الدالة $f(x)=\\frac{1-x^2}{1-x}$.', '求 $f(x)=\\frac{1-x^2}{1-x}$ 的定义域。'],
    ['(-\\infty,0)\\cup(0,\\infty)', '\\mathbb{R}', '(-\\infty,-1)\\cup(-1,\\infty)', '(-\\infty,1)\\cup(1,\\infty)'], 3,
    ['The denominator cannot be zero: $1-x\\ne 0$, so $x\\ne 1$.\n(Simplifying to $1+x$ does not remove the restriction.) Answer D.',
     'المقام لا يساوي صفرًا: $1-x\\ne 0$ أي $x\\ne 1$.\n(الاختصار إلى $1+x$ لا يلغي هذا الشرط). الإجابة D.',
     '分母不为零：$1-x\\ne 0$，即 $x\\ne 1$。\n（化简为 $1+x$ 不改变定义域）选 D。']);
  Q(5, 'm-line', 1, ['Given $a=-2$ and $ab<0$, which quadrant contains the point $(a,b)$?', 'إذا كان $a=-2$ و $ab<0$ ففي أي ربع تقع النقطة $(a,b)$؟', '已知 $a=-2$ 且 $ab<0$，点 $(a,b)$ 在第几象限？'],
    [{ en: 'III', ar: 'الثالث', zh: '第三象限' }, { en: 'IV', ar: 'الرابع', zh: '第四象限' }, { en: 'II', ar: 'الثاني', zh: '第二象限' }, { en: 'I', ar: 'الأول', zh: '第一象限' }], 2,
    ['$ab<0$ with $a<0$ means $b>0$.\nNegative $x$, positive $y$: quadrant II. Answer C.', '$ab<0$ و $a<0$ إذن $b>0$.\nالإحداثي السيني سالب والصادي موجب: الربع الثاني. الإجابة C.', '$ab<0$ 且 $a<0$，所以 $b>0$。\n横坐标负、纵坐标正：第二象限，选 C。']);
  Q(6, 'm-trig', 1, ['Evaluate $\\cos\\frac{5\\pi}{6}$.', 'احسب $\\cos\\frac{5\\pi}{6}$.', '求 $\\cos\\frac{5\\pi}{6}$。'],
    ['-\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{1}{2}', '\\frac{1}{2}'], 0,
    ['$\\frac{5\\pi}{6}=\\pi-\\frac{\\pi}{6}$ lies in quadrant II where cosine is negative.\n$\\cos\\frac{5\\pi}{6}=-\\cos\\frac{\\pi}{6}=-\\frac{\\sqrt{3}}{2}$. Answer A.',
     '$\\frac{5\\pi}{6}=\\pi-\\frac{\\pi}{6}$ في الربع الثاني حيث جيب التمام سالب.\n$\\cos\\frac{5\\pi}{6}=-\\cos\\frac{\\pi}{6}=-\\frac{\\sqrt{3}}{2}$. الإجابة A.',
     '$\\frac{5\\pi}{6}=\\pi-\\frac{\\pi}{6}$ 在第二象限，余弦为负。\n$\\cos\\frac{5\\pi}{6}=-\\frac{\\sqrt{3}}{2}$，选 A。']);
  Q(7, 'm-func', 1, ['Over its domain, classify $f(x)=\\ln(x^2)$.', 'صنّف الدالة $f(x)=\\ln(x^2)$ على مجالها.', '判断 $f(x)=\\ln(x^2)$ 的奇偶性。'],
    [{ en: 'Parity cannot be determined', ar: 'لا يمكن تحديد الزوجية', zh: '无法判断' }, { en: 'Neither odd nor even', ar: 'ليست زوجية ولا فردية', zh: '非奇非偶' }, { en: 'Odd', ar: 'فردية', zh: '奇函数' }, { en: 'Even', ar: 'زوجية', zh: '偶函数' }], 3,
    ['Domain $x\\ne 0$ is symmetric about $0$.\n$f(-x)=\\ln((-x)^2)=\\ln(x^2)=f(x)$, so $f$ is even. Answer D.', 'المجال $x\\ne 0$ متماثل حول الصفر.\n$f(-x)=\\ln((-x)^2)=\\ln(x^2)=f(x)$ إذن الدالة زوجية. الإجابة D.', '定义域 $x\\ne 0$ 关于原点对称。\n$f(-x)=f(x)$，为偶函数，选 D。']);
  Q(8, 'm-func', 2, ['Find the inverse function of $y=\\frac{3x-2}{2x+1}$.', 'أوجد الدالة العكسية لـ $y=\\frac{3x-2}{2x+1}$.', '求 $y=\\frac{3x-2}{2x+1}$ 的反函数。'],
    ['y=\\frac{x+2}{3-2x}', 'y=\\frac{2x-3}{x+2}', 'y=-\\frac{2x-3}{x+2}', 'y=\\frac{x+2}{2x-3}'], 0,
    ['$y(2x+1)=3x-2 \\Rightarrow x(2y-3)=-(y+2)$.\n$x=\\frac{y+2}{3-2y}$; swap $x,y$: $y=\\frac{x+2}{3-2x}$. Answer A.\n(Option D was adjusted: in the recalled version it was an equivalent form of A.)',
     '$y(2x+1)=3x-2 \\Rightarrow x(2y-3)=-(y+2)$.\n$x=\\frac{y+2}{3-2y}$ ثم نبدّل $x$ و $y$: $y=\\frac{x+2}{3-2x}$. الإجابة A.\n(عُدّل الخيار D لأنه في النسخة المسترجعة كان صيغة مكافئة لـ A).',
     '$y(2x+1)=3x-2 \\Rightarrow x(2y-3)=-(y+2)$。\n$x=\\frac{y+2}{3-2y}$，互换得 $y=\\frac{x+2}{3-2x}$，选 A。\n（回忆版 D 与 A 等价，已调整）']);
  Q(9, 'm-trig', 1, ['On which interval is $\\sin x$ increasing?', 'على أي فترة تكون $\\sin x$ متزايدة؟', '$\\sin x$ 在下列哪个区间上单调递增？'],
    ['[-\\frac{\\pi}{2},\\frac{\\pi}{2}]', '[-\\pi,\\pi]', '(-\\infty,\\infty)', '[0,\\pi]'], 0,
    ['$\\sin x$ increases on $[-\\frac{\\pi}{2}+2k\\pi,\\frac{\\pi}{2}+2k\\pi]$.\nWith $k=0$: $[-\\frac{\\pi}{2},\\frac{\\pi}{2}]$. Answer A.', '$\\sin x$ متزايدة على $[-\\frac{\\pi}{2}+2k\\pi,\\frac{\\pi}{2}+2k\\pi]$.\nعند $k=0$: $[-\\frac{\\pi}{2},\\frac{\\pi}{2}]$. الإجابة A.', '$\\sin x$ 的增区间为 $[-\\frac{\\pi}{2}+2k\\pi,\\frac{\\pi}{2}+2k\\pi]$，选 A。']);
  Q(10, 'm-seq', 1, ['Arithmetic sequence: $a_1=2$, $d=3$. Find $a_{100}$.', 'متتابعة حسابية: $a_1=2$ و $d=3$. أوجد $a_{100}$.', '等差数列 $a_1=2,d=3$，求 $a_{100}$。'],
    ['298', '299', '302', '305'], 1,
    ['$a_n=a_1+(n-1)d$.\n$a_{100}=2+99\\times 3=299$. Answer B.', '$a_n=a_1+(n-1)d$.\n$a_{100}=2+99\\times 3=299$. الإجابة B.', '$a_{100}=2+99\\times 3=299$，选 B。']);
  Q(11, 'm-ineq', 2, ['Solve $\\frac{2x-3}{3x-4}\\le 0$.', 'حل $\\frac{2x-3}{3x-4}\\le 0$.', '解 $\\frac{2x-3}{3x-4}\\le 0$。'],
    ['[\\frac{4}{3},\\frac{3}{2}]', '(\\frac{4}{3},\\frac{3}{2})', '(\\frac{4}{3},\\frac{3}{2}]', '[\\frac{4}{3},\\frac{3}{2})'], 2,
    ['Critical points: $x=\\frac{3}{2}$ (numerator) and $x=\\frac{4}{3}$ (denominator).\nThe quotient is $\\le 0$ between them; $\\frac{3}{2}$ is allowed (value $0$) but $\\frac{4}{3}$ is not (division by $0$).\n$(\\frac{4}{3},\\frac{3}{2}]$. Answer C.',
     'النقاط الحرجة: $x=\\frac{3}{2}$ (البسط) و $x=\\frac{4}{3}$ (المقام).\nالكسر $\\le 0$ بينهما؛ نضم $\\frac{3}{2}$ (القيمة صفر) ونستبعد $\\frac{4}{3}$ (المقام صفر).\n$(\\frac{4}{3},\\frac{3}{2}]$. الإجابة C.',
     '临界点 $\\frac{3}{2}$（分子）与 $\\frac{4}{3}$（分母）。\n分式 $\\le 0$ 在两者之间，$\\frac{3}{2}$ 可取，$\\frac{4}{3}$ 不可取。选 C。']);
  Q(12, 'm-seq', 1, ['Find the geometric mean(s) between $3$ and $12$.', 'أوجد الوسط (الأوساط) الهندسي بين $3$ و $12$.', '求 $3$ 与 $12$ 的等比中项。'],
    ['\\pm 10', '\\pm 8', '\\pm 4', '\\pm 6'], 3,
    ['$G^2=3\\times 12=36$.\n$G=\\pm 6$. Answer D.', '$G^2=3\\times 12=36$.\n$G=\\pm 6$. الإجابة D.', '$G^2=36$，$G=\\pm 6$，选 D。']);
  Q(13, 'm-line', 1, ['Find the angle of inclination of $x+\\sqrt{3}y-2=0$.', 'أوجد زاوية ميل المستقيم $x+\\sqrt{3}y-2=0$.', '求直线 $x+\\sqrt{3}y-2=0$ 的倾斜角。'],
    ['150°', '60°', '30°', '120°'], 0,
    ['Slope $k=-\\frac{1}{\\sqrt{3}}=-\\frac{\\sqrt{3}}{3}$.\n$\\tan\\theta=-\\frac{\\sqrt{3}}{3}$ with $0°\\le\\theta<180°$ gives $\\theta=150°$. Answer A.', 'الميل $k=-\\frac{1}{\\sqrt{3}}$.\n$\\tan\\theta=-\\frac{\\sqrt{3}}{3}$ و $0°\\le\\theta<180°$ إذن $\\theta=150°$. الإجابة A.', '斜率 $k=-\\frac{\\sqrt{3}}{3}$，倾斜角 $150°$，选 A。']);
  Q(14, 'm-trigid', 1, ['Triangle $ABC$ has $BC=5$, $AC=12$, $AB=13$. Find $\\sin A$.', 'المثلث $ABC$ فيه $BC=5$ و $AC=12$ و $AB=13$. أوجد $\\sin A$.', '在 $\\triangle ABC$ 中 $BC=5,AC=12,AB=13$，求 $\\sin A$。'],
    ['\\frac{5}{13}', '\\frac{5}{12}', '\\frac{12}{13}', '\\frac{7}{12}'], 0,
    ['$5^2+12^2=13^2$, so the right angle is at $C$ and $AB$ is the hypotenuse.\n$\\sin A=\\frac{BC}{AB}=\\frac{5}{13}$. Answer A.', '$5^2+12^2=13^2$ إذن الزاوية القائمة عند $C$ والوتر $AB$.\n$\\sin A=\\frac{BC}{AB}=\\frac{5}{13}$. الإجابة A.', '$5^2+12^2=13^2$，$C$ 为直角。\n$\\sin A=\\frac{5}{13}$，选 A。']);
  Q(15, 'm-seq', 1, ['Geometric sequence with $a_1=4$ and $a_4=32$. Find $a_3$.', 'متتابعة هندسية فيها $a_1=4$ و $a_4=32$. أوجد $a_3$.', '等比数列 $a_1=4,a_4=32$，求 $a_3$。'],
    ['8', '16', '-8', '-16'], 1,
    ['$q^3=\\frac{32}{4}=8$, so $q=2$.\n$a_3=4\\times 2^2=16$. Answer B.', '$q^3=\\frac{32}{4}=8$ إذن $q=2$.\n$a_3=4\\times 2^2=16$. الإجابة B.', '$q^3=8,q=2$，$a_3=16$，选 B。']);
  Q(16, 'm-line', 1, ['Which point is in quadrant III?', 'أي النقاط تقع في الربع الثالث؟', '哪个点在第三象限？'],
    ['(1,2)', '(1,-2)', '(-1,-2)', '(-1,2)'], 2,
    ['Quadrant III: both coordinates negative.\n$(-1,-2)$. Answer C.', 'الربع الثالث: الإحداثيان سالبان.\n$(-1,-2)$. الإجابة C.', '第三象限横纵坐标均为负，选 C。']);
  Q(17, 'm-line', 1, ['$A(-2,-1)$, $B(a,3)$ and $|AB|=5$. Find the possible values of $a$.', '$A(-2,-1)$ و $B(a,3)$ و $|AB|=5$. أوجد قيم $a$ الممكنة.', '$A(-2,-1)$，$B(a,3)$，$|AB|=5$，求 $a$。'],
    ['\\pm 5', '\\pm 1', '-1 \\text{ or } 5', '1 \\text{ or } -5'], 3,
    ['$(a+2)^2+(3+1)^2=25$.\n$(a+2)^2=9$, so $a+2=\\pm 3$: $a=1$ or $a=-5$. Answer D.', '$(a+2)^2+(3+1)^2=25$.\n$(a+2)^2=9$ ومنه $a=1$ أو $a=-5$. الإجابة D.', '$(a+2)^2+16=25$，$a=1$ 或 $-5$，选 D。']);
  Q(18, 'm-line', 1, ['Find the equation of the line through $M(0,-1)$ and $N(-2,0)$.', 'أوجد معادلة المستقيم المار بالنقطتين $M(0,-1)$ و $N(-2,0)$.', '求过 $M(0,-1)$，$N(-2,0)$ 的直线方程。'],
    ['2x+y+2=0', 'x+y+2=0', '2x+y+1=0', 'x+2y+2=0'], 3,
    ['Intercept form: $\\frac{x}{-2}+\\frac{y}{-1}=1$.\nMultiply by $-2$: $x+2y=-2$, i.e. $x+2y+2=0$. Answer D.', 'الصيغة المقطعية: $\\frac{x}{-2}+\\frac{y}{-1}=1$.\nنضرب في $-2$: $x+2y+2=0$. الإجابة D.', '截距式 $\\frac{x}{-2}+\\frac{y}{-1}=1$，即 $x+2y+2=0$，选 D。']);
  Q(19, 'm-explog', 2, ['Which numerical inequality is correct?', 'أي المتباينات العددية صحيحة؟', '下列不等式正确的是'],
    ['2.1^{\\frac{2}{3}}>1.2^{\\frac{2}{3}}', '2.1^{-2}>1.2^{-2}', '3^{2.25}>3^{3}', '0.75^{-0.2}>0.75^{-0.4}'], 0,
    ['A: $y=x^{\\frac{2}{3}}$ increases for $x>0$ and $2.1>1.2$ — true.\nB: $y=x^{-2}$ decreases for $x>0$ — false. C: $3^x$ increases, $2.25<3$ — false.\nD: $0.75^x$ decreases, $-0.2>-0.4$ so $0.75^{-0.2}<0.75^{-0.4}$ — false. Answer A.',
     'A: $y=x^{\\frac{2}{3}}$ متزايدة عندما $x>0$ و $2.1>1.2$ — صحيحة.\nB: $y=x^{-2}$ متناقصة — خطأ. C: $3^x$ متزايدة و $2.25<3$ — خطأ.\nD: $0.75^x$ متناقصة و $-0.2>-0.4$ إذن $0.75^{-0.2}<0.75^{-0.4}$ — خطأ. الإجابة A.',
     'A：$y=x^{\\frac{2}{3}}$ 在 $x>0$ 递增，正确。\nB、C、D 由单调性判断均错误。选 A。']);
  Q(20, 'm-line', 1, ['A circle has center $(-3,2)$ and radius $3$. Choose its equation.', 'دائرة مركزها $(-3,2)$ ونصف قطرها $3$. اختر معادلتها.', '圆心 $(-3,2)$，半径 $3$，求圆的方程。'],
    ['(x-3)^2+(y+2)^2=3', '(x+3)^2+(y-2)^2=9', '(x-3)^2+(y+2)^2=9', '(x+3)^2+(y-2)^2=3'], 1,
    ['$(x-a)^2+(y-b)^2=r^2$ with $a=-3$, $b=2$, $r^2=9$.\n$(x+3)^2+(y-2)^2=9$. Answer B.', '$(x-a)^2+(y-b)^2=r^2$ حيث $a=-3$ و $b=2$ و $r^2=9$.\n$(x+3)^2+(y-2)^2=9$. الإجابة B.', '$(x+3)^2+(y-2)^2=9$，选 B。']);
  Q(21, 'm-trig', 1, ['Which identity for $\\tan x$ is correct?', 'أي المتطابقات صحيحة لـ $\\tan x$؟', '关于 $\\tan x$ 正确的是'],
    ['\\frac{\\cos x}{\\sin x} (\\sin x\\ne 0)', '\\frac{\\sin x}{\\cos x} (\\cos x\\ne 0)', '\\frac{1}{\\sin x}', '\\frac{1}{\\cos x}'], 1,
    ['By definition $\\tan x=\\frac{\\sin x}{\\cos x}$, defined when $\\cos x\\ne 0$. Answer B.', 'بالتعريف $\\tan x=\\frac{\\sin x}{\\cos x}$ بشرط $\\cos x\\ne 0$. الإجابة B.', '$\\tan x=\\frac{\\sin x}{\\cos x}$，选 B。']);
  Q(22, 'm-seq', 1, ['Arithmetic sequence: $a_1=1$, $d=2$. Find $a_{10}$.', 'متتابعة حسابية: $a_1=1$ و $d=2$. أوجد $a_{10}$.', '等差数列 $a_1=1,d=2$，求 $a_{10}$。'],
    ['19', '17', '15', '21'], 0,
    ['$a_{10}=1+9\\times 2=19$. Answer A.', '$a_{10}=1+9\\times 2=19$. الإجابة A.', '$a_{10}=19$，选 A。']);
  Q(23, 'm-ineq', 1, ['If $a>b$, which statement is always true?', 'إذا كان $a>b$ فأي العبارات صحيحة دائمًا؟', '若 $a>b$，下列一定成立的是'],
    ['a^3>b^3', '|a|>|b|', 'a^2>b^2', '|a|<|b|'], 0,
    ['$y=x^3$ is increasing on $\\mathbb{R}$, so $a>b\\Rightarrow a^3>b^3$.\nCounter‑example for B, C: $a=1$, $b=-2$. Answer A.', '$y=x^3$ متزايدة على $\\mathbb{R}$ إذن $a^3>b^3$.\nمثال مضاد لـ B و C: $a=1$ و $b=-2$. الإجابة A.', '$y=x^3$ 在 $\\mathbb{R}$ 上递增，选 A；反例 $a=1,b=-2$。']);
  Q(24, 'm-line', 1, ['A circle has center $(-3,2)$ and radius $2$. Choose its equation.', 'دائرة مركزها $(-3,2)$ ونصف قطرها $2$. اختر معادلتها.', '圆心 $(-3,2)$，半径 $2$，求圆的方程。'],
    ['(x+3)^2+(y-2)^2=16', '(x+3)^2+(y-2)^2=4', '(x-3)^2+(y+2)^2=4', '(x-3)^2+(y+2)^2=16'], 1,
    ['$r^2=4$: $(x+3)^2+(y-2)^2=4$. Answer B.', '$r^2=4$: $(x+3)^2+(y-2)^2=4$. الإجابة B.', '$(x+3)^2+(y-2)^2=4$，选 B。']);
  Q(25, 'm-explog', 1, ['For $y=a^x$ to be increasing on $\\mathbb{R}$, what must $a$ satisfy?', 'لكي تكون $y=a^x$ متزايدة على $\\mathbb{R}$ ما شرط $a$؟', '要使 $y=a^x$ 在 $\\mathbb{R}$ 上递增，$a$ 满足'],
    ['a>1', 'a<0 \\text{ or } a>1', '0<a<1', 'a>0'], 0,
    ['An exponential function $a^x$ ($a>0, a\\ne 1$) increases exactly when $a>1$. Answer A.', 'الدالة الأسية $a^x$ متزايدة عندما $a>1$. الإجابة A.', '$a>1$ 时指数函数递增，选 A。']);
  Q(26, 'm-trigid', 1, ['If $\\sin\\alpha=\\frac{\\sqrt{3}}{3}$, evaluate $\\cos 2\\alpha$.', 'إذا كان $\\sin\\alpha=\\frac{\\sqrt{3}}{3}$ فاحسب $\\cos 2\\alpha$.', '若 $\\sin\\alpha=\\frac{\\sqrt{3}}{3}$，求 $\\cos 2\\alpha$。'],
    ['\\frac{2}{3}', '\\frac{1}{3}', '-\\frac{1}{3}', '-\\frac{2}{3}'], 1,
    ['$\\cos 2\\alpha=1-2\\sin^2\\alpha$.\n$=1-2\\times\\frac{1}{3}=\\frac{1}{3}$. Answer B.', '$\\cos 2\\alpha=1-2\\sin^2\\alpha$.\n$=1-2\\times\\frac{1}{3}=\\frac{1}{3}$. الإجابة B.', '$\\cos 2\\alpha=1-2\\sin^2\\alpha=\\frac{1}{3}$，选 B。']);
  Q(27, 'm-line', 2, ['The lines $ax+2y+8=0$, $4x+3y=10$ and $2x-y=10$ meet at one point. Find $a$.', 'المستقيمات $ax+2y+8=0$ و $4x+3y=10$ و $2x-y=10$ تتلاقى في نقطة واحدة. أوجد $a$.', '三条直线 $ax+2y+8=0$，$4x+3y=10$，$2x-y=10$ 交于一点，求 $a$。'],
    ['1', '-1', '3', '-3'], 1,
    ['Solve the last two: $y=2x-10$, $4x+6x-30=10$, so $x=4$, $y=-2$.\nSubstitute: $4a-4+8=0$, $a=-1$. Answer B.', 'نحل المعادلتين الأخيرتين: $y=2x-10$ ثم $x=4$ و $y=-2$.\nبالتعويض: $4a-4+8=0$ أي $a=-1$. الإجابة B.', '联立得交点 $(4,-2)$，代入 $4a-4+8=0$，$a=-1$，选 B。']);
  Q(28, 'm-conic', 1, ['For $mx^2+ny^2=1$ to represent a hyperbola, which condition is required?', 'لكي تمثل $mx^2+ny^2=1$ قطعًا زائدًا، ما الشرط اللازم؟', '方程 $mx^2+ny^2=1$ 表示双曲线的条件是'],
    ['mn>1', 'mn<0', 'mn<1', 'mn>0'], 1,
    ['A hyperbola needs the squared terms with opposite signs.\nSo $m$ and $n$ have opposite signs: $mn<0$. Answer B.', 'القطع الزائد يتطلب معاملي المربعين بإشارتين مختلفتين.\nإذن $mn<0$. الإجابة B.', '双曲线要求两平方项系数异号，$mn<0$，选 B。']);
  Q(29, 'm-explog', 1, ['If $a=\\lg 4$ and $b=\\lg 5$, compute $a+2b$.', 'إذا كان $a=\\lg 4$ و $b=\\lg 5$ فاحسب $a+2b$.', '若 $a=\\lg 4$，$b=\\lg 5$，求 $a+2b$。'],
    ['100', '4', '5', '2'], 3,
    ['$a+2b=\\lg 4+\\lg 25=\\lg 100$.\n$=2$. Answer D.', '$a+2b=\\lg 4+\\lg 25=\\lg 100=2$. الإجابة D.', '$\\lg 4+\\lg 25=\\lg 100=2$，选 D。']);
  Q(30, 'm-line', 1, ['Find the distance between $P(-1,2)$ and $Q(3,1)$.', 'أوجد المسافة بين $P(-1,2)$ و $Q(3,1)$.', '求 $P(-1,2)$ 与 $Q(3,1)$ 的距离。'],
    ['\\sqrt{5}', '5', '\\sqrt{13}', '\\sqrt{17}'], 3,
    ['$d=\\sqrt{(3+1)^2+(1-2)^2}=\\sqrt{17}$. Answer D.', '$d=\\sqrt{(3+1)^2+(1-2)^2}=\\sqrt{17}$. الإجابة D.', '$d=\\sqrt{16+1}=\\sqrt{17}$，选 D。']);
  Q(31, 'm-trig', 1, ['Find the least positive period of $f(x)=3\\cos(4x-\\frac{\\pi}{3})$.', 'أوجد أصغر دورة موجبة لـ $f(x)=3\\cos(4x-\\frac{\\pi}{3})$.', '求 $f(x)=3\\cos(4x-\\frac{\\pi}{3})$ 的最小正周期。'],
    ['\\frac{\\pi}{4}', '2\\pi', '\\frac{\\pi}{2}', '\\frac{\\pi}{3}'], 2,
    ['$T=\\frac{2\\pi}{|\\omega|}=\\frac{2\\pi}{4}=\\frac{\\pi}{2}$. Answer C.', '$T=\\frac{2\\pi}{|\\omega|}=\\frac{2\\pi}{4}=\\frac{\\pi}{2}$. الإجابة C.', '$T=\\frac{2\\pi}{4}=\\frac{\\pi}{2}$，选 C。']);
  Q(32, 'm-conic', 2, ['Find the directrix of $y=-\\frac{1}{4}x^2$.', 'أوجد معادلة الدليل للقطع $y=-\\frac{1}{4}x^2$.', '求抛物线 $y=-\\frac{1}{4}x^2$ 的准线方程。'],
    ['y=\\frac{1}{16}', 'x=\\frac{1}{16}', 'y=1', 'x=1'], 2,
    ['Rewrite: $x^2=-4y$, of the form $x^2=-2py$ with $p=2$.\nThe parabola opens downward; directrix $y=\\frac{p}{2}=1$. Answer C.', 'نعيد الكتابة: $x^2=-4y$ على صورة $x^2=-2py$ حيث $p=2$.\nالقطع مفتوح لأسفل، والدليل $y=\\frac{p}{2}=1$. الإجابة C.', '化为 $x^2=-4y$，$p=2$，开口向下，准线 $y=1$，选 C。']);
  Q(33, 'm-line', 1, ['Which line is parallel to $4x-2y-1=0$?', 'أي المستقيمات يوازي $4x-2y-1=0$؟', '与 $4x-2y-1=0$ 平行的直线是'],
    ['x+2y-1=0', '2x-y-1=0', '2x+y-1=0', 'x-2y-1=0'], 1,
    ['Slope of the given line: $k=2$.\n$2x-y-1=0$ also has slope $2$ and is a different line ($4x-2y-2=0$). Answer B.', 'ميل المستقيم المعطى $k=2$.\n$2x-y-1=0$ ميله $2$ وهو مستقيم مختلف. الإجابة B.', '斜率均为 $2$ 且不重合，选 B。']);
  Q(34, 'm-trigid', 2, ['Given $\\cos\\alpha=-\\frac{1}{2}$ and $\\alpha\\in(\\frac{\\pi}{2},\\pi)$, find $\\sin\\frac{\\alpha}{2}$.', 'إذا كان $\\cos\\alpha=-\\frac{1}{2}$ و $\\alpha\\in(\\frac{\\pi}{2},\\pi)$ فأوجد $\\sin\\frac{\\alpha}{2}$.', '已知 $\\cos\\alpha=-\\frac{1}{2}$，$\\alpha\\in(\\frac{\\pi}{2},\\pi)$，求 $\\sin\\frac{\\alpha}{2}$。'],
    ['\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}', '-\\frac{1}{2}', '\\frac{1}{2}'], 0,
    ['$\\alpha=\\frac{2\\pi}{3}$, so $\\frac{\\alpha}{2}=\\frac{\\pi}{3}$.\n$\\sin\\frac{\\pi}{3}=\\frac{\\sqrt{3}}{2}$. Answer A.', '$\\alpha=\\frac{2\\pi}{3}$ إذن $\\frac{\\alpha}{2}=\\frac{\\pi}{3}$.\n$\\sin\\frac{\\pi}{3}=\\frac{\\sqrt{3}}{2}$. الإجابة A.', '$\\alpha=\\frac{2\\pi}{3}$，$\\sin\\frac{\\pi}{3}=\\frac{\\sqrt{3}}{2}$，选 A。']);
  Q(35, 'm-trigid', 3, ['For acute $\\alpha$ and $\\beta$, which inequality is always true?', 'إذا كانت $\\alpha$ و $\\beta$ حادتين فأي المتباينات صحيحة دائمًا؟', '$\\alpha,\\beta$ 为锐角，下列一定成立的是'],
    ['\\sin\\alpha+\\sin\\beta<\\sin(\\alpha+\\beta)', '\\cos(\\alpha-\\beta)<\\cos(\\alpha+\\beta)', '\\cos\\alpha\\cos\\beta<\\cos(\\alpha+\\beta)', '\\sin(\\alpha-\\beta)<\\sin(\\alpha+\\beta)'], 3,
    ['$\\sin(\\alpha+\\beta)-\\sin(\\alpha-\\beta)=2\\cos\\alpha\\sin\\beta>0$ for acute angles, so D holds.\nThe others reverse: e.g. $\\cos(\\alpha-\\beta)-\\cos(\\alpha+\\beta)=2\\sin\\alpha\\sin\\beta>0$. Answer D.',
     '$\\sin(\\alpha+\\beta)-\\sin(\\alpha-\\beta)=2\\cos\\alpha\\sin\\beta>0$ للزوايا الحادة، إذن D صحيحة.\nالبقية معكوسة، مثلًا $\\cos(\\alpha-\\beta)-\\cos(\\alpha+\\beta)=2\\sin\\alpha\\sin\\beta>0$. الإجابة D.',
     '$\\sin(\\alpha+\\beta)-\\sin(\\alpha-\\beta)=2\\cos\\alpha\\sin\\beta>0$，选 D。']);
  Q(36, 'm-func', 2, ['Find the range of $f(x)=\\frac{1}{1+|x|}$, $x\\in\\mathbb{R}$.', 'أوجد مدى $f(x)=\\frac{1}{1+|x|}$ حيث $x\\in\\mathbb{R}$.', '求 $f(x)=\\frac{1}{1+|x|}$ 的值域。'],
    ['(0,1]', '[0,1]', '[0,1)', '(0,1)'], 0,
    ['$1+|x|\\ge 1$, so $0<\\frac{1}{1+|x|}\\le 1$; the maximum $1$ occurs at $x=0$.\nRange $(0,1]$. Answer A.', '$1+|x|\\ge 1$ إذن $0<f(x)\\le 1$، والقيمة $1$ عند $x=0$.\nالمدى $(0,1]$. الإجابة A.', '$1+|x|\\ge 1$，值域 $(0,1]$，选 A。']);
  Q(37, 'm-conic', 2, ['Find the directrix of $y^2=-x$.', 'أوجد معادلة دليل القطع $y^2=-x$.', '求 $y^2=-x$ 的准线方程。'],
    ['x=\\frac{1}{4}', 'x=\\frac{1}{2}', 'x=-\\frac{1}{4}', 'x=-\\frac{1}{2}'], 0,
    ['$y^2=-2px$ with $2p=1$, $p=\\frac{1}{2}$; opens to the left.\nDirectrix $x=\\frac{p}{2}=\\frac{1}{4}$. Answer A.', '$y^2=-2px$ حيث $2p=1$ أي $p=\\frac{1}{2}$، والقطع مفتوح لليسار.\nالدليل $x=\\frac{1}{4}$. الإجابة A.', '$2p=1$，开口向左，准线 $x=\\frac{1}{4}$，选 A。']);
  Q(38, 'm-trigid', 3, ['If $\\cos\\alpha=\\frac{1}{3}$ and $-\\frac{\\pi}{2}<\\alpha<0$, find $\\tan\\frac{\\alpha}{2}$.', 'إذا كان $\\cos\\alpha=\\frac{1}{3}$ و $-\\frac{\\pi}{2}<\\alpha<0$ فأوجد $\\tan\\frac{\\alpha}{2}$.', '若 $\\cos\\alpha=\\frac{1}{3}$，$-\\frac{\\pi}{2}<\\alpha<0$，求 $\\tan\\frac{\\alpha}{2}$。'],
    ['-\\sqrt{2}', '\\frac{\\sqrt{2}}{2}', '-\\frac{\\sqrt{2}}{2}', '\\sqrt{2}'], 2,
    ['$\\sin\\alpha=-\\frac{2\\sqrt{2}}{3}$ (fourth quadrant).\n$\\tan\\frac{\\alpha}{2}=\\frac{\\sin\\alpha}{1+\\cos\\alpha}=\\frac{-\\frac{2\\sqrt{2}}{3}}{\\frac{4}{3}}=-\\frac{\\sqrt{2}}{2}$. Answer C.',
     '$\\sin\\alpha=-\\frac{2\\sqrt{2}}{3}$ (الربع الرابع).\n$\\tan\\frac{\\alpha}{2}=\\frac{\\sin\\alpha}{1+\\cos\\alpha}=-\\frac{\\sqrt{2}}{2}$. الإجابة C.', '$\\sin\\alpha=-\\frac{2\\sqrt{2}}{3}$，$\\tan\\frac{\\alpha}{2}=\\frac{\\sin\\alpha}{1+\\cos\\alpha}=-\\frac{\\sqrt{2}}{2}$，选 C。']);
  Q(39, 'm-trig', 1, ['If $\\sin\\alpha=\\frac{1}{3}$, compute $\\cos(\\frac{\\pi}{2}+\\alpha)$.', 'إذا كان $\\sin\\alpha=\\frac{1}{3}$ فاحسب $\\cos(\\frac{\\pi}{2}+\\alpha)$.', '若 $\\sin\\alpha=\\frac{1}{3}$，求 $\\cos(\\frac{\\pi}{2}+\\alpha)$。'],
    ['-\\frac{1}{3}', '-\\frac{2\\sqrt{2}}{3}', '\\frac{1}{3}', '\\frac{2\\sqrt{2}}{3}'], 0,
    ['Reduction formula: $\\cos(\\frac{\\pi}{2}+\\alpha)=-\\sin\\alpha=-\\frac{1}{3}$. Answer A.', 'قاعدة الاختزال: $\\cos(\\frac{\\pi}{2}+\\alpha)=-\\sin\\alpha=-\\frac{1}{3}$. الإجابة A.', '诱导公式 $\\cos(\\frac{\\pi}{2}+\\alpha)=-\\sin\\alpha=-\\frac{1}{3}$，选 A。']);
  Q(40, 'm-trig', 1, ['Which statement about $f(x)=\\tan x$ is incorrect?', 'أي العبارات عن $f(x)=\\tan x$ غير صحيحة؟', '关于 $f(x)=\\tan x$ 错误的是'],
    ['f(-x)=-f(x)', { en: '$f$ is even', ar: '$f$ دالة زوجية', zh: '$f$ 是偶函数' }, { en: '$f$ increases on $(-\\frac{\\pi}{2},\\frac{\\pi}{2})$', ar: '$f$ متزايدة على $(-\\frac{\\pi}{2},\\frac{\\pi}{2})$', zh: '$f$ 在 $(-\\frac{\\pi}{2},\\frac{\\pi}{2})$ 上递增' }, { en: 'Exactly one zero on $(-\\frac{\\pi}{2},\\frac{\\pi}{2})$', ar: 'لها صفر واحد فقط على $(-\\frac{\\pi}{2},\\frac{\\pi}{2})$', zh: '在 $(-\\frac{\\pi}{2},\\frac{\\pi}{2})$ 上恰有一个零点' }], 1,
    ['$\\tan(-x)=-\\tan x$, so tangent is odd, not even.\nThe incorrect statement is B.', '$\\tan(-x)=-\\tan x$ إذن الدالة فردية وليست زوجية.\nالعبارة الخاطئة B.', '$\\tan x$ 是奇函数，B 错误。']);
  Q(41, 'm-seq', 2, ['Sequence: $a_1=\\frac{1}{2}$ and $\\frac{1}{a_{n+1}}=\\frac{1}{a_n}+1$. Find $a_6$.', 'متتابعة: $a_1=\\frac{1}{2}$ و $\\frac{1}{a_{n+1}}=\\frac{1}{a_n}+1$. أوجد $a_6$.', '数列 $a_1=\\frac{1}{2}$，$\\frac{1}{a_{n+1}}=\\frac{1}{a_n}+1$，求 $a_6$。'],
    ['\\frac{1}{7}', '\\frac{1}{6}', '\\frac{1}{9}', '\\frac{1}{8}'], 0,
    ['$\\{\\frac{1}{a_n}\\}$ is arithmetic with first term $2$ and difference $1$.\n$\\frac{1}{a_6}=2+5=7$, so $a_6=\\frac{1}{7}$. Answer A.', '$\\{\\frac{1}{a_n}\\}$ متتابعة حسابية حدها الأول $2$ وأساسها $1$.\n$\\frac{1}{a_6}=7$ إذن $a_6=\\frac{1}{7}$. الإجابة A.', '$\\{\\frac{1}{a_n}\\}$ 为首项 2 公差 1 的等差数列，$a_6=\\frac{1}{7}$，选 A。']);
  Q(42, 'm-explog', 2, ['Solve $\\log_5(2x+1)\\ge 0$.', 'حل $\\log_5(2x+1)\\ge 0$.', '解 $\\log_5(2x+1)\\ge 0$。'],
    ['x>1', 'x>0', 'x\\ge 0', 'x\\ge 1'], 2,
    ['$\\log_5$ is increasing and $\\log_5 1=0$, so $2x+1\\ge 1$.\n$x\\ge 0$ (this already ensures $2x+1>0$). Answer C.', '$\\log_5$ متزايدة و $\\log_5 1=0$، إذن $2x+1\\ge 1$.\n$x\\ge 0$. الإجابة C.', '$2x+1\\ge 1$，$x\\ge 0$，选 C。']);
  Q(43, 'm-conic', 1, ['An ellipse has major‑axis length $10$ and foci $(\\pm 3,0)$. Choose its equation.', 'قطع ناقص طول محوره الأكبر $10$ وبؤرتاه $(\\pm 3,0)$. اختر معادلته.', '椭圆长轴长 $10$，焦点 $(\\pm 3,0)$，求方程。'],
    ['\\frac{x^2}{25}+\\frac{y^2}{16}=1', '\\frac{x^2}{16}+\\frac{y^2}{9}=1', '\\frac{x^2}{9}+\\frac{y^2}{25}=1', '\\frac{x^2}{16}+\\frac{y^2}{25}=1'], 0,
    ['$2a=10$, $a=5$; $c=3$; $b^2=a^2-c^2=16$.\nFoci on the $x$‑axis: $\\frac{x^2}{25}+\\frac{y^2}{16}=1$. Answer A.', '$2a=10$ أي $a=5$ و $c=3$ و $b^2=a^2-c^2=16$.\nالبؤرتان على محور السينات: $\\frac{x^2}{25}+\\frac{y^2}{16}=1$. الإجابة A.', '$a=5,c=3,b^2=16$，选 A。']);
  Q(44, 'm-vec', 1, ['Let $\\vec{a}=(-2,3)$ and $\\vec{b}=(2,1)$. Compute $\\vec{a}-2\\vec{b}$.', 'ليكن $\\vec{a}=(-2,3)$ و $\\vec{b}=(2,1)$. احسب $\\vec{a}-2\\vec{b}$.', '$\\vec{a}=(-2,3)$，$\\vec{b}=(2,1)$，求 $\\vec{a}-2\\vec{b}$。'],
    ['(-6,1)', '(-6,-1)', '(6,-1)', '(6,1)'], 0,
    ['$2\\vec{b}=(4,2)$.\n$\\vec{a}-2\\vec{b}=(-2-4,3-2)=(-6,1)$. Answer A.', '$2\\vec{b}=(4,2)$.\n$\\vec{a}-2\\vec{b}=(-6,1)$. الإجابة A.', '$(-2-4,3-2)=(-6,1)$，选 A。']);
  Q(45, 'm-line', 2, ['Line $l$ is perpendicular to $x+2y+4=0$ and passes through the intersection of $x+y+1=0$ and $2x+y-1=0$. Choose $l$.', 'المستقيم $l$ عمودي على $x+2y+4=0$ ويمر بنقطة تقاطع $x+y+1=0$ و $2x+y-1=0$. اختر $l$.', '直线 $l$ 垂直于 $x+2y+4=0$，且过 $x+y+1=0$ 与 $2x+y-1=0$ 的交点，求 $l$。'],
    ['2x-y-7=0', 'x-2y-1=0', '2x+y-5=0', 'x+2y-3=0'], 0,
    ['Intersection: subtract the equations, $x=2$, $y=-3$.\nGiven slope $-\\frac{1}{2}$, so $l$ has slope $2$: $y+3=2(x-2)$, i.e. $2x-y-7=0$. Answer A.', 'نقطة التقاطع: $x=2$ و $y=-3$.\nميل المعطى $-\\frac{1}{2}$ فميل $l$ هو $2$: $y+3=2(x-2)$ أي $2x-y-7=0$. الإجابة A.', '交点 $(2,-3)$，斜率 $2$，$2x-y-7=0$，选 A。']);
  Q(46, 'm-cplx', 3, ['Let $z_1,z_2$ solve $z^2-2z+2=0$ and $a_n=(z_1^n-z_2^n)^2$. Find $a_4$.', 'ليكن $z_1,z_2$ حلي $z^2-2z+2=0$ و $a_n=(z_1^n-z_2^n)^2$. أوجد $a_4$.', '$z_1,z_2$ 是 $z^2-2z+2=0$ 的根，$a_n=(z_1^n-z_2^n)^2$，求 $a_4$。'],
    ['32', '-64', '0', '-32'], 2,
    ['$z=1\\pm i$.\n$(1+i)^2=2i$, so $(1+i)^4=(2i)^2=-4$; likewise $(1-i)^4=(-2i)^2=-4$.\n$a_4=(-4-(-4))^2=0$. Answer C.', '$z=1\\pm i$.\n$(1+i)^4=(2i)^2=-4$ و $(1-i)^4=(-2i)^2=-4$.\n$a_4=0$. الإجابة C.', '$z=1\\pm i$，$(1\\pm i)^4=-4$，$a_4=0$，选 C。']);
  Q(47, 'm-seq', 3, ['If $a_n=2^{n+1}-3n$ and $S_n$ is the sum of the first $n$ terms, choose $S_n$.', 'إذا كان $a_n=2^{n+1}-3n$ و $S_n$ مجموع أول $n$ حدًا، فاختر $S_n$.', '$a_n=2^{n+1}-3n$，求前 $n$ 项和 $S_n$。'],
    ['2^{n+2}-\\frac{3n(n+1)}{2}+4', '2^{n+2}-3n-4', '2^{n+2}+\\frac{3n(n+1)}{2}-4', '2^{n+2}-\\frac{3n(n+1)}{2}-4'], 3,
    ['Split: $\\sum 2^{k+1}=4+8+\\dots+2^{n+1}=2^{n+2}-4$.\n$\\sum 3k=\\frac{3n(n+1)}{2}$.\n$S_n=2^{n+2}-\\frac{3n(n+1)}{2}-4$. Answer D.', 'نفصل: $\\sum 2^{k+1}=2^{n+2}-4$.\n$\\sum 3k=\\frac{3n(n+1)}{2}$.\n$S_n=2^{n+2}-\\frac{3n(n+1)}{2}-4$. الإجابة D.', '分组求和：$2^{n+2}-4-\\frac{3n(n+1)}{2}$，选 D。']);
  Q(48, 'm-prob', 2, ['A bag has five equal balls: red 1, red 2, black 1, black 2, white 1. Two are drawn without replacement. Find P(different colours) and P(at least one label 1).', 'كيس فيه خمس كرات: أحمر١، أحمر٢، أسود١، أسود٢، أبيض١. سُحبت كرتان دون إرجاع. أوجد احتمال (اختلاف اللونين) واحتمال (رقم ١ على الأقل في إحداهما).', '袋中有红1、红2、黑1、黑2、白1五个球，不放回取两个。求 P(颜色不同) 与 P(至少一个标号为1)。'],
    ['\\frac{4}{5}, \\frac{9}{10}', '\\frac{3}{5}, \\frac{7}{10}', '\\frac{3}{5}, \\frac{9}{10}', '\\frac{7}{5}, \\frac{1}{10}'], 0,
    ['Total pairs: $C_5^2=10$.\nSame colour: red pair and black pair, 2 cases, so $P=1-\\frac{2}{10}=\\frac{4}{5}$.\nNo label 1: only {red 2, black 2}, 1 case, so $P=1-\\frac{1}{10}=\\frac{9}{10}$. Answer A.',
     'عدد الأزواج: $C_5^2=10$.\nنفس اللون: زوج أحمر وزوج أسود (حالتان) إذن $P=1-\\frac{2}{10}=\\frac{4}{5}$.\nبلا رقم ١: {أحمر٢، أسود٢} حالة واحدة إذن $P=\\frac{9}{10}$. الإجابة A.',
     '共 $C_5^2=10$ 种；同色 2 种，$P=\\frac{4}{5}$；不含 1 号仅 1 种，$P=\\frac{9}{10}$，选 A。']);
})();
