/* Guide data, part 2: 92 more Chinese universities (the first 8 are in catalog_seed.js, 100 in total),
   more Chinese scholarships, cities and language entries.
   University rows only state facts that follow from the name or are well known (city, type from the name, Project 985).
   Fees are NOT listed unless a source was found (see `extra`); the page tells the student to confirm on the university site.
   Websites were written from knowledge and have not been machine-checked. */
(function () {
  'use strict';
  const S = window.MEEP_CATALOG_SEED = window.MEEP_CATALOG_SEED || [];
  const T = (ar, en, zh) => ({ ar, en, zh });
  const pos = k => S.filter(x => x.kind === k).length;
  const push = (kind, slug, title, summary, o) => S.push(Object.assign({ kind, slug, title, summary, body: null, country: 'CN', city: null, level: null, url: null, tags: [], meta: {}, position: pos(kind) }, o || {}));
  const CAUTION = T('الرقم تقريبي ويختلف حسب البرنامج والسنة، وبعض المصادر قديمة أو غير رسمية. تأكد من موقع الجامعة قبل التقديم.', 'Figures are approximate and vary by programme and year; some sources are dated or unofficial. Confirm on the university site before applying.', '数据为大致范围，因专业和年份而异，部分来源较旧或非官方。申请前请以学校官网为准。');

  /* type, derived only from keywords in the university's name */
  const TY = {
    eng: { ar: 'جامعة هندسية وتقنية', en: 'A science and engineering university', zh: '理工类高校', tag: 'هندسة وتقنية' },
    med: { ar: 'جامعة طبية', en: 'A medical university', zh: '医科类高校', tag: 'طب وصحة' },
    norm: { ar: 'جامعة لإعداد المعلمين', en: 'A normal (teacher-education) university', zh: '师范类高校', tag: 'تربية' },
    agr: { ar: 'جامعة زراعة وغابات', en: 'An agriculture and forestry university', zh: '农林类高校', tag: 'زراعة' },
    fin: { ar: 'جامعة اقتصاد ومالية وقانون', en: 'A finance, economics and law university', zh: '财经政法类高校', tag: 'اقتصاد وقانون' },
    lang: { ar: 'جامعة لغات ودراسات دولية', en: 'A languages and international studies university', zh: '外语类高校', tag: 'لغات' },
    minzu: { ar: 'جامعة للقوميات', en: 'A university for nationalities', zh: '民族类高校', tag: 'قوميات' },
    ocean: { ar: 'جامعة متخصصة في علوم المحيطات', en: 'An ocean-focused university', zh: '海洋特色高校', tag: 'علوم البحار' }
  };

  /* slug, English, Chinese, Arabic, city, city (ar), city (zh), domain, type, Project 985 */
  const U = [
    /* ---- Project 985 (30 more; PKU, Tsinghua, Fudan, SJTU, NJU, ZJU, USTC and WHU are in catalog_seed.js) ---- */
    ['ruc', 'Renmin University of China', '中国人民大学', 'جامعة الشعب الصينية', 'Beijing', 'بكين', '北京', 'ruc.edu.cn', '', 1],
    ['buaa', 'Beihang University', '北京航空航天大学', 'جامعة بيهانغ للطيران والفضاء', 'Beijing', 'بكين', '北京', 'buaa.edu.cn', 'eng', 1],
    ['bit', 'Beijing Institute of Technology', '北京理工大学', 'معهد بكين للتكنولوجيا', 'Beijing', 'بكين', '北京', 'bit.edu.cn', 'eng', 1],
    ['bnu', 'Beijing Normal University', '北京师范大学', 'جامعة بكين للمعلمين', 'Beijing', 'بكين', '北京', 'bnu.edu.cn', 'norm', 1],
    ['cau', 'China Agricultural University', '中国农业大学', 'جامعة الصين الزراعية', 'Beijing', 'بكين', '北京', 'cau.edu.cn', 'agr', 1],
    ['muc', 'Minzu University of China', '中央民族大学', 'جامعة الصين المركزية للقوميات', 'Beijing', 'بكين', '北京', 'muc.edu.cn', 'minzu', 1],
    ['nankai', 'Nankai University', '南开大学', 'جامعة نانكاي', 'Tianjin', 'تيانجين', '天津', 'nankai.edu.cn', '', 1],
    ['tju', 'Tianjin University', '天津大学', 'جامعة تيانجين', 'Tianjin', 'تيانجين', '天津', 'tju.edu.cn', '', 1],
    ['dlut', 'Dalian University of Technology', '大连理工大学', 'جامعة داليان للتكنولوجيا', 'Dalian', 'داليان', '大连', 'dlut.edu.cn', 'eng', 1],
    ['neu', 'Northeastern University (China)', '东北大学', 'جامعة الشمال الشرقي (شنيانغ)', 'Shenyang', 'شنيانغ', '沈阳', 'neu.edu.cn', '', 1],
    ['jlu', 'Jilin University', '吉林大学', 'جامعة جيلين', 'Changchun', 'تشانغتشون', '长春', 'jlu.edu.cn', '', 1],
    ['hit', 'Harbin Institute of Technology', '哈尔滨工业大学', 'معهد هاربين للتكنولوجيا', 'Harbin', 'هاربين', '哈尔滨', 'hit.edu.cn', 'eng', 1],
    ['tongji', 'Tongji University', '同济大学', 'جامعة تونغجي', 'Shanghai', 'شنغهاي', '上海', 'tongji.edu.cn', '', 1],
    ['ecnu', 'East China Normal University', '华东师范大学', 'جامعة شرق الصين للمعلمين', 'Shanghai', 'شنغهاي', '上海', 'ecnu.edu.cn', 'norm', 1],
    ['seu', 'Southeast University', '东南大学', 'جامعة الجنوب الشرقي', 'Nanjing', 'نانجينغ', '南京', 'seu.edu.cn', '', 1],
    ['xmu', 'Xiamen University', '厦门大学', 'جامعة شيامن', 'Xiamen', 'شيامن', '厦门', 'xmu.edu.cn', '', 1],
    ['sdu', 'Shandong University', '山东大学', 'جامعة شاندونغ', 'Jinan', 'جينان', '济南', 'sdu.edu.cn', '', 1],
    ['ouc', 'Ocean University of China', '中国海洋大学', 'جامعة الصين للمحيطات', 'Qingdao', 'تشينغداو', '青岛', 'ouc.edu.cn', 'ocean', 1],
    ['hust', 'Huazhong University of Science and Technology', '华中科技大学', 'جامعة هواتشونغ للعلوم والتكنولوجيا', 'Wuhan', 'ووهان', '武汉', 'hust.edu.cn', 'eng', 1],
    ['csu', 'Central South University', '中南大学', 'جامعة وسط الجنوب', 'Changsha', 'تشانغشا', '长沙', 'csu.edu.cn', '', 1],
    ['hnu', 'Hunan University', '湖南大学', 'جامعة هونان', 'Changsha', 'تشانغشا', '长沙', 'hnu.edu.cn', '', 1],
    ['sysu', 'Sun Yat-sen University', '中山大学', 'جامعة صن يات صن', 'Guangzhou', 'قوانغتشو', '广州', 'sysu.edu.cn', '', 1],
    ['scut', 'South China University of Technology', '华南理工大学', 'جامعة جنوب الصين للتكنولوجيا', 'Guangzhou', 'قوانغتشو', '广州', 'scut.edu.cn', 'eng', 1],
    ['scu', 'Sichuan University', '四川大学', 'جامعة سيتشوان', 'Chengdu', 'تشنغدو', '成都', 'scu.edu.cn', '', 1],
    ['uestc', 'University of Electronic Science and Technology of China', '电子科技大学', 'جامعة العلوم والتكنولوجيا الإلكترونية الصينية', 'Chengdu', 'تشنغدو', '成都', 'uestc.edu.cn', 'eng', 1],
    ['cqu', 'Chongqing University', '重庆大学', 'جامعة تشونغتشينغ', 'Chongqing', 'تشونغتشينغ', '重庆', 'cqu.edu.cn', '', 1],
    ['xjtu', "Xi'an Jiaotong University", '西安交通大学', 'جامعة شيآن جياوتونغ', "Xi'an", 'شيآن', '西安', 'xjtu.edu.cn', '', 1],
    ['nwpu', 'Northwestern Polytechnical University', '西北工业大学', 'جامعة الشمال الغربي البوليتكنيكية', "Xi'an", 'شيآن', '西安', 'nwpu.edu.cn', 'eng', 1],
    ['nwafu', 'Northwest A&F University', '西北农林科技大学', 'جامعة الشمال الغربي للزراعة والغابات', 'Yangling', 'يانغلينغ', '杨凌', 'nwafu.edu.cn', 'agr', 1],
    ['lzu', 'Lanzhou University', '兰州大学', 'جامعة لانتشو', 'Lanzhou', 'لانتشو', '兰州', 'lzu.edu.cn', '', 1],

    /* ---- Beijing ---- */
    ['bjtu', 'Beijing Jiaotong University', '北京交通大学', 'جامعة بكين جياوتونغ', 'Beijing', 'بكين', '北京', 'bjtu.edu.cn', 'eng', 0],
    ['bjut', 'Beijing University of Technology', '北京工业大学', 'جامعة بكين للتكنولوجيا', 'Beijing', 'بكين', '北京', 'bjut.edu.cn', 'eng', 0],
    ['ustb', 'University of Science and Technology Beijing', '北京科技大学', 'جامعة بكين للعلوم والتكنولوجيا', 'Beijing', 'بكين', '北京', 'ustb.edu.cn', 'eng', 0],
    ['buct', 'Beijing University of Chemical Technology', '北京化工大学', 'جامعة بكين للتكنولوجيا الكيميائية', 'Beijing', 'بكين', '北京', 'buct.edu.cn', 'eng', 0],
    ['bjfu', 'Beijing Forestry University', '北京林业大学', 'جامعة بكين للغابات', 'Beijing', 'بكين', '北京', 'bjfu.edu.cn', 'agr', 0],
    ['bupt', 'Beijing University of Posts and Telecommunications', '北京邮电大学', 'جامعة بكين للبريد والاتصالات', 'Beijing', 'بكين', '北京', 'bupt.edu.cn', 'eng', 0],
    ['ncepu', 'North China Electric Power University', '华北电力大学', 'جامعة شمال الصين للطاقة الكهربائية', 'Beijing', 'بكين', '北京', 'ncepu.edu.cn', 'eng', 0],
    ['bucm', 'Beijing University of Chinese Medicine', '北京中医药大学', 'جامعة بكين للطب الصيني', 'Beijing', 'بكين', '北京', 'bucm.edu.cn', 'med', 0],
    ['pumc', 'Peking Union Medical College', '北京协和医学院', 'كلية بكين الاتحادية الطبية', 'Beijing', 'بكين', '北京', 'pumc.edu.cn', 'med', 0],
    ['blcu', 'Beijing Language and Culture University', '北京语言大学', 'جامعة بكين للغة والثقافة', 'Beijing', 'بكين', '北京', 'blcu.edu.cn', 'lang', 0],
    ['bfsu', 'Beijing Foreign Studies University', '北京外国语大学', 'جامعة بكين للدراسات الأجنبية', 'Beijing', 'بكين', '北京', 'bfsu.edu.cn', 'lang', 0],
    ['uibe', 'University of International Business and Economics', '对外经济贸易大学', 'جامعة الأعمال والاقتصاد الدولية', 'Beijing', 'بكين', '北京', 'uibe.edu.cn', 'fin', 0],
    ['cufe', 'Central University of Finance and Economics', '中央财经大学', 'الجامعة المركزية للمالية والاقتصاد', 'Beijing', 'بكين', '北京', 'cufe.edu.cn', 'fin', 0],
    ['cupl', 'China University of Political Science and Law', '中国政法大学', 'جامعة الصين للعلوم السياسية والقانون', 'Beijing', 'بكين', '北京', 'cupl.edu.cn', 'fin', 0],
    /* ---- Tianjin / Shanghai ---- */
    ['tmu', 'Tianjin Medical University', '天津医科大学', 'جامعة تيانجين الطبية', 'Tianjin', 'تيانجين', '天津', 'tmu.edu.cn', 'med', 0],
    ['shu', 'Shanghai University', '上海大学', 'جامعة شنغهاي', 'Shanghai', 'شنغهاي', '上海', 'shu.edu.cn', '', 0],
    ['dhu', 'Donghua University', '东华大学', 'جامعة دونغهوا', 'Shanghai', 'شنغهاي', '上海', 'dhu.edu.cn', '', 0],
    ['ecust', 'East China University of Science and Technology', '华东理工大学', 'جامعة شرق الصين للعلوم والتكنولوجيا', 'Shanghai', 'شنغهاي', '上海', 'ecust.edu.cn', 'eng', 0],
    ['shisu', 'Shanghai International Studies University', '上海外国语大学', 'جامعة شنغهاي للدراسات الدولية', 'Shanghai', 'شنغهاي', '上海', 'shisu.edu.cn', 'lang', 0],
    ['sufe', 'Shanghai University of Finance and Economics', '上海财经大学', 'جامعة شنغهاي للمالية والاقتصاد', 'Shanghai', 'شنغهاي', '上海', 'sufe.edu.cn', 'fin', 0],
    /* ---- Jiangsu / Zhejiang / Anhui / Fujian / Jiangxi ---- */
    ['nuaa', 'Nanjing University of Aeronautics and Astronautics', '南京航空航天大学', 'جامعة نانجينغ للطيران والفضاء', 'Nanjing', 'نانجينغ', '南京', 'nuaa.edu.cn', 'eng', 0],
    ['njust', 'Nanjing University of Science and Technology', '南京理工大学', 'جامعة نانجينغ للعلوم والتكنولوجيا', 'Nanjing', 'نانجينغ', '南京', 'njust.edu.cn', 'eng', 0],
    ['hhu', 'Hohai University', '河海大学', 'جامعة هوهاي', 'Nanjing', 'نانجينغ', '南京', 'hhu.edu.cn', 'eng', 0],
    ['jiangnan', 'Jiangnan University', '江南大学', 'جامعة جيانغنان', 'Wuxi', 'ووشي', '无锡', 'jiangnan.edu.cn', '', 0],
    ['njau', 'Nanjing Agricultural University', '南京农业大学', 'جامعة نانجينغ الزراعية', 'Nanjing', 'نانجينغ', '南京', 'njau.edu.cn', 'agr', 0],
    ['suda', 'Soochow University', '苏州大学', 'جامعة سوتشو', 'Suzhou', 'سوتشو', '苏州', 'suda.edu.cn', '', 0],
    ['cumt', 'China University of Mining and Technology', '中国矿业大学', 'جامعة الصين للتعدين والتكنولوجيا', 'Xuzhou', 'شوتشو', '徐州', 'cumt.edu.cn', 'eng', 0],
    ['zjut', 'Zhejiang University of Technology', '浙江工业大学', 'جامعة تشجيانغ للتكنولوجيا', 'Hangzhou', 'هانغتشو', '杭州', 'zjut.edu.cn', 'eng', 0],
    ['nbu', 'Ningbo University', '宁波大学', 'جامعة نينغبو', 'Ningbo', 'نينغبو', '宁波', 'nbu.edu.cn', '', 0],
    ['hfut', 'Hefei University of Technology', '合肥工业大学', 'جامعة خفي للتكنولوجيا', 'Hefei', 'خفي', '合肥', 'hfut.edu.cn', 'eng', 0],
    ['fzu', 'Fuzhou University', '福州大学', 'جامعة فوتشو', 'Fuzhou', 'فوتشو', '福州', 'fzu.edu.cn', '', 0],
    ['hqu', 'Huaqiao University', '华侨大学', 'جامعة هواتشياو', 'Quanzhou', 'تشيوانتشو', '泉州', 'hqu.edu.cn', '', 0],
    ['ncu', 'Nanchang University', '南昌大学', 'جامعة نانتشانغ', 'Nanchang', 'نانتشانغ', '南昌', 'ncu.edu.cn', '', 0],
    /* ---- Shandong / Henan / Hubei / Hunan ---- */
    ['upc', 'China University of Petroleum (East China)', '中国石油大学（华东）', 'جامعة الصين للبترول (شرق الصين)', 'Qingdao', 'تشينغداو', '青岛', 'upc.edu.cn', 'eng', 0],
    ['qdu', 'Qingdao University', '青岛大学', 'جامعة تشينغداو', 'Qingdao', 'تشينغداو', '青岛', 'qdu.edu.cn', '', 0],
    ['zzu', 'Zhengzhou University', '郑州大学', 'جامعة تشنغتشو', 'Zhengzhou', 'تشنغتشو', '郑州', 'zzu.edu.cn', '', 0],
    ['whut', 'Wuhan University of Technology', '武汉理工大学', 'جامعة ووهان للتكنولوجيا', 'Wuhan', 'ووهان', '武汉', 'whut.edu.cn', 'eng', 0],
    ['hzau', 'Huazhong Agricultural University', '华中农业大学', 'جامعة هواتشونغ الزراعية', 'Wuhan', 'ووهان', '武汉', 'hzau.edu.cn', 'agr', 0],
    ['ccnu', 'Central China Normal University', '华中师范大学', 'جامعة وسط الصين للمعلمين', 'Wuhan', 'ووهان', '武汉', 'ccnu.edu.cn', 'norm', 0],
    ['cug', 'China University of Geosciences (Wuhan)', '中国地质大学（武汉）', 'جامعة الصين للعلوم الجيولوجية (ووهان)', 'Wuhan', 'ووهان', '武汉', 'cug.edu.cn', 'eng', 0],
    ['hunnu', 'Hunan Normal University', '湖南师范大学', 'جامعة هونان للمعلمين', 'Changsha', 'تشانغشا', '长沙', 'hunnu.edu.cn', 'norm', 0],
    /* ---- Guangdong / Guangxi / Yunnan / Guizhou / Hainan ---- */
    ['scnu', 'South China Normal University', '华南师范大学', 'جامعة جنوب الصين للمعلمين', 'Guangzhou', 'قوانغتشو', '广州', 'scnu.edu.cn', 'norm', 0],
    ['jnu', 'Jinan University', '暨南大学', 'جامعة جينان', 'Guangzhou', 'قوانغتشو', '广州', 'jnu.edu.cn', '', 0],
    ['szu', 'Shenzhen University', '深圳大学', 'جامعة شنتشن', 'Shenzhen', 'شنتشن', '深圳', 'szu.edu.cn', '', 0],
    ['sustech', 'Southern University of Science and Technology', '南方科技大学', 'جامعة الجنوب للعلوم والتكنولوجيا (SUSTech)', 'Shenzhen', 'شنتشن', '深圳', 'sustech.edu.cn', 'eng', 0],
    ['gxu', 'Guangxi University', '广西大学', 'جامعة قوانغشي', 'Nanning', 'نانينغ', '南宁', 'gxu.edu.cn', '', 0],
    ['ynu', 'Yunnan University', '云南大学', 'جامعة يوننان', 'Kunming', 'كونمينغ', '昆明', 'ynu.edu.cn', '', 0],
    ['gzu', 'Guizhou University', '贵州大学', 'جامعة قويتشو', 'Guiyang', 'قويانغ', '贵阳', 'gzu.edu.cn', '', 0],
    ['hainanu', 'Hainan University', '海南大学', 'جامعة هاينان', 'Haikou', 'هايكو', '海口', 'hainanu.edu.cn', '', 0],
    /* ---- Southwest / Northwest ---- */
    ['swu', 'Southwest University', '西南大学', 'جامعة الجنوب الغربي', 'Chongqing', 'تشونغتشينغ', '重庆', 'swu.edu.cn', '', 0],
    ['swjtu', 'Southwest Jiaotong University', '西南交通大学', 'جامعة الجنوب الغربي جياوتونغ', 'Chengdu', 'تشنغدو', '成都', 'swjtu.edu.cn', 'eng', 0],
    ['swufe', 'Southwestern University of Finance and Economics', '西南财经大学', 'جامعة الجنوب الغربي للمالية والاقتصاد', 'Chengdu', 'تشنغدو', '成都', 'swufe.edu.cn', 'fin', 0],
    ['xidian', 'Xidian University', '西安电子科技大学', 'جامعة شيديان', "Xi'an", 'شيآن', '西安', 'xidian.edu.cn', 'eng', 0],
    ['snnu', 'Shaanxi Normal University', '陕西师范大学', 'جامعة شنشي للمعلمين', "Xi'an", 'شيآن', '西安', 'snnu.edu.cn', 'norm', 0],
    /* ---- Northeast / Inner Mongolia / Xinjiang / Ningxia ---- */
    ['hrbeu', 'Harbin Engineering University', '哈尔滨工程大学', 'جامعة هاربين للهندسة', 'Harbin', 'هاربين', '哈尔滨', 'hrbeu.edu.cn', 'eng', 0],
    ['nefu', 'Northeast Forestry University', '东北林业大学', 'جامعة الشمال الشرقي للغابات', 'Harbin', 'هاربين', '哈尔滨', 'nefu.edu.cn', 'agr', 0],
    ['nenu', 'Northeast Normal University', '东北师范大学', 'جامعة الشمال الشرقي للمعلمين', 'Changchun', 'تشانغتشون', '长春', 'nenu.edu.cn', 'norm', 0],
    ['dlmu', 'Dalian Maritime University', '大连海事大学', 'جامعة داليان البحرية', 'Dalian', 'داليان', '大连', 'dlmu.edu.cn', 'eng', 0],
    ['cmu-cn', 'China Medical University', '中国医科大学', 'جامعة الصين الطبية', 'Shenyang', 'شنيانغ', '沈阳', 'cmu.edu.cn', 'med', 0],
    ['imu', 'Inner Mongolia University', '内蒙古大学', 'جامعة منغوليا الداخلية', 'Hohhot', 'هوهوت', '呼和浩特', 'imu.edu.cn', '', 0],
    ['xju', 'Xinjiang University', '新疆大学', 'جامعة شينجيانغ', 'Urumqi', 'أورومتشي', '乌鲁木齐', 'xju.edu.cn', '', 0],
    ['nxu', 'Ningxia University', '宁夏大学', 'جامعة نينغشيا', 'Yinchuan', 'يينتشوان', '银川', 'nxu.edu.cn', '', 0]
  ];

  /* the few universities for which a fee source was found (all flagged as approximate) */
  const EXTRA = {
    sysu: { tuition: T('برنامج ما قبل الجامعة 2026: 30,400 يوان سنويًا (15,200 للفصل) رسوم دراسة فقط. لم أجد رسوم البكالوريوس الرسمية الحالية.', 'Pre-university programme 2026: CNY 30,400 per year (15,200 per semester), tuition only. I could not find current official degree fees.', '2026 年预科项目：学费 30,400 元/年（15,200 元/学期）。未找到现行官方学位项目学费。'), sources: ['https://iso.sysu.edu.cn/en/application/guide/1417776.htm'], asof: '2026' },
    xmu: { tuition: T('بكالوريوس بالصينية (صفحة حكومة شيامن 2021): 18,000 يوان للإنسانيات، و20,000 للعلوم والهندسة والاقتصاد والإدارة والقانون والفنون، و18,400 للطب الصيني. الطب بالإنجليزية نحو 38,000 (مصدر غير رسمي).', 'Chinese-taught undergraduate (Xiamen government page, 2021): CNY 18,000 humanities, 20,000 science/engineering/economics/management/law/arts, 18,400 Chinese medicine. English-taught MBBS about CNY 38,000 (unofficial source).', '中文授课本科（厦门市政府页面，2021）：人文类 18,000 元，理工经管法艺类 20,000 元，中医类 18,400 元。英文 MBBS 约 38,000 元（非官方来源）。'), sources: ['https://www.xm.gov.cn/english/services/life/tipsforlivinginchina/202111/t20211108_2596811.html', 'https://oec.xmu.edu.cn/en/Program1/Tuition_and_Costs.htm'], asof: '2021' },
    hust: { tuition: T('بكالوريوس بالصينية نحو 18,000–33,000 يوان (الهندسة والعلوم نحو 25,000) حسب دليل غير رسمي. لم تُنشر رسوم البرامج الإنجليزية منفصلة. للتفاصيل راجع دليل الدفع في الجامعة.', 'Chinese-taught bachelor about CNY 18,000–33,000 (engineering and science about 25,000) per an unofficial guide; English-taught fees were not published separately. See the university payment guide.', '中文授课本科约 18,000–33,000 元（理工约 25,000 元），来自非官方指南；英文项目学费未单独公布。详见学校缴费指南。'), sources: ['https://iso.hust.edu.cn/Administration_Services/Payment_Guidelines.htm'], asof: '2026 (غير رسمي)' },
    xjtu: { tuition: T('الطب بالإنجليزية (MBBS، 6 سنوات) نحو 40,000 يوان سنويًا حسب مواد الجامعة. منحة للطلاب الجدد تغطي من 10% إلى 100% من الرسوم.', 'English-taught MBBS (6 years) about CNY 40,000 per year per the university’s materials. A first-year scholarship covers 10% to 100% of tuition.', '英文 MBBS（6 年）约 40,000 元/年（学校材料）。新生奖学金覆盖学费的 10%–100%。'), sources: ['https://sie.xjtu.edu.cn/en/info/1119/2943.htm'], asof: '2026' },
    blcu: { tuition: T('برامج اللغة الصينية (جداول قديمة): دورة مكثفة 19,100 يوان للفصل و28,200 للسنة (2017)، و25,800 للسنة بـ20 ساعة أسبوعيًا (2020). رسوم التقديم 800 يوان للدرجة و600 لغير الدرجة. الأرقام عمرها أكثر من ست سنوات.', 'Chinese-language programmes (old schedules): intensive course CNY 19,100 per semester and 28,200 per year (2017); CNY 25,800 per year at 20 hours a week (2020). Application fee CNY 800 (degree) / 600 (non-degree). These are over six years old.', '汉语项目（旧收费表）：强化班 19,100 元/学期、28,200 元/学年（2017）；每周 20 课时 25,800 元/学年（2020）。申请费学位 800 元/非学位 600 元。数据已超过六年。'), sources: ['https://admission.blcu.edu.cn/en/2023/0928/c1103a2595/page.htm', 'https://admission.blcu.edu.cn/en/2018/0914/c1218a1860/page.htm'], asof: '2017–2020' }
  };
  /* extra scholarship / fee hints for the 8 first-batch universities live in catalog_seed.js */

  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  U.forEach(r => {
    const [slug, en, zh, ar, city, cityAr, cityZh, domain, type, p985] = r;
    const ty = TY[type];
    const tags = (ty ? [ty.tag] : []).concat(p985 ? ['985'] : []);
    const meta = Object.assign({ cityAr, cityZh, sources: ['https://www.' + domain] }, EXTRA[slug] || {});
    if (EXTRA[slug]) { meta.sources = meta.sources.concat(EXTRA[slug].sources.filter(u => meta.sources.indexOf(u) < 0)).slice(-4); meta.caution = CAUTION; }
    push('university', slug, T(ar, en, zh), T(
      (ty ? ty.ar : 'جامعة') + ' في ' + cityAr + '، الصين.' + (p985 ? ' من جامعات مشروع 985.' : ''),
      (ty ? ty.en : 'A university') + ' in ' + city + ', China.' + (p985 ? ' A Project 985 university.' : ''),
      '位于' + cityZh + '的' + (ty ? ty.zh : '高校') + '。' + (p985 ? '“985 工程”高校。' : '')
    ), { city, url: 'https://www.' + domain, tags, meta });
  });

  /* ---------------- more Chinese scholarships ---------------- */
  const sch = (slug, title, summary, o) => push('scholarship', slug, title, summary, Object.assign({ tags: [] }, o));
  sch('csc-bilateral', T('المنحة الحكومية الصينية – البرنامج الثنائي (النوع A)', 'CGS – Bilateral Program (Type A)', '中国政府奖学金——双边项目（A 类）'),
    T('تُقدَّم عبر الجهة الرسمية في بلدك التي ترشّح الطلاب إلى مجلس المنح الصيني، ولا يقبل المجلس طلبات الأفراد مباشرة في هذا المسار.', 'Applied for through the official authority in your country that nominates students to the CSC; the CSC does not take individual applications on this track.', '通过本国派出机构向国家留学基金委推荐申请，该类别不接受个人直接申请。'),
    { url: 'https://studyinchina.csc.edu.cn', tags: ['بكالوريوس', 'ماجستير', 'دكتوراه'], meta: {
      coverage: T('أمثلة على برامج النوع A: الثنائي وبرنامج الاتحاد الأوروبي وبرنامج آسيان للجامعات (AUN).', 'Type A examples: the Bilateral, EU and AUN programmes.', 'A 类项目例如：双边项目、欧盟项目、东盟高校网络（AUN）项目。'),
      deadline: T('غالبًا من أوائل يناير إلى أوائل أبريل، ويحدد الموعد الدقيق الجهة المرسِلة في بلدك.', 'Often early January to early April; your home dispatching authority sets the exact date.', '通常为 1 月初至 4 月初，具体日期由本国派出机构确定。'),
      asof: '2026', sources: ['https://english.shanghai.gov.cn/en-FAQs-StudyinShanghai/20260304/d488b4ae5965420cbd486fa5657f9942.html', 'https://yz.tsinghua.edu.cn/en/info/1027/1117.htm'], caution: CAUTION } });
  sch('csc-university', T('المنحة الحكومية الصينية – برنامج الجامعات (النوع B)', 'CGS – Chinese University Program (Type B)', '中国政府奖学金——高校项目（B 类）'),
    T('تُقدَّم مباشرة إلى الجامعة الصينية التي ترشّح طلابها إلى مجلس المنح. تقدّم بعض الجامعات برامجها الخاصة، مثل منحة «طريق الحرير» في جامعة وسط الجنوب لطلاب الماجستير والدكتوراه.', 'Applied for directly to the Chinese university, which nominates its students to the CSC. Some universities run their own programmes, such as the Silk Road Scholarship at Central South University for master’s and doctoral students.', '直接向中国高校申请，由高校向国家留学基金委推荐。部分高校设有自己的项目，如中南大学面向硕博生的“丝路奖学金”。'),
    { url: 'https://studyinchina.csc.edu.cn', tags: ['ماجستير', 'دكتوراه'], meta: {
      deadline: T('تختلف حسب الجامعة، فتحقق من صفحة القبول الدولي في جامعتك لدفعة 2027.', 'Varies by university; check your university’s international admissions page for 2027.', '各校不同，请查看所报高校国际招生页面（2027 级）。'),
      asof: '2026', sources: ['https://yz.tsinghua.edu.cn/en/info/1027/1117.htm', 'https://enghunan.gov.cn/hneng/Services/Education/GovernmentScholarship/202601/t20260121_33757917.html'], caution: CAUTION } });
  sch('jiangsu-jasmine', T('منحة الياسمين في جيانغسو', 'Jasmine Jiangsu Government Scholarship', '江苏省“茉莉花”奖学金'),
    T('منحة حكومة مقاطعة جيانغسو للطلاب الدوليين في جامعاتها، وتشمل البكالوريوس والماجستير والدكتوراه والدراسة بلا درجة. تفاصيل التغطية غير مؤكدة في المصادر التي وجدتها.', 'A Jiangsu provincial scholarship for international students at its universities, covering undergraduate, master’s, doctoral and non-degree study. The coverage details were not reliably confirmed in the sources I found.', '江苏省政府面向省内高校国际学生的奖学金，涵盖本科、硕士、博士和非学历。所查来源未能可靠确认资助细节。'),
    { city: 'Nanjing', url: 'https://govt.chinadaily.com.cn/s/201803/30/WS5b7882ce498e855160e8f465/jasmine-jiangsu-government-scholarship.html', tags: ['بكالوريوس', 'ماجستير', 'دكتوراه'], meta: { asof: '2026', sources: ['https://govt.chinadaily.com.cn/s/201803/30/WS5b7882ce498e855160e8f465/jasmine-jiangsu-government-scholarship.html'], caution: CAUTION } });
  sch('guangdong-gov', T('منحة قوانغدونغ الحكومية للطلاب الدوليين المتفوقين', 'Guangdong Government Outstanding Foreign Student Scholarship', '广东省政府优秀外国留学生奖学金'),
    T('دعم جزئي للطلاب الدوليين المتفوقين في جامعات قوانغدونغ.', 'Partial support for outstanding international degree students at Guangdong universities.', '为广东高校优秀外国留学生学位生提供部分资助。'),
    { city: 'Guangzhou', url: 'https://iie-en.gdufs.edu.cn/info/1143/2715.htm', tags: ['بكالوريوس', 'ماجستير', 'دكتوراه'], meta: {
      coverage: T('حسب موقع غير رسمي: 10,000 يوان للبكالوريوس و20,000 للماجستير و30,000 للدكتوراه، بينما يذكر موقع آخر «حتى 30,000». لم أجد إعلانًا رسميًا.', 'Per an unofficial site: CNY 10,000 (bachelor), 20,000 (master) and 30,000 (PhD); another says "up to 30,000". I found no official notice.', '据非官方网站：本科 10,000 元、硕士 20,000 元、博士 30,000 元；另一来源称“最高 30,000 元”。未找到官方通知。'),
      asof: '2026', sources: ['https://iie-en.gdufs.edu.cn/info/1143/2715.htm', 'https://globalscholarships.com/external/guangdong-government-outstanding-foreign-student-scholarship/'], caution: CAUTION } });
  sch('xjtu-freshman', T('منحة الطلاب الجدد في جامعة شيآن جياوتونغ', 'XJTU first-year scholarship', '西安交通大学新生奖学金'),
    T('تغطي من 10% إلى 100% من الرسوم الدراسية لطلاب السنة الأولى حسب مواد الجامعة.', 'Covers 10% to 100% of tuition for first-year students, per the university’s materials.', '据学校材料，覆盖新生学费的 10%–100%。'),
    { city: "Xi'an", url: 'https://sie.xjtu.edu.cn/en/info/1119/2943.htm', tags: ['بكالوريوس'], meta: { asof: '2026', sources: ['https://sie.xjtu.edu.cn/en/info/1119/2943.htm'], caution: CAUTION } });

  /* ---------------- more Chinese cities ---------------- */
  const dst = (slug, ar, en, zh, sar, sen, szh) => push('destination', slug, T(ar, en, zh), T(sar, sen, szh), { city: en });
  dst('tianjin', 'تيانجين', 'Tianjin', '天津', 'مدينة ميناء كبيرة قريبة من بكين، فيها جامعات مثل نانكاي وتيانجين.', 'A major port city close to Beijing, home to Nankai University and Tianjin University.', '临近北京的大型港口城市，有南开大学和天津大学。');
  dst('xian', 'شيآن', "Xi'an", '西安', 'عاصمة قديمة اشتهرت بجيش الطين، وفيها جامعات منها شيآن جياوتونغ.', 'An ancient capital famous for the Terracotta Army, home to universities including Xi’an Jiaotong.', '古都，以兵马俑闻名，有西安交通大学等高校。');
  dst('dalian', 'داليان', 'Dalian', '大连', 'مدينة ساحلية في شمال شرق الصين، فيها جامعة داليان للتكنولوجيا وجامعة داليان البحرية.', 'A coastal city in northeast China, home to Dalian University of Technology and Dalian Maritime University.', '东北沿海城市，有大连理工大学和大连海事大学。');
  dst('harbin', 'هاربين', 'Harbin', '哈尔滨', 'مدينة شمالية معروفة بمهرجان الجليد في الشتاء، وفيها معهد هاربين للتكنولوجيا.', 'A northern city known for its winter Ice Festival, home to Harbin Institute of Technology.', '北方城市，以冬季冰雪节闻名，有哈尔滨工业大学。');
  dst('qingdao', 'تشينغداو', 'Qingdao', '青岛', 'مدينة ساحلية في شاندونغ، فيها جامعة الصين للمحيطات.', 'A coastal city in Shandong, home to the Ocean University of China.', '山东沿海城市，有中国海洋大学。');
  dst('xiamen', 'شيامن', 'Xiamen', '厦门', 'مدينة ساحلية في فوجيان، وحرم جامعة شيامن فيها على البحر.', 'A coastal city in Fujian; Xiamen University’s campus sits by the sea.', '福建沿海城市，厦门大学校园临海。');

  /* ---------------- languages: Chinese ---------------- */
  const lang = (slug, title, summary, o) => push('language', slug, title, summary, o);
  lang('zh-hsk', T('متطلبات اللغة الصينية (HSK) للدراسة بالصينية', 'Chinese (HSK) requirements for Chinese-taught degrees', '中文授课学位的 HSK 要求'),
    T('المعيار الشائع للبكالوريوس بالصينية هو HSK 4، وبعض تخصصات العلوم والهندسة والطب تقبل HSK 3، وبعض الجامعات الكبرى تشترط أكثر.', 'HSK 4 is the usual benchmark for Chinese-taught undergraduate programmes; some science, engineering and medical programmes accept HSK 3, and some top universities ask for more.', '中文授课本科的常见门槛为 HSK 4，部分理工医专业可接受 HSK 3，个别顶尖高校要求更高。'),
    { country: 'CN', url: 'https://www.chinesetest.cn', tags: ['HSK', 'لغة صينية'], meta: {
      coverage: T('سجل شنغهاي الرسمي: البرامج المدرَّسة بالصينية تتطلب HSK 4 فما فوق. مصدر آخر يذكر أن تسينغهوا تشترط عادة HSK 5 مع حد أدنى 60 في كل قسم، ويمكن قبول HSK 4 قبولًا مشروطًا. وتقدم جامعة تشجيانغ سنة تحضيرية للغة الصينية لمن معه HSK 3 فقط (قبول مشروط).', 'Shanghai’s official FAQ: Chinese-taught programmes require HSK 4 or above. Another source says Tsinghua usually asks for HSK 5 with at least 60 in each section, with conditional admission possible at HSK 4. Zhejiang University offers a one-year preparatory Chinese course for HSK 3 holders (conditional admission).', '上海官方问答：中文授课项目要求 HSK 4 级及以上。另有来源称清华通常要求 HSK 5 级且各部分不低于 60 分，HSK 4 级可有条件录取。浙江大学为 HSK 3 级申请者提供一年汉语预科（有条件录取）。'),
      asof: '2026', sources: ['https://english.shanghai.gov.cn/en-StudyInShanghai/20260203/9d736305febc460a95d37d4454158cef.html', 'https://sigs.tsinghua.edu.cn/en/ForStudents/list.htm'], caution: T('تختلف المتطلبات حسب الجامعة والتخصص. افتح صفحة القبول الدولي للجامعة المستهدفة.', 'Requirements vary by university and major. Check the target university’s international admissions page.', '要求因学校和专业而异，请查看目标院校国际招生页面。') } });
  lang('zh-study', T('دراسة اللغة الصينية فقط (برامج اللغة والتأشيرة)', 'Studying Chinese only (language programmes and visa)', '仅学习汉语（语言项目与签证）'),
    T('كثير من الجامعات تقدّم دورات لغة لفصل أو سنة، ومنها جامعة بكين للغة والثقافة (BLCU) المتخصصة في تعليم الصينية لغير الناطقين بها. التأشيرة X1 للدراسة الأطول من 180 يومًا، وX2 لما يعادل 180 يومًا أو أقل.', 'Many universities offer one-semester or one-year language courses, including Beijing Language and Culture University (BLCU), which specialises in teaching Chinese to non-native speakers. The X1 visa is for study longer than 180 days and X2 for 180 days or less.', '许多高校开设一学期或一学年的汉语课程，其中北京语言大学（BLCU）专注于对外汉语教学。X1 签证用于超过 180 天的学习，X2 用于 180 天及以下。'),
    { country: 'CN', city: 'Beijing', url: 'https://admission.blcu.edu.cn', tags: ['لغة صينية'], meta: {
      tuition: T('مثال قديم من BLCU: نحو 25,800 يوان للسنة (20 ساعة أسبوعيًا، جدول 2020) و21,000 للفصل لبرنامج تحضيري بـ30 ساعة. الأرقام عمرها أكثر من ست سنوات.', 'Older BLCU example: about CNY 25,800 per year (20 hours a week, 2020 schedule) and CNY 21,000 per semester for a 30-hour preparatory course. These figures are over six years old.', '北语旧例：每周 20 课时约 25,800 元/学年（2020 收费表），30 课时预科 21,000 元/学期。数据已超过六年。'),
      asof: '2020–2023', sources: ['https://admission.blcu.edu.cn/en/2023/0928/c1103a2595/page.htm', 'https://english.beijing.gov.cn/studyinginbeijing/visaapplications/202306/t20230614_3134241.html'], caution: CAUTION } });
  lang('zh-platform', T('تعلّم الصينية على هذه المنصة', 'Learn Chinese on this platform', '在本平台学习汉语'),
    T('مادة اللغة الصينية في أكاديمية CSCA مع دروس وأسئلة وبنك الكلمات والبينيين.', 'The Chinese subject of the CSCA academy with lessons, questions, a word bank and pinyin.', 'CSCA 学院的汉语科目，含课程、题库、词汇库与拼音。'),
    { country: 'CN', url: '#/subject/chinese', tags: ['لغة صينية', 'CSCA'] });
})();
