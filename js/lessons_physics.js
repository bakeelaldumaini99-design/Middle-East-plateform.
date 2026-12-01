/* Physics lessons — trilingual. In Arabic mode symbols switch to Arabic school notation (ع، ز، ت، ك، ق …). */
(function () {
  const L = window.LESSONS = window.LESSONS || {};
  const T = (ar, en, zh) => ({ ar, en, zh });
  const K = T;

  L['p-kin'] = {
    lead: T('علم الحركة يصف الحركة دون أسبابها: الإزاحة والسرعة والتسارع، ومعادلات الحركة بتسارع ثابت والسقوط الحر.', 'Kinematics describes motion without its causes: displacement, velocity, acceleration, uniformly accelerated motion and free fall.', '运动学描述运动本身：位移、速度、加速度，匀变速直线运动与自由落体。'),
    ki: K(['الإزاحة والسرعة والتسارع كميات متجهة، أما المسافة والزمن والسرعة القياسية فكميات قياسية.', 'ميل منحنى الموضع–الزمن = السرعة، وميل منحنى السرعة–الزمن = التسارع، والمساحة تحته = الإزاحة.', 'من السكون بتسارع ثابت: المسافات في ثوانٍ متتالية بنسبة $1:3:5:\\dots$', 'السقوط الحر: $v_0=0$ و $a=g\\approx 10\\u{m/s^2}$.', 'المقذوف الأفقي: حركة منتظمة أفقيًا وسقوط حر رأسيًا.'],
      ['Displacement, velocity, acceleration are vectors; distance, time, speed are scalars.', 'Slope of $x$–$t$ = velocity; slope of $v$–$t$ = acceleration; area under $v$–$t$ = displacement.', 'From rest, distances in successive equal intervals are $1:3:5:\\dots$', 'Free fall: $v_0=0$, $a=g\\approx 10\\u{m/s^2}$.', 'Horizontal projectile: uniform horizontally, free fall vertically.'],
      ['位移、速度、加速度是矢量；路程、时间、速率是标量。', 'x-t 图斜率为速度；v-t 图斜率为加速度，面积为位移。', '初速度为零：连续相等时间内位移比 1:3:5。', '自由落体 $v_0=0,a=g$。', '平抛：水平匀速，竖直自由落体。']),
    f: [{ m: 'v=v_0+at' }, { m: 'x=v_0t+\\frac{1}{2}at^2' }, { m: 'v^2-v_0^2=2ax' }, { m: 'h=\\frac{1}{2}gt^2' }],
    ex: { q: T('سيارة تتحرك بسرعة $20\\u{m/s}$ ثم تكبح بتسارع $5\\u{m/s^2}$. ما مسافة التوقف؟', 'A car at $20\\u{m/s}$ brakes at $5\\u{m/s^2}$. Find the stopping distance.', '汽车以 $20\\u{m/s}$ 行驶，以 $5\\u{m/s^2}$ 刹车，求刹车距离。'), s: T('$v^2-v_0^2=2ax$ مع $v=0$.\n$x=\\frac{v_0^2}{2a}=\\frac{400}{10}=40\\u{m}$.', '$v^2-v_0^2=2ax$ with $v=0$.\n$x=\\frac{v_0^2}{2a}=\\frac{400}{10}=40\\u{m}$.', '$x=\\frac{v_0^2}{2a}=40\\u{m}$。') },
    tip: T('في مسائل الكبح تحقق أولًا من زمن التوقف — قد يتوقف الجسم قبل الزمن المعطى.', 'In braking problems, first find the stopping time — the car may stop before the given time.', '刹车问题先算停止时间。'),
    trap: T('متوسط السرعة القياسية = المسار ÷ الزمن، وليس الإزاحة ÷ الزمن.', 'Average speed = path ÷ time, not displacement ÷ time.', '平均速率=路程/时间。')
  };
  L['p-force'] = {
    lead: T('القوى الأساسية: الوزن، رد الفعل، الاحتكاك، الشد، قوة النابض. الاتزان يعني محصلة صفرية.', 'Basic forces: weight, normal force, friction, tension, spring force. Equilibrium means zero resultant.', '常见力：重力、弹力、摩擦力、拉力。平衡即合力为零。'),
    ki: K(['قانون هوك: $F=kx$ حيث $x$ الاستطالة أو الانضغاط.', 'الاحتكاك الحركي $f=\\mu N$؛ أما السكوني فيساوي القوة التي يوازنها (حتى حدٍّ أقصى).', 'محصلة قوتين بين $|F_1-F_2|$ و $F_1+F_2$.', 'على المستوى المائل: مركبة الوزن على المستوى $mg\\sin\\theta$ وعموديًا $mg\\cos\\theta$.', 'شرط الاتزان: $\\sum F_x=0$ و $\\sum F_y=0$.'],
      ['Hooke’s law: $F=kx$, $x$ the extension or compression.', 'Kinetic friction $f=\\mu N$; static friction equals whatever it balances (up to a maximum).', 'Resultant of two forces lies between $|F_1-F_2|$ and $F_1+F_2$.', 'On an incline: along the slope $mg\\sin\\theta$; perpendicular $mg\\cos\\theta$.', 'Equilibrium: $\\sum F_x=0$, $\\sum F_y=0$.'],
      ['胡克定律 $F=kx$。', '滑动摩擦 $f=\\mu N$，静摩擦由平衡决定。', '两力合力范围。', '斜面上重力分解。', '平衡条件。']),
    f: [{ m: 'F=kx' }, { m: 'f=\\mu N' }, { m: 'F_{\\parallel}=mg\\sin\\theta' }],
    ex: { q: T('جسم $2\\u{kg}$ ساكن على مستوى مائل $37°$. أوجد قوة الاحتكاك ($\\sin 37°=0.6$).', 'A $2\\u{kg}$ block rests on a $37°$ incline. Find friction ($\\sin 37°=0.6$).', '$2\\u{kg}$ 物块静止于 $37°$ 斜面，求摩擦力。'), s: T('الجسم ساكن فالاحتكاك سكوني يوازن مركبة الوزن.\n$f=mg\\sin 37°=2\\times 10\\times 0.6=12\\u{N}$ لأعلى المستوى.', 'At rest, static friction balances the weight component.\n$f=mg\\sin 37°=12\\u{N}$ up the slope.', '$f=mg\\sin 37°=12\\u{N}$，沿斜面向上。') },
    tip: T('ارسم مخطط الجسم الحر دائمًا قبل الحساب.', 'Always draw a free‑body diagram first.', '先画受力分析图。'),
    trap: T('لا تستخدم $\\mu N$ للاحتكاك السكوني إلا عند حافة الانزلاق.', 'Don’t use $\\mu N$ for static friction unless it’s about to slip.', '静摩擦不一定等于 $\\mu N$。')
  };
  L['p-newton'] = {
    lead: T('قوانين نيوتن الثلاثة تربط القوة بالحركة: القصور الذاتي، $F=ma$، والفعل ورد الفعل.', 'Newton’s three laws link force and motion: inertia, $F=ma$, action–reaction.', '牛顿三定律：惯性、$F=ma$、作用力与反作用力。'),
    ki: K(['القانون الأول: الجسم يبقى ساكنًا أو متحركًا بانتظام ما لم تؤثر فيه قوة محصلة. الكتلة مقياس القصور.', 'القانون الثاني: $F_{net}=ma$، والتسارع في اتجاه المحصلة.', 'القانون الثالث: قوتا الفعل ورد الفعل متساويتان متعاكستان وتؤثران في جسمين مختلفين.', 'الوزن $G=mg$؛ في المصعد المتسارع لأعلى يقرأ الميزان أكثر من $mg$.', 'للأجسام المتصلة: عامل النظام كجسم واحد لإيجاد التسارع ثم افصل لإيجاد الشد.'],
      ['First law: a body stays at rest or in uniform motion unless a net force acts. Mass measures inertia.', 'Second law: $F_{net}=ma$; acceleration points along the net force.', 'Third law: action and reaction are equal, opposite and act on different bodies.', 'Weight $G=mg$; accelerating upward, a scale reads more than $mg$.', 'Connected bodies: treat as one system for $a$, then isolate one to find tension.'],
      ['第一定律：惯性。质量是惯性大小的量度。', '第二定律 $F=ma$。', '第三定律：作用在两个物体上。', '超重与失重。', '整体法与隔离法。']),
    f: [{ m: 'F=ma' }, { m: 'G=mg' }, { m: 'N=m(g+a)', l: T('مصعد يتسارع لأعلى', 'lift accelerating up', '加速上升') }],
    ex: { q: T('جسمان $2\\u{kg}$ و $3\\u{kg}$ متصلان بخيط على سطح أملس، ويُسحب الأول بقوة $10\\u{N}$. أوجد الشد.', 'Blocks of $2\\u{kg}$ and $3\\u{kg}$ joined by a string on a smooth surface; $10\\u{N}$ pulls the first. Find the tension.', '光滑面上 2 kg、3 kg 物块用绳连接，用 10 N 拉 2 kg 物块，求绳拉力。'), s: T('التسارع: $a=\\frac{10}{5}=2\\u{m/s^2}$.\nالشد يسحب الجسم $3\\u{kg}$: $T=3\\times 2=6\\u{N}$.', '$a=\\frac{10}{5}=2\\u{m/s^2}$.\nThe string pulls the $3\\u{kg}$ block: $T=6\\u{N}$.', '$a=2\\u{m/s^2}$，$T=6\\u{N}$。') },
    tip: T('اختر اتجاه الحركة موجبًا، واكتب $F_{net}=ma$ لكل جسم.', 'Choose the direction of motion as positive; write $F_{net}=ma$ for each body.', '规定正方向，分别列方程。'),
    trap: T('الفعل ورد الفعل لا يلغي أحدهما الآخر لأنهما على جسمين مختلفين.', 'Action and reaction never cancel — they act on different bodies.', '作用力与反作用力不能抵消。')
  };
  L['p-circ'] = {
    lead: T('في الحركة الدائرية المنتظمة يتغير اتجاه السرعة باستمرار، فيلزم تسارع مركزي. الجاذبية توفر القوة المركزية للأقمار.', 'In uniform circular motion the velocity direction keeps changing, requiring centripetal acceleration. Gravity provides it for satellites.', '匀速圆周运动需要向心加速度；万有引力提供卫星的向心力。'),
    ki: K(['$v=\\omega r$ و $\\omega=\\frac{2\\pi}{T}$.', 'التسارع المركزي $a=\\frac{v^2}{r}=\\omega^2r$ نحو المركز.', 'النقاط على جسم صلب دوّار لها نفس $\\omega$؛ والنقاط على حزام أو تروس متلامسة لها نفس $v$.', 'الجذب العام: $F=G\\frac{Mm}{r^2}$.', 'للقمر الصناعي: كلما زاد $r$ قلّت $v$ وزاد الدور $T$.'],
      ['$v=\\omega r$, $\\omega=\\frac{2\\pi}{T}$.', 'Centripetal acceleration $a=\\frac{v^2}{r}=\\omega^2r$ toward the centre.', 'Points on one rigid rotating body share $\\omega$; points on a belt or meshing gears share $v$.', 'Gravitation: $F=G\\frac{Mm}{r^2}$.', 'Satellites: larger $r$ → smaller $v$, longer period $T$.'],
      ['$v=\\omega r$。', '向心加速度 $a=\\frac{v^2}{r}$。', '同轴转动角速度相同，皮带传动线速度相同。', '万有引力定律。', '高轨低速长周期。']),
    f: [{ m: 'a=\\frac{v^2}{r}=\\omega^2r' }, { m: 'F=G\\frac{Mm}{r^2}' }, { m: 'v=\\sqrt{\\frac{GM}{r}}', l: T('سرعة القمر المداري', 'orbital speed', '环绕速度') }],
    ex: { q: T('جسم يدور في دائرة نصف قطرها $0.5\\u{m}$ بسرعة $2\\u{m/s}$. أوجد تسارعه المركزي.', 'A body moves in a circle of radius $0.5\\u{m}$ at $2\\u{m/s}$. Find its centripetal acceleration.', '半径 $0.5\\u{m}$，速度 $2\\u{m/s}$，求向心加速度。'), s: T('$a=\\frac{v^2}{r}=\\frac{4}{0.5}=8\\u{m/s^2}$.', '$a=\\frac{v^2}{r}=\\frac{4}{0.5}=8\\u{m/s^2}$.', '$a=8\\u{m/s^2}$。') },
    tip: T('حدد أولًا: هل المشترك $\\omega$ أم $v$؟', 'First decide what is shared: $\\omega$ or $v$?', '先判断角速度相同还是线速度相同。'),
    trap: T('«القوة المركزية» ليست قوة جديدة — هي محصلة القوى الحقيقية نحو المركز.', '“Centripetal force” is not a new force — it is the net of real forces toward the centre.', '向心力是效果力。')
  };
  L['p-energy'] = {
    lead: T('الشغل ينقل الطاقة. مبرهنة الشغل–الطاقة وحفظ الطاقة الميكانيكية يحلان كثيرًا من المسائل دون تفاصيل الحركة.', 'Work transfers energy. The work–energy theorem and conservation of mechanical energy solve many problems without motion details.', '功是能量转化的量度。动能定理与机械能守恒。'),
    ki: K(['الشغل $W=Fs\\cos\\theta$، والقدرة $P=\\frac{W}{t}=Fv$.', 'طاقة الحركة $E_k=\\frac{1}{2}mv^2$، وطاقة الوضع الثقالية $E_p=mgh$.', 'مبرهنة الشغل–الطاقة: $W_{net}=\\Delta E_k$.', 'إذا لم تبذل إلا الجاذبية (والنابض) شغلًا فإن الطاقة الميكانيكية محفوظة.', 'الطاقة المفقودة بالاحتكاك أو المقاومة = شغل تلك القوة.'],
      ['Work $W=Fs\\cos\\theta$; power $P=\\frac{W}{t}=Fv$.', 'Kinetic energy $E_k=\\frac{1}{2}mv^2$; gravitational PE $E_p=mgh$.', 'Work–energy theorem: $W_{net}=\\Delta E_k$.', 'If only gravity (and springs) do work, mechanical energy is conserved.', 'Energy lost to friction/drag = work of that force.'],
      ['功 $W=Fs\\cos\\theta$，功率 $P=Fv$。', '动能与重力势能。', '动能定理。', '机械能守恒条件。', '摩擦生热。']),
    f: [{ m: 'W=Fs\\cos\\theta' }, { m: 'E_k=\\frac{1}{2}mv^2' }, { m: 'P=Fv' }, { m: 'mgh=\\frac{1}{2}mv^2' }],
    ex: { q: T('كرة تنزلق من ارتفاع $5\\u{m}$ على منحدر أملس. ما سرعتها في الأسفل؟', 'A ball slides from $5\\u{m}$ down a smooth ramp. Its speed at the bottom?', '小球从 5 m 高处沿光滑斜面滑下，底端速度？'), s: T('حفظ الطاقة: $mgh=\\frac{1}{2}mv^2$.\n$v=\\sqrt{2gh}=10\\u{m/s}$.', 'Energy conservation: $mgh=\\frac{1}{2}mv^2$.\n$v=\\sqrt{2gh}=10\\u{m/s}$.', '$v=\\sqrt{2gh}=10\\u{m/s}$。') },
    tip: T('إذا لم يُسأل عن الزمن فطريقة الطاقة غالبًا أسرع.', 'If time isn’t asked, the energy method is usually fastest.', '不涉及时间优先用能量方法。'),
    trap: T('القوة العمودية على الحركة لا تبذل شغلًا (مثل القوة المركزية).', 'A force perpendicular to the motion does no work (e.g. centripetal force).', '与速度垂直的力不做功。')
  };
  L['p-mom'] = {
    lead: T('الزخم $p=mv$ والدفع $I=Ft$. في الأنظمة المعزولة يُحفظ الزخم الكلي في كل تصادم.', 'Momentum $p=mv$, impulse $I=Ft$. In isolated systems total momentum is conserved in every collision.', '动量 $p=mv$，冲量 $I=Ft$，系统不受外力时动量守恒。'),
    ki: K(['مبرهنة الدفع–الزخم: $Ft=\\Delta p$.', 'الدفع يُحسب لكل قوة حتى لو لم يتحرك الجسم (قوة × زمن).', 'حفظ الزخم: $m_1v_1+m_2v_2=m_1v_1\'+m_2v_2\'$.', 'التصادم المرن يحفظ طاقة الحركة أيضًا؛ وفي غير المرن التام يلتحم الجسمان.', 'الالتحام: $v=\\frac{m_1v_1+m_2v_2}{m_1+m_2}$.'],
      ['Impulse–momentum theorem: $Ft=\\Delta p$.', 'Impulse exists for every force, even if the body doesn’t move (force × time).', 'Conservation: $m_1v_1+m_2v_2=m_1v_1\'+m_2v_2\'$.', 'Elastic collisions also conserve kinetic energy; perfectly inelastic ones stick together.', 'Sticking: $v=\\frac{m_1v_1+m_2v_2}{m_1+m_2}$.'],
      ['动量定理 $Ft=\\Delta p$。', '力的冲量与物体是否运动无关。', '动量守恒定律。', '弹性碰撞动能守恒。', '完全非弹性碰撞共速。']),
    f: [{ m: 'p=mv' }, { m: 'I=Ft=\\Delta p' }, { m: 'm_1v_1+m_2v_2=(m_1+m_2)v' }],
    ex: { q: T('رصاصة $0.01\\u{kg}$ بسرعة $400\\u{m/s}$ تستقر في قطعة خشب $1.99\\u{kg}$ ساكنة. ما السرعة المشتركة؟', 'A $0.01\\u{kg}$ bullet at $400\\u{m/s}$ embeds in a $1.99\\u{kg}$ block at rest. Common speed?', '子弹射入木块后共速，求速度。'), s: T('$0.01\\times 400=(0.01+1.99)v$.\n$v=\\frac{4}{2}=2\\u{m/s}$.', '$0.01\\times 400=2v$.\n$v=2\\u{m/s}$.', '$v=2\\u{m/s}$。') },
    tip: T('حدد اتجاهًا موجبًا وعوّض بالإشارات.', 'Pick a positive direction and keep signs.', '规定正方向。'),
    trap: T('الدفع ليس صفرًا لمجرد أن الجسم ساكن!', 'Impulse isn’t zero just because the body is at rest!', '静止物体所受力的冲量不为零。')
  };
  L['p-wave'] = {
    lead: T('الحركة التوافقية البسيطة والموجات الميكانيكية: الدور، التردد، الطول الموجي، والسرعة.', 'Simple harmonic motion and mechanical waves: period, frequency, wavelength and speed.', '简谐运动与机械波：周期、频率、波长、波速。'),
    ki: K(['في الحركة التوافقية القوة المعيدة $F=-kx$، وأقصى سرعة عند موضع الاتزان.', 'السرعة تعتمد على الإزاحة فقط: نفس الإزاحة يعني نفس مقدار السرعة.', 'البندول البسيط: $T=2\\pi\\sqrt{\\frac{l}{g}}$ ولا يعتمد على الكتلة.', 'سرعة الموجة $v=\\lambda f=\\frac{\\lambda}{T}$.', 'التردد يحدده المصدر ولا يتغير عند انتقال الموجة لوسط آخر.'],
      ['In SHM the restoring force is $F=-kx$; maximum speed at equilibrium.', 'Speed depends only on displacement: same displacement → same speed.', 'Simple pendulum: $T=2\\pi\\sqrt{\\frac{l}{g}}$, independent of mass.', 'Wave speed $v=\\lambda f=\\frac{\\lambda}{T}$.', 'Frequency is set by the source and doesn’t change between media.'],
      ['回复力 $F=-kx$。', '位移相同速度大小相同。', '单摆周期公式。', '$v=\\lambda f$。', '频率由波源决定。']),
    f: [{ m: 'v=\\lambda f' }, { m: 'T=2\\pi\\sqrt{\\frac{l}{g}}' }, { m: 'T=2\\pi\\sqrt{\\frac{m}{k}}' }],
    ex: { q: T('موجة سرعتها $340\\u{m/s}$ وترددها $170\\u{Hz}$. أوجد طولها الموجي.', 'A wave at $340\\u{m/s}$ with $170\\u{Hz}$. Find the wavelength.', '波速 340 m/s，频率 170 Hz，求波长。'), s: T('$\\lambda=\\frac{v}{f}=\\frac{340}{170}=2\\u{m}$.', '$\\lambda=\\frac{v}{f}=2\\u{m}$.', '$\\lambda=2\\u{m}$。') },
    tip: T('في منحنى الموجة: المسافة بين قمتين متتاليتين = طول موجي.', 'On a wave graph, crest‑to‑crest = one wavelength.', '相邻波峰间距为一个波长。'),
    trap: T('لا تخلط بين منحنى الاهتزاز (المحور زمن) ومنحنى الموجة (المحور موضع).', 'Don’t confuse an oscillation graph (time axis) with a wave graph (position axis).', '区分振动图像与波动图像。')
  };
  L['p-estat'] = {
    lead: T('الشحنات تتجاذب أو تتنافر حسب قانون كولوم. المجال والجهد يصفان تأثير الشحنة في الفراغ حولها.', 'Charges attract or repel by Coulomb’s law. Field and potential describe a charge’s influence on surrounding space.', '库仑定律；电场强度与电势描述电场。'),
    ki: K(['قانون كولوم: $F=k\\frac{q_1q_2}{r^2}$.', 'شدة المجال لشحنة نقطية $E=\\frac{kQ}{r^2}$؛ وكثافة خطوط المجال تدل على شدته.', 'عند تلامس كرتين متماثلتين تُقسم الشحنة الكلية (بإشاراتها) بالتساوي.', 'الشغل الكهربائي $W_{AB}=qU_{AB}$، وطاقة الوضع تقل عندما يبذل المجال شغلًا موجبًا.', 'في المجال المنتظم $U=Ed$ حيث $d$ البعد في اتجاه المجال.'],
      ['Coulomb’s law: $F=k\\frac{q_1q_2}{r^2}$.', 'Point‑charge field $E=\\frac{kQ}{r^2}$; denser field lines mean a stronger field.', 'When identical spheres touch, the total charge (with signs) is shared equally.', 'Electric work $W_{AB}=qU_{AB}$; potential energy falls when the field does positive work.', 'Uniform field: $U=Ed$, $d$ measured along the field.'],
      ['库仑定律。', '点电荷场强 $E=\\frac{kQ}{r^2}$。', '相同金属球接触平分总电荷。', '电场力做功 $W=qU$。', '匀强电场 $U=Ed$。']),
    f: [{ m: 'F=k\\frac{q_1q_2}{r^2}' }, { m: 'E=\\frac{F}{q}' }, { m: 'U=Ed' }, { m: 'C=\\frac{Q}{U}' }],
    ex: { q: T('شحنتان $+2Q$ و $-Q$ على بعد $r$. إذا تلامستا ثم أُعيدتا لنفس البعد، فما نسبة القوة الجديدة إلى القديمة؟', 'Charges $+2Q$ and $-Q$ at distance $r$ touch and return to $r$. New/old force ratio?', '$+2Q$ 与 $-Q$ 接触后放回原处，力之比？'), s: T('قبل: $F=\\frac{2kQ^2}{r^2}$.\nبعد التلامس: كل منهما $\\frac{Q}{2}$ فتصبح $F\'=\\frac{kQ^2}{4r^2}$.\nالنسبة $\\frac{1}{8}$.', 'Before: $F=\\frac{2kQ^2}{r^2}$.\nAfter: each $\\frac{Q}{2}$, $F\'=\\frac{kQ^2}{4r^2}$.\nRatio $\\frac{1}{8}$.', '比值 $\\frac{1}{8}$。') },
    tip: T('ارسم خطوط المجال: تخرج من الموجب وتدخل في السالب.', 'Field lines leave positive charges and enter negative ones.', '电场线从正电荷出发。'),
    trap: T('عند التلامس اجمع الشحنات بإشاراتها قبل القسمة.', 'Add charges with their signs before sharing.', '接触时先中和再平分。')
  };
  L['p-circuit'] = {
    lead: T('التيار والجهد والمقاومة: قانون أوم، التوصيل على التوالي والتوازي، والقدرة الكهربائية.', 'Current, voltage, resistance: Ohm’s law, series and parallel, and electric power.', '欧姆定律、串并联电路、电功率。'),
    ki: K(['قانون أوم: $I=\\frac{U}{R}$، والتيار $I=\\frac{q}{t}$.', 'التوالي: $R=R_1+R_2$ والتيار نفسه. التوازي: $\\frac{1}{R}=\\frac{1}{R_1}+\\frac{1}{R_2}$ والجهد نفسه.', 'المقاومة $R=\\rho\\frac{L}{S}$.', 'القدرة $P=UI=I^2R=\\frac{U^2}{R}$.', 'قانون أوم للدائرة الكاملة: $I=\\frac{E}{R+r}$.'],
      ['Ohm’s law $I=\\frac{U}{R}$; current $I=\\frac{q}{t}$.', 'Series: $R=R_1+R_2$, same current. Parallel: $\\frac{1}{R}=\\frac{1}{R_1}+\\frac{1}{R_2}$, same voltage.', 'Resistance $R=\\rho\\frac{L}{S}$.', 'Power $P=UI=I^2R=\\frac{U^2}{R}$.', 'Closed circuit: $I=\\frac{E}{R+r}$.'],
      ['欧姆定律。', '串联、并联规律。', '电阻定律 $R=\\rho\\frac{L}{S}$。', '电功率。', '闭合电路欧姆定律。']),
    f: [{ m: 'I=\\frac{U}{R}' }, { m: 'P=UI' }, { m: 'I=\\frac{E}{R+r}' }, { m: 'R=\\rho\\frac{L}{S}' }],
    ex: { q: T('مقاومتان $6\\u{Ω}$ و $3\\u{Ω}$ على التوازي مع مصدر $6\\u{V}$. أوجد التيار الكلي.', '$6\\u{Ω}$ and $3\\u{Ω}$ in parallel across $6\\u{V}$. Total current?', '6 Ω 与 3 Ω 并联接 6 V，求总电流。'), s: T('$R=\\frac{6\\times 3}{6+3}=2\\u{Ω}$.\n$I=\\frac{6}{2}=3\\u{A}$.', '$R=\\frac{6\\times 3}{9}=2\\u{Ω}$.\n$I=3\\u{A}$.', '$R=2\\u{Ω}$，$I=3\\u{A}$。') },
    tip: T('في التوازي المقاومة المكافئة أصغر من أصغر مقاومة.', 'In parallel, the equivalent is smaller than the smallest resistor.', '并联总电阻小于任一支路电阻。'),
    trap: T('$n$ مقاومات متساوية على التوازي: $\\frac{R}{n}$ وليس $nR$.', '$n$ equal resistors in parallel give $\\frac{R}{n}$, not $nR$.', '$n$ 个相同电阻并联为 $\\frac{R}{n}$。')
  };
  L['p-mag'] = {
    lead: T('المجال المغناطيسي يؤثر بقوة على التيارات (قوة أمبير) وعلى الشحنات المتحركة (قوة لورنتز).', 'Magnetic fields exert forces on currents (Ampère force) and moving charges (Lorentz force).', '磁场对电流有安培力，对运动电荷有洛伦兹力。'),
    ki: K(['قوة أمبير $F=BIL\\sin\\theta$: أقصاها عندما يكون السلك عموديًا على المجال، وصفر عند التوازي.', 'قوة لورنتز $F=qvB$ عمودية على السرعة فلا تبذل شغلًا.', 'الشحنة في مجال منتظم تتحرك دائريًا: $r=\\frac{mv}{qB}$ و $T=\\frac{2\\pi m}{qB}$.', 'اتجاه القوة بقاعدة اليد اليسرى (أو اليمنى للشحنة السالبة بالعكس).', 'التدفق المغناطيسي $\\Phi=BS$ لمساحة عمودية.'],
      ['Ampère force $F=BIL\\sin\\theta$: maximum when the wire ⟂ field, zero when parallel.', 'Lorentz force $F=qvB$ is perpendicular to velocity, so it does no work.', 'A charge in a uniform field moves in a circle: $r=\\frac{mv}{qB}$, $T=\\frac{2\\pi m}{qB}$.', 'Direction by the left‑hand rule.', 'Magnetic flux $\\Phi=BS$ for a perpendicular area.'],
      ['安培力 $F=BIL\\sin\\theta$。', '洛伦兹力不做功。', '圆周运动半径与周期。', '左手定则。', '磁通量 $\\Phi=BS$。']),
    f: [{ m: 'F=BIL' }, { m: 'F=qvB' }, { m: 'r=\\frac{mv}{qB}' }],
    ex: { q: T('سلك طوله $0.2\\u{m}$ يحمل $5\\u{A}$ عموديًا على مجال $0.3\\u{T}$. أوجد القوة.', 'A $0.2\\u{m}$ wire with $5\\u{A}$ perpendicular to $0.3\\u{T}$. Force?', '0.2 m 导线通 5 A，垂直于 0.3 T 磁场，求安培力。'), s: T('$F=BIL=0.3\\times 5\\times 0.2=0.3\\u{N}$.', '$F=BIL=0.3\\u{N}$.', '$F=0.3\\u{N}$。') },
    tip: T('أي قيمة بين $0$ و $BIL$ ممكنة حسب الزاوية.', 'Any value between $0$ and $BIL$ is possible depending on the angle.', '安培力在 0 到 $BIL$ 之间。'),
    trap: T('سرعة الشحنة في المجال المغناطيسي لا يتغير مقدارها، يتغير اتجاهها فقط.', 'A magnetic field changes only the direction of a charge’s velocity, not its speed.', '洛伦兹力只改变速度方向。')
  };
  L['p-induct'] = {
    lead: T('تغير التدفق المغناطيسي يولّد قوة دافعة مستحثة (فاراداي)، واتجاه التيار يعاكس سبب حدوثه (لنز).', 'A changing magnetic flux induces an emf (Faraday); the induced current opposes its cause (Lenz).', '磁通量变化产生感应电动势（法拉第），感应电流阻碍变化（楞次）。'),
    ki: K(['قانون فاراداي: $E=n\\frac{\\Delta\\Phi}{\\Delta t}$.', 'لموصل يتحرك عموديًا على المجال: $E=BLv$.', 'لا يتولد تيار إذا كان التدفق ثابتًا (مثل إبقاء المفتاح مغلقًا).', 'قاعدة لنز: «يعاكس الاقتراب ويقاوم الابتعاد».', 'المحول المثالي: $\\frac{U_1}{U_2}=\\frac{n_1}{n_2}$ و $P_1=P_2$.'],
      ['Faraday’s law: $E=n\\frac{\\Delta\\Phi}{\\Delta t}$.', 'Conductor moving across a field: $E=BLv$.', 'No current if the flux is steady (e.g. switch kept closed).', 'Lenz: it opposes approach and resists separation.', 'Ideal transformer: $\\frac{U_1}{U_2}=\\frac{n_1}{n_2}$, $P_1=P_2$.'],
      ['法拉第电磁感应定律。', '切割磁感线 $E=BLv$。', '磁通量不变无感应电流。', '楞次定律“来拒去留”。', '理想变压器。']),
    f: [{ m: 'E=n\\frac{\\Delta\\Phi}{\\Delta t}' }, { m: 'E=BLv' }, { m: '\\frac{U_1}{U_2}=\\frac{n_1}{n_2}' }],
    ex: { q: T('ملف $100$ لفة يتغير التدفق خلاله من $0.02$ إلى $0.06\\u{Wb}$ في $0.2\\u{s}$. أوجد القوة الدافعة.', 'A 100‑turn coil: flux from $0.02$ to $0.06\\u{Wb}$ in $0.2\\u{s}$. emf?', '100 匝线圈磁通量 0.2 s 内由 0.02 Wb 变为 0.06 Wb，求电动势。'), s: T('$E=100\\times\\frac{0.04}{0.2}=20\\u{V}$.', '$E=100\\times\\frac{0.04}{0.2}=20\\u{V}$.', '$E=20\\u{V}$。') },
    tip: T('القضيب المنزلق بانتظام: قوة السحب = القوة المغناطيسية $\\frac{B^2L^2v}{R}$.', 'Uniformly sliding rod: pull = magnetic force $\\frac{B^2L^2v}{R}$.', '匀速运动时拉力等于安培力。'),
    trap: T('المهم معدل تغير التدفق، وليس قيمة التدفق نفسها.', 'What matters is the rate of change of flux, not the flux itself.', '关键是磁通量的变化率。')
  };
  L['p-kinetic'] = {
    lead: T('المادة مكونة من جزيئات في حركة عشوائية دائمة، وبينها قوى تجاذب وتنافر.', 'Matter consists of molecules in constant random motion, with attractive and repulsive forces between them.', '物质由大量分子组成，分子做无规则运动，分子间存在引力和斥力。'),
    ki: K(['الحركة البراونية حركة جسيمات عالقة، وهي دليل غير مباشر على حركة الجزيئات.', 'الانتشار أسرع عند درجات الحرارة الأعلى.', 'درجة الحرارة مقياس لمتوسط طاقة الحركة للجزيئات.', 'عدد أفوجادرو $N_A\\approx 6.02\\times 10^{23}\\u{mol^-1}$.', 'الطاقة الداخلية = طاقة الحركة الجزيئية + طاقة الوضع الجزيئية؛ للغاز المثالي تعتمد على $T$ فقط.'],
      ['Brownian motion is the motion of suspended particles — indirect evidence of molecular motion.', 'Diffusion is faster at higher temperature.', 'Temperature measures the average molecular kinetic energy.', 'Avogadro’s number $N_A\\approx 6.02\\times 10^{23}\\u{mol^-1}$.', 'Internal energy = molecular KE + molecular PE; for an ideal gas it depends only on $T$.'],
      ['布朗运动是悬浮颗粒的运动，间接反映分子运动。', '温度越高扩散越快。', '温度是分子平均动能的标志。', '阿伏加德罗常数。', '理想气体内能只与温度有关。']),
    f: [{ m: 'N=nN_A' }, { m: 'n=\\frac{m}{M}' }],
    ex: { q: T('كم جزيئًا في $18\\u{g}$ من الماء؟', 'How many molecules are in $18\\u{g}$ of water?', '18 g 水含多少个分子？'), s: T('$n=\\frac{18}{18}=1\\u{mol}$.\n$N=6.02\\times 10^{23}$.', '$n=1\\u{mol}$.\n$N=6.02\\times 10^{23}$.', '$N=6.02\\times 10^{23}$。') },
    tip: T('الحركة البراونية ليست حركة الجزيئات نفسها بل الجسيمات العالقة.', 'Brownian motion is not the motion of molecules themselves but of suspended particles.', '布朗运动不是分子运动本身。'),
    trap: T('درجة الحرارة الأعلى لا تعني أن كل جزيء أسرع، بل المتوسط.', 'Higher temperature means a higher average, not that every molecule is faster.', '温度是平均意义。')
  };
  L['p-gas'] = {
    lead: T('معادلة الغاز المثالي $pV=nRT$ تربط الضغط والحجم ودرجة الحرارة المطلقة.', 'The ideal‑gas equation $pV=nRT$ links pressure, volume and absolute temperature.', '理想气体状态方程 $pV=nRT$。'),
    ki: K(['درجة الحرارة المطلقة $T=t+273$ (كلفن).', 'بويل (ثبوت $T$): $p_1V_1=p_2V_2$.', 'شارل (ثبوت $p$): $\\frac{V_1}{T_1}=\\frac{V_2}{T_2}$. وجاي‑لوساك (ثبوت $V$): $\\frac{p_1}{T_1}=\\frac{p_2}{T_2}$.', 'المعادلة العامة: $\\frac{p_1V_1}{T_1}=\\frac{p_2V_2}{T_2}$.', 'في منحنى $p$–$T$: خط يمر بالأصل يعني حجمًا ثابتًا.'],
      ['Absolute temperature $T=t+273$ (K).', 'Boyle (constant $T$): $p_1V_1=p_2V_2$.', 'Charles (constant $p$): $\\frac{V_1}{T_1}=\\frac{V_2}{T_2}$; Gay‑Lussac (constant $V$): $\\frac{p_1}{T_1}=\\frac{p_2}{T_2}$.', 'Combined: $\\frac{p_1V_1}{T_1}=\\frac{p_2V_2}{T_2}$.', 'On a $p$–$T$ graph, a line through the origin means constant volume.'],
      ['热力学温度 $T=t+273$。', '玻意耳定律。', '盖-吕萨克定律与查理定律。', '理想气体状态方程。', 'p-T 图过原点直线为等容线。']),
    f: [{ m: 'pV=nRT' }, { m: '\\frac{p_1V_1}{T_1}=\\frac{p_2V_2}{T_2}' }, { m: 'T=t+273' }],
    ex: { q: T('غاز حجمه $2\\u{L}$ تحت ضغط $1\\u{atm}$. ضُغط عند حرارة ثابتة إلى $0.5\\u{L}$. ما الضغط الجديد؟', 'A gas of $2\\u{L}$ at $1\\u{atm}$ is compressed isothermally to $0.5\\u{L}$. New pressure?', '等温压缩 2 L、1 atm 气体至 0.5 L，求压强。'), s: T('$p_2=\\frac{p_1V_1}{V_2}=\\frac{1\\times 2}{0.5}=4\\u{atm}$.', '$p_2=\\frac{1\\times 2}{0.5}=4\\u{atm}$.', '$p_2=4\\u{atm}$。') },
    tip: T('حوّل دائمًا إلى كلفن قبل التعويض.', 'Always convert to kelvin before substituting.', '温度必须用开尔文。'),
    trap: T('مضاعفة درجة الحرارة بالسيلزيوس لا تعني مضاعفة $T$.', 'Doubling the Celsius temperature does not double $T$.', '摄氏温度加倍不是热力学温度加倍。')
  };
  L['p-first'] = {
    lead: T('القانون الأول: التغير في الطاقة الداخلية = الحرارة الممتصة + الشغل المبذول على الغاز.', 'First law: change in internal energy = heat absorbed + work done on the gas.', '热力学第一定律 $\\Delta U=Q+W$。'),
    ki: K(['$\\Delta U=Q+W$: $Q>0$ يمتص حرارة، $W>0$ يُبذل شغل على الغاز (انضغاط).', 'تمدد الغاز يعني أنه يبذل شغلًا فيكون $W<0$.', 'عملية متساوية الحرارة لغاز مثالي: $\\Delta U=0$ إذن $Q=-W$.', 'عملية كظومة: $Q=0$ إذن $\\Delta U=W$.', 'القانون الثاني: الحرارة لا تنتقل تلقائيًا من البارد إلى الساخن.'],
      ['$\\Delta U=Q+W$: $Q>0$ heat absorbed; $W>0$ work done on the gas (compression).', 'When a gas expands it does work, so $W<0$.', 'Isothermal ideal gas: $\\Delta U=0$, so $Q=-W$.', 'Adiabatic: $Q=0$, so $\\Delta U=W$.', 'Second law: heat doesn’t flow spontaneously from cold to hot.'],
      ['符号规定。', '气体膨胀对外做功 $W<0$。', '等温 $\\Delta U=0$。', '绝热 $Q=0$。', '热力学第二定律。']),
    f: [{ m: '\\Delta U=Q+W' }],
    ex: { q: T('غاز يمتص $300\\u{J}$ ويبذل شغلًا $100\\u{J}$. ما التغير في طاقته الداخلية؟', 'A gas absorbs $300\\u{J}$ and does $100\\u{J}$ of work. $\\Delta U$?', '气体吸热 300 J，对外做功 100 J，内能变化？'), s: T('$Q=+300$ و $W=-100$.\n$\\Delta U=200\\u{J}$ (تزداد).', '$Q=+300$, $W=-100$.\n$\\Delta U=200\\u{J}$ (increases).', '$\\Delta U=200\\u{J}$。') },
    tip: T('اكتب الإشارات بعناية قبل التعويض.', 'Fix the signs carefully before substituting.', '先确定符号。'),
    trap: T('في التمدد الحر في الفراغ لا يبذل الغاز شغلًا.', 'In free expansion into vacuum, the gas does no work.', '向真空自由膨胀不做功。')
  };
  L['p-geo'] = {
    lead: T('الانعكاس والانكسار والانعكاس الكلي والعدسات. كل الزوايا تقاس من العمود المقام.', 'Reflection, refraction, total internal reflection and lenses. All angles are measured from the normal.', '反射、折射、全反射与透镜，角度均从法线量起。'),
    ki: K(['قانون الانعكاس: زاوية السقوط = زاوية الانعكاس.', 'قانون سنل: $n=\\frac{\\sin i}{\\sin r}$ عند الانتقال من الهواء.', 'سرعة الضوء في الوسط $v=\\frac{c}{n}$.', 'الانعكاس الكلي: من الوسط الأكثف إلى الأقل وعندما $i\\ge C$ حيث $\\sin C=\\frac{1}{n}$.', 'العدسة: $\\frac{1}{u}+\\frac{1}{v}=\\frac{1}{f}$.'],
      ['Law of reflection: angle of incidence = angle of reflection.', 'Snell’s law: $n=\\frac{\\sin i}{\\sin r}$ from air.', 'Speed in a medium $v=\\frac{c}{n}$.', 'TIR: from denser to less dense medium when $i\\ge C$, $\\sin C=\\frac{1}{n}$.', 'Thin lens: $\\frac{1}{u}+\\frac{1}{v}=\\frac{1}{f}$.'],
      ['反射定律。', '折射率 $n=\\frac{\\sin i}{\\sin r}$。', '$v=\\frac{c}{n}$。', '全反射条件与临界角。', '透镜成像公式。']),
    f: [{ m: 'n=\\frac{\\sin i}{\\sin r}' }, { m: '\\sin C=\\frac{1}{n}' }, { m: 'v=\\frac{c}{n}' }],
    ex: { q: T('ضوء يسقط من الهواء على زجاج $n=\\sqrt{3}$ بزاوية $60°$. أوجد زاوية الانكسار.', 'Light enters glass ($n=\\sqrt{3}$) at $60°$. Find the refraction angle.', '光以 $60°$ 射入 $n=\\sqrt{3}$ 的玻璃，求折射角。'), s: T('$\\sin r=\\frac{\\sin 60°}{\\sqrt{3}}=\\frac{1}{2}$.\n$r=30°$.', '$\\sin r=\\frac{\\sin 60°}{\\sqrt{3}}=\\frac{1}{2}$.\n$r=30°$.', '$r=30°$。') },
    tip: T('إذا أعطيت الزاوية مع السطح فاطرحها من $90°$.', 'If the angle is given with the surface, subtract it from $90°$.', '与界面夹角要换成与法线夹角。'),
    trap: T('لا يحدث انعكاس كلي عند الانتقال من الهواء إلى الماء.', 'TIR never happens going from air into water.', '光从空气射入水不会全反射。')
  };
  L['p-phys'] = {
    lead: T('الضوء موجة: التداخل والحيود والاستقطاب.', 'Light is a wave: interference, diffraction and polarisation.', '光的波动性：干涉、衍射、偏振。'),
    ki: K(['تجربة يونغ: المسافة بين هدبتين متتاليتين $\\Delta x=\\frac{L}{d}\\lambda$.', 'الضوء الأحمر طوله الموجي أكبر من البنفسجي، فهدابه أعرض.', 'الحيود واضح عندما يكون عرض الفتحة قريبًا من الطول الموجي.', 'الاستقطاب يثبت أن الضوء موجة مستعرضة.', 'ألوان فقاعات الصابون وطبقات الزيت سببها تداخل الأغشية الرقيقة.'],
      ['Young’s double slit: fringe spacing $\\Delta x=\\frac{L}{d}\\lambda$.', 'Red light has a longer wavelength than violet, so wider fringes.', 'Diffraction is obvious when the slit width is close to the wavelength.', 'Polarisation proves light is a transverse wave.', 'Colours of soap bubbles and oil films come from thin‑film interference.'],
      ['双缝干涉条纹间距 $\\Delta x=\\frac{L}{d}\\lambda$。', '红光波长长，条纹宽。', '明显衍射条件。', '偏振说明光是横波。', '薄膜干涉。']),
    f: [{ m: '\\Delta x=\\frac{L}{d}\\lambda' }, { m: 'c=\\lambda f' }],
    ex: { q: T('في تجربة يونغ ضاعفنا المسافة بين الشقين. ماذا يحدث لعرض الهدب؟', 'In Young’s experiment the slit separation is doubled. Fringe spacing?', '双缝间距加倍，条纹间距如何变化？'), s: T('$\\Delta x\\propto\\frac{1}{d}$.\nيصبح نصف ما كان.', '$\\Delta x\\propto\\frac{1}{d}$.\nIt halves.', '减半。') },
    tip: T('تذكّر: التداخل يحتاج مصدرين مترابطين (نفس التردد وفرق طور ثابت).', 'Interference needs coherent sources (same frequency, constant phase difference).', '干涉需要相干光源。'),
    trap: T('الحيود لا يعني أن الضوء جسيمات — إنه سلوك موجي.', 'Diffraction is wave behaviour, not particle behaviour.', '衍射体现波动性。')
  };
  L['p-photo'] = {
    lead: T('الضوء يتكون من فوتونات طاقتها $E=h\\nu$. يتحرر الإلكترون فقط إذا تجاوز تردد الضوء تردد العتبة.', 'Light consists of photons with $E=h\\nu$. Electrons are emitted only above the threshold frequency.', '光子能量 $E=h\\nu$，频率高于截止频率才发生光电效应。'),
    ki: K(['معادلة أينشتاين: $E_{k,max}=h\\nu-W_0$.', 'تردد العتبة $\\nu_0=\\frac{W_0}{h}$؛ تحته لا انبعاث مهما زادت الشدة.', 'زيادة الشدة تزيد عدد الإلكترونات (التيار) لا طاقتها.', 'جهد الإيقاف: $eU_c=E_{k,max}$.', 'الظاهرة الكهروضوئية دليل على الطبيعة الجسيمية للضوء.'],
      ['Einstein’s equation: $E_{k,max}=h\\nu-W_0$.', 'Threshold $\\nu_0=\\frac{W_0}{h}$; below it, no emission at any intensity.', 'Higher intensity → more electrons (current), not more energy each.', 'Stopping voltage: $eU_c=E_{k,max}$.', 'The photoelectric effect shows the particle nature of light.'],
      ['爱因斯坦光电效应方程。', '截止频率。', '光强决定光电子数目。', '遏止电压 $eU_c=E_k$。', '光的粒子性。']),
    f: [{ m: 'E=h\\nu' }, { m: 'E_k=h\\nu-W_0' }, { m: 'eU_c=E_k' }],
    ex: { q: T('فوتون طاقته $5\\u{eV}$ يسقط على فلز دالة شغله $2\\u{eV}$. ما أقصى طاقة حركة للإلكترون؟', 'A $5\\u{eV}$ photon hits a metal with $W_0=2\\u{eV}$. Maximum KE?', '5 eV 光子照射逸出功 2 eV 的金属，最大初动能？'), s: T('$E_k=5-2=3\\u{eV}$.', '$E_k=5-2=3\\u{eV}$.', '$E_k=3\\u{eV}$。') },
    tip: T('$1\\u{eV}=1.6\\times 10^{-19}\\u{J}$.', '$1\\u{eV}=1.6\\times 10^{-19}\\u{J}$.', '$1\\u{eV}=1.6\\times 10^{-19}\\u{J}$。'),
    trap: T('الشدة الأكبر لضوء تحت العتبة لا تنتج أي إلكترونات.', 'More intense light below threshold still produces no electrons.', '低于截止频率，光再强也不发生光电效应。')
  };
  L['p-atom'] = {
    lead: T('نموذج بور للذرة، الأطياف، والنشاط الإشعاعي وعمر النصف، والانشطار والاندماج.', 'Bohr model, spectra, radioactivity and half‑life, fission and fusion.', '玻尔模型、原子光谱、放射性衰变与半衰期、核裂变与聚变。'),
    ki: K(['انتقال الإلكترون بين مستويين: $h\\nu=E_m-E_n$.', 'عدد الخطوط الطيفية من المستوى $n$: $C_n^2=\\frac{n(n-1)}{2}$.', 'اضمحلال ألفا: $A-4$ و $Z-2$؛ بيتا: $A$ ثابت و $Z+1$.', 'عمر النصف: $N=N_0(\\frac{1}{2})^{t/T}$ ولا يتأثر بالحرارة أو الضغط.', 'الطاقة النووية: $\\Delta E=\\Delta mc^2$.'],
      ['Electron transition: $h\\nu=E_m-E_n$.', 'Spectral lines from level $n$: $C_n^2=\\frac{n(n-1)}{2}$.', 'Alpha decay: $A-4$, $Z-2$; beta: $A$ same, $Z+1$.', 'Half‑life: $N=N_0(\\frac{1}{2})^{t/T}$, unaffected by temperature or pressure.', 'Nuclear energy: $\\Delta E=\\Delta mc^2$.'],
      ['能级跃迁 $h\\nu=E_m-E_n$。', '谱线条数 $C_n^2$。', 'α、β 衰变规律。', '半衰期公式。', '质能方程。']),
    f: [{ m: 'h\\nu=E_m-E_n' }, { m: 'N=N_0(\\frac{1}{2})^{\\frac{t}{T}}' }, { m: '\\Delta E=\\Delta mc^2' }],
    ex: { q: T('عنصر عمر النصف له $5$ أيام. ما الكسر المتبقي بعد $15$ يومًا؟', 'Half‑life $5$ days. Fraction left after $15$ days?', '半衰期 5 天，15 天后剩余几分之几？'), s: T('$\\frac{15}{5}=3$ أعمار نصف.\n$(\\frac{1}{2})^3=\\frac{1}{8}$.', '$3$ half‑lives.\n$(\\frac{1}{2})^3=\\frac{1}{8}$.', '剩余 $\\frac{1}{8}$。') },
    tip: T('في معادلات الاضمحلال حافظ على مجموعي $A$ و $Z$.', 'In decay equations conserve both $A$ and $Z$.', '核反应质量数、电荷数守恒。'),
    trap: T('عمر النصف إحصائي — لا معنى له لعدد قليل من الأنوية.', 'Half‑life is statistical — meaningless for a few nuclei.', '半衰期是统计规律。')
  };
})();
