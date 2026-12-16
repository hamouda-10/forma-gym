export const HIGGS_ASSETS = {
  plate:
    'https://images.higgs.ai/?default=1&output=webp&url=' +
    encodeURIComponent(
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_073007_fd088ed5-20f7-442a-bb2f-c7918a9896ce.png'
    ) +
    '&w=1920&q=85',
  athletes:
    'https://images.higgs.ai/?default=1&output=webp&url=' +
    encodeURIComponent(
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_073050_dd53c3b9-fb22-4501-baad-2df28fde9e1d.png'
    ) +
    '&w=900&q=85',
  film: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_075950_92b83b6a-b2f5-4cc9-8670-b633e9ff612d.mp4',
} as const;

export const FORMA_IMAGES = {
  strengthZone: '/src/assets/images/forma_strength_zone_1797439658213.jpg',
  personalCoaching: '/src/assets/images/forma_personal_coaching_1797439658391.jpg',
  groupConditioning: '/src/assets/images/forma_group_conditioning_1797439662055.jpg',
  recoveryLounge: '/src/assets/images/forma_recovery_lounge_1797439663044.jpg',
} as const;

export type BillingCycle = 'monthly' | 'quarterly' | 'annual';

export interface TrainingPackage {
  id: string;
  tierKey: 'core' | 'pro' | 'elite';
  name: string;
  englishName: string;
  subtitle: string;
  shortDesc: string;
  spritePos: string;
  monthlyPrice: number;
  quarterlyPrice: number;
  annualPrice: number;
  highlighted?: boolean;
  ctaLabel: string;
  features: string[];
  idealFor: string;
}

export interface TrainingAddonPack {
  id: string;
  name: string;
  category: string;
  duration: string;
  price: number;
  description: string;
  includes: string[];
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  metrics: string[];
  schedule: string;
  featured?: boolean;
}

export interface CoachItem {
  id: string;
  name: string;
  role: string;
  specialty: string;
  experience: string;
  credentials: string;
  spritePos: string;
}

export interface MemberResult {
  id: string;
  memberName: string;
  memberRole: string;
  metricHeadline: string;
  timeframe: string;
  quote: string;
  packageUsed: string;
}

export const TRAINING_PACKAGES: TrainingPackage[] = [
  {
    id: 'pkg-core',
    tierKey: 'core',
    name: 'باقة كور',
    englishName: 'Core',
    subtitle: 'دخول كامل لصالة التدريب',
    shortDesc: 'وصول إلى جميع مناطق القوة والكارديو من الفجر حتى منتصف الليل.',
    spritePos: '0 0',
    monthlyPrice: 490,
    quarterlyPrice: 430,
    annualPrice: 380,
    ctaLabel: 'اختر باقة كور',
    idealFor: 'مثالية للرياضيين المستقلين وبناء القوة اليومية',
    features: [
      'دخول غير محدود لمنطقة الأوزان الحرة والمنصات الأولمبية',
      'استخدام أجهزة الكارديو الذكية ومضمار السرعة',
      'جلسة تقييم بدني وقياس مكونات الجسم InBody شهرياً',
      'خزائن ذكية ومرافق استحمام فاخرة مع مناشف يومية',
      'تطبيق FORMA لتتبع الأوزان والبرنامج التدريبي',
    ],
  },
  {
    id: 'pkg-pro',
    tierKey: 'pro',
    name: 'باقة برو',
    englishName: 'Pro',
    subtitle: 'الحصص الجماعية + كامل الصالة',
    shortDesc: 'جميع الحصص الجماعية اليومية بالإضافة إلى كامل مرافق النادي.',
    spritePos: '100% 0',
    monthlyPrice: 790,
    quarterlyPrice: 695,
    annualPrice: 615,
    ctaLabel: 'اشترك في برو',
    idealFor: 'مثالية لمحبي التنوع واللياقة الوظيفية عالية الكثافة',
    features: [
      'كل مزايا باقة كور بالكامل',
      'حضور غير محدود لأكثر من 45 حصة جماعية أسبوعياً',
      'حصص التكييف الأيضي، القوة الجماعية، والحركة والمرونة',
      'جلستان شهريتان للتخطيط التدريبي مع مدرب متخصص',
      'أولوية الحجز المسبق للحصص قبل 72 ساعة',
      'دعوتان مجانيتان شهرياً لمرافقة صديق',
    ],
  },
  {
    id: 'pkg-elite',
    tierKey: 'elite',
    name: 'باقة النخبة',
    englishName: 'Elite',
    subtitle: 'وصول شامل وتدريب شخصي واستشفاء',
    shortDesc: 'تدريب خاص، جناح الاستشفاء والساونا، وكل الحصص في أي وقت تختاره.',
    spritePos: '0 100%',
    monthlyPrice: 1390,
    quarterlyPrice: 1220,
    annualPrice: 1080,
    highlighted: true,
    ctaLabel: 'اختر باقة النخبة',
    idealFor: 'الأكثر طلباً لتحقيق تحوّل بدني متكامل بأعلى مستوى إشراف',
    features: [
      'كل مزايا باقة برو دون استثناء',
      '4 جلسات تدريب شخصي فردي 1:1 شهرياً مع نخبة المدربين',
      'دخول مفتوح لجناح الاستشفاء: حمام الثلج وساونا خشب الأرز',
      'خطة تغذية رياضية مخصصة وتحديث أسبوعي للمؤشرات',
      'خزانة شخصية دائمة وخدمة تجهيز الملابس الرياضية',
      'تجميد الاشتراك حتى 45 يوماً سنوياً مجاناً',
    ],
  },
];

export const TRAINING_ADDONS: TrainingAddonPack[] = [
  {
    id: 'addon-pt-12',
    name: 'حزمة 12 جلسة تدريب شخصي 1:1',
    category: 'تدريب خاص',
    duration: 'صالحة لمدة 90 يوماً',
    price: 2650,
    description:
      'إشراف كامل على التقنية، توزيع الأحمال، وتصحيح الأداء الحركي مع مدرب معتمد دولياً لتحقيق هدفك بدقة.',
    includes: [
      '12 جلسة فردية لمدة 60 دقيقة لكل جلسة',
      'تحليل حركة مبدئي وقياسات InBody كل 3 أسابيع',
      'جدول تمارين أسبوعي مكتوب بين الجلسات',
    ],
  },
  {
    id: 'addon-nutrition',
    name: 'برنامج التغذية الرياضية وإعادة تشكيل الجسم',
    category: 'تغذية وأداء',
    duration: 'متابعة 8 أسابيع',
    price: 950,
    description:
      'تصميم خطة غذائية عملية متوافقة مع نمط حياتك اليومي ومواعيد التمرين لرفع الكتلة العضلية وخفض الدهون.',
    includes: [
      'حساب السعرات والمغذيات بدقة وفق تحاليل الأداء',
      'قائمة وجبات مرنة وبدائل يومية سهلة التحضير',
      'مراجعة أسبوعية وتعديل الخطة بناءً على النتائج',
    ],
  },
  {
    id: 'addon-recovery',
    name: 'بطاقة جناح الاستشفاء الحراري والبارد',
    category: 'استشفاء عضلي',
    duration: '10 زيارات مرنة',
    price: 680,
    description:
      'جلسات متتابعة بين ساونا خشب الأرز وحمام الغمر البارد بدرجة 6°م لتسريع التعافي وتقليل الإجهاد العضلي.',
    includes: [
      '10 جلسات شاملة للساونا والحوض البارد',
      'أجهزة ضغط الساقين الهوائية لتنشيط الدورة الدموية',
      'مشروبات إلكترولايت طبيعية بعد كل جلسة',
    ],
  },
];

export const FORMA_SERVICES: ServiceItem[] = [
  {
    id: 'srv-strength',
    index: '01.',
    title: 'منطقة القوة والرفع الأولمبي',
    subtitle: 'منصات معايرة · أوزان احترافية · إشراف مستمر',
    description:
      'صُمّمت أرضية القوة في FORMA لتمنحك ثباتاً هندسياً ومساحة واسعة لكل رفعة؛ 14 منصة سكوات أولمبية، بارات معايرة، وألواح مطاطية عالية الامتصاص تحت إضاءة نحاسية هادئة ترفع التركيز.',
    image: FORMA_IMAGES.strengthZone,
    metrics: ['14 منصة أولمبية', 'أوزان معايرة حتى 50 كجم', 'مدرب متواجد كل ساعة'],
    schedule: 'متاحة يومياً 05:30 ص – 11:30 م',
    featured: true,
  },
  {
    id: 'srv-personal',
    index: '02.',
    title: 'التدريب الشخصي المخصص 1:1',
    subtitle: 'منهجية مبنية على القياس · إشراف فردي',
    description:
      'برنامج يُبنى خصيصاً لجسمك وأهدافك، بدءاً من فحص الحركة والمرونة المفصلية وحتى تتبع تطور القوة والقدرة العضلية أسبوعاً بعد أسبوع.',
    image: FORMA_IMAGES.personalCoaching,
    metrics: ['تقييم حركي شامل', 'خطة تقدم أسبوعية', 'مدربون معتمدون دولياً'],
    schedule: 'بالموعد المسبق طوال الأسبوع',
  },
  {
    id: 'srv-conditioning',
    index: '03.',
    title: 'استوديو اللياقة والتكييف الوظيفي',
    subtitle: 'مضمار دفع الزلاجات · حصص جماعية مركّزة',
    description:
      'مسار عشبي أسود بطول 30 متراً وأجهزة تجديف وكيتل بيل مرتّبة لصفوف جماعية محدودة العدد (14 متدرباً كحد أقصى) تضمن جودة الأداء وروح التحدي.',
    image: FORMA_IMAGES.groupConditioning,
    metrics: ['45+ حصة أسبوعياً', 'بحد أقصى 14 متدرباً', 'مضمار 30 متراً'],
    schedule: 'حصص صباحية ومسائية يومياً',
  },
  {
    id: 'srv-recovery',
    index: '04.',
    title: 'جناح الاستشفاء والغمر البارد',
    subtitle: 'ساونا خشب الأرز · حوض بارد 6°م · استرخاء عميق',
    description:
      'التطور الحقيقي يحدث أثناء التعافي. جناح هادئ يجمع بين حرارة ساونا الأرز وحوض البازلت البارد لتهدئة الجهاز العصبي واستعادة الجاهزية البدنية.',
    image: FORMA_IMAGES.recoveryLounge,
    metrics: ['حوض غمر 6° مئوية', 'ساونا خشب أرز فنلندي', 'علاج بالضغط الهوائي'],
    schedule: 'متاح يومياً 07:00 ص – 10:30 م',
  },
];

export const FORMA_COACHES: CoachItem[] = [
  {
    id: 'coach-1',
    name: 'كابتن طارق المنصور',
    role: 'رئيس مدربي القوة والأداء',
    specialty: 'الرفع الأولمبي وبناء القوة القصوى',
    experience: '11 سنة خبرة ميدانية',
    credentials: 'CSCS معتمد · أخصائي ميكانيكا حيوية',
    spritePos: '100% 0',
  },
  {
    id: 'coach-2',
    name: 'كابتن سارة العتيبي',
    role: 'مدربة التكييف والمرونة الحركية',
    specialty: 'اللياقة الوظيفية وتأهيل الأداء',
    experience: '8 سنوات خبرة',
    credentials: 'NASM-PES · مدربة حركة ومرونة',
    spritePos: '0 0',
  },
  {
    id: 'coach-3',
    name: 'كابتن فيصل الدوسري',
    role: 'مدرب التحول البدني والتغذية',
    specialty: 'إعادة تشكيل الجسم وبرامج النخبة',
    experience: '9 سنوات خبرة',
    credentials: 'ISSN التغذية الرياضية · مدرب 1:1',
    spritePos: '100% 100%',
  },
];

export const MEMBER_RESULTS: MemberResult[] = [
  {
    id: 'res-1',
    memberName: 'عبدالعزيز الشمري',
    memberRole: 'مهندس معماري · عضو في FORMA منذ 10 أشهر',
    metricHeadline: 'زيادة 38% في قوة السكوات وخفض 9.4 كجم دهون خلال 16 أسبوعاً',
    timeframe: '16 أسبوعاً · باقة النخبة + تغذية',
    quote:
      'الفرق في FORMA ليس فقط في فخامة المكان والهدوء البصري، بل في انضباط التقييم الأسبوعي وتصحيح التكنيك في كل جلسة حتى اختفى ألم أسفل الظهر تماماً.',
    packageUsed: 'باقة النخبة',
  },
  {
    id: 'res-2',
    memberName: 'نورة القحطاني',
    memberRole: 'طبيبة أسنان · عضوة منذ 7 أشهر',
    metricHeadline: 'تحسّن معدل التحمّل القلبي 27% وزيادة 3.8 كجم كتلة عضلية صافية',
    timeframe: '24 أسبوعاً · باقة برو',
    quote:
      'الحصص الجماعية محدودة العدد تجعلك تشعر وكأنك في جلسة خاصة. أصبحت أبدأ يومي الساعة السادسة صباحاً في استوديو التكييف بطاقة لم أعهدها من قبل.',
    packageUsed: 'باقة برو',
  },
];

export const CLUB_FAQS = [
  {
    q: 'هل يمكنني تجربة النادي قبل الاشتراك في إحدى الباقات؟',
    a: 'بالتأكيد. نوفر تجربة مجانية وجولة تعريفية شاملة لمرافق FORMA مع جلسة تقييم مبدئية لمساعدتك في اختيار الباقة الأنسب لأهدافك.',
  },
  {
    q: 'هل يمكنني ترقية باقتي أو تجميد الاشتراك عند السفر؟',
    a: 'نعم، يمكنك الترقية بين كور وبرو والنخبة في أي وقت مع احتساب الفرق فقط، كما تتاح ميزة تجميد الاشتراك لباقات الربع سنوي والسنوي وباقة النخبة.',
  },
  {
    q: 'هل حزم التدريب الشخصي 1:1 تتطلب اشتراكاً شهرياً مسبقاً؟',
    a: 'يمكنك شراء حزمة التدريب الشخصي 1:1 مع أي باقة عضوية، أو كحزمة مستقلة تشمل دخول الصالة في أيام جلساتك المجدولة مع المدرب.',
  },
  {
    q: 'ما هي ساعات عمل نادي FORMA والموقع؟',
    a: 'نستقبلكم يومياً من الساعة 05:30 صباحاً حتى 11:30 مساءً في الرياض — حي الملقا، طريق أنس بن مالك، مع مواقف سيارات خاصة ومجانية للأعضاء.',
  },
];

export function getPackagePrice(pkg: TrainingPackage, cycle: BillingCycle): number {
  if (cycle === 'quarterly') return pkg.quarterlyPrice;
  if (cycle === 'annual') return pkg.annualPrice;
  return pkg.monthlyPrice;
}

export function getCycleTotalMonths(cycle: BillingCycle): number {
  if (cycle === 'quarterly') return 3;
  if (cycle === 'annual') return 12;
  return 1;
}

export function getCycleLabelAr(cycle: BillingCycle): string {
  if (cycle === 'quarterly') return 'ربع سنوي (3 أشهر)';
  if (cycle === 'annual') return 'سنوي (12 شهراً)';
  return 'شهري';
}
