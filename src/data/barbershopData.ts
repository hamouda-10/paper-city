export const BRAND_NAME = 'دار السادة';
export const BRAND_SUBTITLE = 'للحلاقة الكلاسيكية الملكية';

export const ASSETS = {
  streetPlate:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261216_083718_c8524a81-d2b0-4a54-85db-53b3a2b15cec.png&w=1344&q=85',
  walkFilm:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_084447_3bbaa061-ffaa-47af-b573-8e48391b3571.mp4',
  chairIdleLoop:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_084449_c9b2a33a-5a71-44e2-b94c-ac8a12eb23c4.mp4',
  storyRazorLoop:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_071431_af41ba8e-788d-4ad6-a33a-8429b27a69e9.mp4',
  storyStill:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261216_071326_00ec99b9-b53f-4f94-a50b-c5d0f9f9551e.png&w=1120&q=85',
  servicePortraits:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261216_071314_2a52c290-db5f-4d07-8388-a64048ba0516.png&w=896&q=85',
  barberFaisal: '/src/assets/images/barber_master_faisal_1797440825066.jpg',
  barberKareem: '/src/assets/images/barber_master_kareem_1797440825982.jpg',
  barberRashed: '/src/assets/images/barber_master_rashed_1797440826205.jpg',
  ritualTools: '/src/assets/images/ritual_grooming_tools_1797440828447.jpg',
} as const;

export interface ServiceItem {
  id: string;
  title: string;
  caption: string;
  defaultPackageId: string;
  gridX: number; // 0 or 1
  gridY: number; // 0 or 1
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'slick-back',
    title: 'تسريحة كلاسيكية مصقولة',
    caption: 'لمسة نهائية نظيفة وأناقة خالدة لا تغيب.',
    defaultPackageId: 'classic',
    gridX: 0,
    gridY: 0,
  },
  {
    id: 'buzz-cut',
    title: 'قَصّة باز كَت عصرية',
    caption: 'كلاسيكية دقيقة وسهلة العناية اليومية.',
    defaultPackageId: 'elite',
    gridX: 1,
    gridY: 0,
  },
  {
    id: 'modern-mullet',
    title: 'قَصّة مُوليت حديثة',
    caption: 'تدرّج حيوي ومظهر جريء متوازن.',
    defaultPackageId: 'elite',
    gridX: 0,
    gridY: 1,
  },
  {
    id: 'curly-top',
    title: 'تصفيف الشعر المجعّد',
    caption: 'كثافة طبيعية، محدّدة ومنسّقة بإتقان.',
    defaultPackageId: 'royal',
    gridX: 1,
    gridY: 1,
  },
];

export interface HeritageStat {
  id: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  detail: string;
}

export const HERITAGE_STATS: HeritageStat[] = [
  {
    id: 'years',
    value: 22,
    prefix: '+',
    label: 'عاماً من الحِرفة',
    detail: 'إرث حلاقة متواصل منذ ٢٠٠٤',
  },
  {
    id: 'guests',
    value: 18400,
    prefix: '+',
    label: 'ضيف وزائر دائم',
    detail: 'ثقة متجدّدة في كل زيارة',
  },
  {
    id: 'rituals',
    value: 4,
    label: 'مراحل عناية ملكية',
    detail: 'من القهوة حتى تعطير العود',
  },
  {
    id: 'rating',
    value: 4.9,
    decimals: 1,
    suffix: ' / 5',
    label: 'تقييم الضيوف',
    detail: 'استناداً إلى ٢,١٠٠ تقييم موثّق',
  },
];

export interface RitualStep {
  number: string;
  title: string;
  duration: string;
  description: string;
  detail: string;
}

export const RITUAL_STEPS: RitualStep[] = [
  {
    number: '٠١',
    title: 'الاستقبال وقهوة الدار',
    duration: '١٠ دقائق',
    description:
      'نبدأ كل جلسة باستشارة هادئة لملامح الوجه واتجاه نمو الشعر، مع ضيافة قهوة عربية مختصة في أجواء خشب الجوز الدافئة.',
    detail: 'تحليل ملامح الوجه · اختيار القَصّة المناسبة · ضيافة فاخرة',
  },
  {
    number: '٠٢',
    title: 'البخار والفوطة الساخنة',
    duration: '١٥ دقيقة',
    description:
      'كمادات قطنية ساخنة مُشبّعة بزيوت الأوكالبتوس وخشب الصندل لتفتيح المسام وتليين الشعر وإزالة توتّر اليوم.',
    detail: 'فوط قطن مصري · زيوت عطرية طبيعية · تهيئة كاملة للبشرة',
  },
  {
    number: '٠٣',
    title: 'القصّ والحلاقة بالموس الياباني',
    duration: '٣٥ دقيقة',
    description:
      'تنفيذ دقيق للتدرّج وتحديد الحواف باستخدام مقصّات فولاذية وشفرات يابانية حادّة ورغوة صابون مخفوقة بفرشاة الغرير.',
    detail: 'شفرة جديدة لكل ضيف · دقّة ملليمترية · تحديد احترافي للحية',
  },
  {
    number: '٠٤',
    title: 'الختام بالكمادة الباردة والعود',
    duration: '١٥ دقيقة',
    description:
      'إغلاق المسام بفوطة باردة، يليها تدليك مريح للرأس والرقبة والكتفين مع لمسة أخيرة من زيت اللحية ودهن العود المعتّق.',
    detail: 'كمادة باردة مهدّئة · تدليك استرخائي · لمسة عطرية ملكية',
  },
];

export interface MasterBarber {
  id: string;
  name: string;
  role: string;
  experience: string;
  specialty: string;
  bio: string;
  recommendedPackageId: string;
  image: string;
}

export const MASTER_BARBERS: MasterBarber[] = [
  {
    id: 'faisal',
    name: 'فيصل العتيبي',
    role: 'كبير الحلّاقين ومؤسس الدار',
    experience: '١٨ سنة خبرة',
    specialty: 'القصّات الكلاسيكية والموس الملكي',
    bio: 'يرأس كرسي الحلاقة الأول في دار السادة، ويجمع بين المدرسة اللندنية الكلاسيكية وتفاصيل العناية الشرقية الأصيلة.',
    recommendedPackageId: 'royal',
    image: ASSETS.barberFaisal,
  },
  {
    id: 'kareem',
    name: 'كريم المنصور',
    role: 'خبير التدرّج والقصّات العصرية',
    experience: '١١ سنة خبرة',
    specialty: 'السكين فيد والتسريحات المصقولة',
    bio: 'دقّة استثنائية في انتقالات التدريج وهندسة الشعر العصري، ليمنحك إطلالة متوازنة تدوم أسابيع بأقل مجهود.',
    recommendedPackageId: 'elite',
    image: ASSETS.barberKareem,
  },
  {
    id: 'rashed',
    name: 'راشد الدوسري',
    role: 'أخصائي اللحية والعناية بالبشرة',
    experience: '٩ سنوات خبرة',
    specialty: 'نحت اللحية وطقوس الفوطة الساخنة',
    bio: 'مختص برسم تفاصيل اللحية بما ينسجم مع خطوط الفك، وتقديم جلسات البخار والتنظيف العميق بأعلى معايير الراحة.',
    recommendedPackageId: 'elite',
    image: ASSETS.barberRashed,
  },
];

export interface PackageLine {
  key: string;
  label: string;
  price: number;
}

export interface PricePackage {
  id: string;
  name: string;
  subtitle: string;
  duration: string;
  featured?: boolean;
  ctaLabel: string;
  printOffset: number;
  lines: PackageLine[];
  total: number;
}

export const PRICE_PACKAGES: PricePackage[] = [
  {
    id: 'classic',
    name: 'الباقة الكلاسيكية',
    subtitle: 'عناية متكاملة للإطلالة اليومية',
    duration: '٤٥ دقيقة',
    ctaLabel: 'احجز الباقة الكلاسيكية',
    printOffset: 0,
    lines: [
      { key: 'classic-cut', label: 'قصّ شعر كلاسيكي وتنسيق دقيق', price: 35 },
      { key: 'wash-massage', label: 'غسيل وتدليك فروة الرأس', price: 15 },
      { key: 'beard-trim', label: 'تهذيب وتحديد اللحية', price: 15 },
      { key: 'styling', label: 'تصفيف نهائي بمنتجات فاخرة', price: 10 },
    ],
    total: 75,
  },
  {
    id: 'elite',
    name: 'باقة النخبة',
    subtitle: 'الأكثر طلباً · حلاقة وعناية متقدّمة',
    duration: '٧٠ دقيقة',
    featured: true,
    ctaLabel: 'احجز باقة النخبة',
    printOffset: 0.04,
    lines: [
      { key: 'elite-cut', label: 'قصّ وتدريج دقيق (سكين فيد)', price: 45 },
      { key: 'hot-towel', label: 'حلاقة بالموس والفوطة الساخنة', price: 25 },
      { key: 'beard-oil', label: 'رسم اللحية وتغذيتها بالزيت الدافئ', price: 20 },
      { key: 'charcoal-mask', label: 'قناع فحم وتنظيف عميق للبشرة', price: 15 },
      { key: 'steam-relax', label: 'بخار عطري وتدليك للكتفين', price: 10 },
    ],
    total: 115,
  },
  {
    id: 'royal',
    name: 'الباقة الملكية',
    subtitle: 'تجربة دار السادة الكاملة مع كبير الحلّاقين',
    duration: '٩٥ دقيقة',
    ctaLabel: 'احجز الباقة الملكية',
    printOffset: 0.12,
    lines: [
      { key: 'master-cut', label: 'قصّ مخصّص مع كبير الحلّاقين', price: 60 },
      { key: 'royal-shave', label: 'طقوس الحلاقة الملكية بالفوط الساخنة', price: 35 },
      { key: 'facial-care', label: 'جلسة عناية متكاملة للبشرة والبخار', price: 30 },
      { key: 'full-massage', label: 'تدليك استرخائي للرأس والرقبة', price: 25 },
      { key: 'oud-coffee', label: 'تعطير بالعود وضيافة قهوة مختصة', price: 15 },
    ],
    total: 165,
  },
];

export interface CustomServiceOption {
  key: string;
  label: string;
  category: string;
  durationMin: number;
  price: number;
}

export const CUSTOM_SESSION_SERVICES: CustomServiceOption[] = [
  { key: 'cut-classic', label: 'قصّ شعر كلاسيكي أو عصري', category: 'الشعر', durationMin: 30, price: 40 },
  { key: 'skin-fade', label: 'تدريج ناعم (سكين فيد)', category: 'الشعر', durationMin: 25, price: 35 },
  { key: 'beard-sculpt', label: 'نحت وتحديد اللحية بالزيت الدافئ', category: 'اللحية', durationMin: 20, price: 25 },
  { key: 'hot-towel-shave', label: 'حلاقة كاملة بالموس والفوطة الساخنة', category: 'اللحية', durationMin: 25, price: 30 },
  { key: 'steam-charcoal', label: 'تنظيف بشرة بالبخار وقناع الفحم', category: 'العناية', durationMin: 20, price: 25 },
  { key: 'gold-facial', label: 'قناع الذهب لترطيب ونضارة الوجه', category: 'العناية', durationMin: 20, price: 30 },
  { key: 'head-massage', label: 'تدليك استرخائي للرأس والرقبة', category: 'الاسترخاء', durationMin: 15, price: 20 },
  { key: 'eyebrow-tidy', label: 'ترتيب الحواجب والأذنين', category: 'التفاصيل', durationMin: 10, price: 10 },
];

export interface BookingAddon {
  key: string;
  label: string;
  price: number;
}

export const BOOKING_ADDONS: BookingAddon[] = [
  { key: 'eyebrow', label: 'ترتيب الحواجب والأذنين', price: 10 },
  { key: 'gold-mask', label: 'قناع الذهب لترطيب البشرة', price: 20 },
  { key: 'keratin-care', label: 'جلسة عناية وترطيب عميق للشعر', price: 25 },
];

export interface GuestReview {
  id: string;
  quote: string;
  author: string;
  role: string;
  packageUsed: string;
}

export const GUEST_REVIEWS: GuestReview[] = [
  {
    id: 'r1',
    quote:
      'من اللحظة التي تخطو فيها عبر الأبواب النحاسية تشعر أنك في عالم مختلف تماماً. دقّة الأستاذ فيصل في حلاقة الموس والفوطة الساخنة لا تُضاهى.',
    author: 'المهندس سلمان الحربي',
    role: 'مدير مشاريع هندسية · الرياض',
    packageUsed: 'الباقة الملكية',
  },
  {
    id: 'r2',
    quote:
      'جرّبت عشرات الصالونات، لكن دار السادة هي المكان الوحيد الذي يضبط التدرّج واللحية بهذا الاتزان والهدوء دون أي استعجال.',
    author: 'عبدالعزيز القحطاني',
    role: 'رائد أعمال',
    packageUsed: 'باقة النخبة',
  },
  {
    id: 'r3',
    quote:
      'أهديت والدي بطاقة الباقة الملكية في يوم ميلاده، وعاد وهو يتحدث عن جودة الضيافة ورائحة العود واهتمام الفريق بكل تفصيلة صغيرة.',
    author: 'الدكتور نواف السبيعي',
    role: 'استشاري جراحة',
    packageUsed: 'بطاقة إهداء ملكية',
  },
  {
    id: 'r4',
    quote:
      'مكان يليق بالرجل الذي يقدّر الحِرفة الأصلية. النظافة، الموسيقى الهادئة، القهوة المختصة، ودقّة المواعيد تجعلها زيارتي الثابتة كل أسبوعين.',
    author: 'بدر العليان',
    role: 'مستشار مالي',
    packageUsed: 'الباقة الكلاسيكية',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'f1',
    question: 'هل يتطلب الحضور إلى دار السادة حجزاً مسبقاً؟',
    answer:
      'نرحّب بالزيارات المباشرة عند توفر الكراسي، ولكننا نوصي بالحجز المسبق عبر الموقع لضمان اختيار الحلّاق المفضّل لديك وتجهيز جلستك دون أي انتظار.',
  },
  {
    id: 'f2',
    question: 'ما هي المنتجات والزيوت المستخدمة أثناء الجلسات؟',
    answer:
      'نستخدم حصرياً منتجات عناية طبيعية فاخرة خالية من المواد القاسية، مع زيوت لحية طبيعية بنفحات العود وخشب الصندل وفوط قطن مصري معقّمة حرارياً لكل ضيف.',
  },
  {
    id: 'f3',
    question: 'كيف تعمل بطاقة إهداء دار السادة؟',
    answer:
      'يمكنك تخصيص بطاقة الإهداء باسم الشخص المهدى إليه واختيار الباقة المناسبة من قسم بطاقات الإهداء، وتُسلّم كدعوة رقمية فاخرة أو بطاقة ورقية مذهّبة صالحة لمدة ٦ أشهر.',
  },
  {
    id: 'f4',
    question: 'هل يمكنني تعديل أو إلغاء موعدي بعد التأكيد؟',
    answer:
      'بكل سهولة، يمكنك تعديل أو إلغاء موعدك قبل ساعتين على الأقل من وقت الجلسة دون أي رسوم، كما يتيح لك الموقع مراجعة تفاصيل حجزك المؤكد في أي وقت.',
  },
  {
    id: 'f5',
    question: 'هل تتوفر مواقف سيارات خاصة لضيوف الدار؟',
    answer:
      'نعم، تتوفر مواقف مجانية مخصّصة أمام بوابة دار السادة مباشرة، بالإضافة إلى خدمة صفّ السيارات خلال ساعات الذروة المسائية وعطلة نهاية الأسبوع.',
  },
];

export interface SavedBooking {
  id: string;
  packageId: string;
  packageName: string;
  barberName?: string;
  addons: string[];
  totalPrice: number;
  date: string;
  time: string;
  customerName: string;
  phone: string;
  notes?: string;
  createdAt: string;
}
