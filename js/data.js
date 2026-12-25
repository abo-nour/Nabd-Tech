/**
 * =========================================================================
 * ملف بيانات متجر "نبض تك" — عدّل هذا الملف فقط لتغيير الاسم، الرقم،
 * الأسعار، مناطق التوصيل، المنتجات، أو التطبيقات.
 * =========================================================================
 */
window.SITE_DATA = {
  settings: {
    brandName: "نبض تك",
    tagline: "أدوات ذكية · تطبيقات · توصيل",
    // اترك الرقم فارغاً حالياً — عند الجاهزية ضعه بصيغة دولية بدون + أو فراغات (مثال: 96181000000)
    whatsappNumber: "",
    whatsappDisplay: "",
    currencySymbol: "$",
    freeDeliveryThreshold: 50
  },

  deliveryZones: [
    { id: "beirut", label: "بيروت وضواحيها", eta: "خلال 24 ساعة", fee: 3 },
    { id: "mount-lebanon", label: "جبل لبنان (كسروان، المتن، الشوف، عاليه)", eta: "1 – 2 يوم عمل", fee: 4 },
    { id: "north", label: "الشمال (طرابلس، البترون، جبيل)", eta: "1 – 3 أيام عمل", fee: 5 },
    { id: "south", label: "الجنوب (صيدا، صور، النبطية)", eta: "1 – 3 أيام عمل", fee: 5 },
    { id: "bekaa", label: "البقاع (زحلة، شتورا، بعلبك)", eta: "2 – 3 أيام عمل", fee: 5 }
  ],

  paymentMethods: [
    {
      id: "cod",
      label: "نقداً عند الاستلام ($)",
      shortLabel: "نقداً عند الاستلام",
      note: "بتدفع المبلغ نقداً بالدولار للمندوب بعد فحص الطلبية."
    },
    {
      id: "evo",
      label: "محفظة إيفو (Evo)",
      shortLabel: "محفظة إيفو",
      note: "عند تأكيد الطلب عبر واتساب منبعتلك تفاصيل/رقم التحويل عبر محفظة إيفو لتأكيد الحجز."
    },
    {
      id: "visa",
      label: "بطاقة فيزا (Visa)",
      shortLabel: "بطاقة فيزا",
      note: "لا نطلب بيانات بطاقتك داخل الموقع لحمايتك. مننسّق معك رابط دفع آمن أو ماكينة POS عند الاستلام حسب التوفر."
    }
  ],

  productCategories: [
    { id: "all", label: "الكل" },
    { id: "power", label: "طاقة وراوتر" },
    { id: "chargers", label: "شواحن وكابلات" },
    { id: "audio-watch", label: "ساعات وسماعات" }
  ],

  products: [
    {
      id: "mini-ups-router",
      title: "بطارية راوتر Mini UPS — 10400mAh",
      category: "power",
      categoryLabel: "طاقة وراوتر",
      price: 29,
      oldPrice: 36,
      badge: "الأكثر طلباً",
      badgeType: "sale",
      image: "images/product_mini_ups.jpg",
      summary: "تُبقي الإنترنت شغالاً بدون انقطاع حتى 6–8 ساعات عند قطع الكهرباء، متوافقة مع أغلب الراوترات.",
      specs: [
        "سعة بطارية ليثيوم 10400mAh عالية التحمل",
        "مخارج متعددة 5V / 9V / 12V تناسب الراوتر والفايبر",
        "حماية ذكية من ارتفاع الفولتاج والتيار الزائد",
        "مؤشرات LED واضحة لنسبة الشحن"
      ],
      warranty: "كفالة فحص واستبدال لمدة 3 أشهر",
      popularScore: 100,
      isNew: false
    },
    {
      id: "gan-charger-65w",
      title: "شاحن سريع GaN بقوة 65W (3 منافذ)",
      category: "chargers",
      categoryLabel: "شواحن وكابلات",
      price: 24,
      oldPrice: 30,
      badge: "عرض خاص",
      badgeType: "sale",
      image: "images/product_gan_charger.jpg",
      summary: "يشحن الموبايل، التابلت، واللابتوب معاً بحجم صغير جداً وحرارة منخفضة مع كابل USB-C.",
      specs: [
        "قدرة إجمالية 65W بتقنية GaN الموفّرة للحرارة",
        "منفذان USB-C للشحن السريع + منفذ USB-A",
        "يتعرّف تلقائياً على قدرة الجهاز لحماية البطارية",
        "يشمل كابل مجدول USB-C عالي المتانة"
      ],
      warranty: "كفالة استبدال لمدة شهرين",
      popularScore: 95,
      isNew: true
    },
    {
      id: "powerbank-20k",
      title: "باور بانك 20000mAh بشاشة رقمية",
      category: "power",
      categoryLabel: "طاقة وراوتر",
      price: 22,
      oldPrice: null,
      badge: "جديد",
      badgeType: "new",
      image: "images/product_powerbank.jpg",
      summary: "يشحن هاتفك من 3 إلى 4 مرات بسهولة، هيكل أنيق ومضاد للخدش مع شاشة دقيقة لنسبة البطارية.",
      specs: [
        "سعة حقيقية 20000mAh مع شحن سريع PD 20W",
        "شاشة رقمية LED تعرض النسبة بدقة",
        "منفذ USB-C للشحن والإدخال + منفذ USB-A",
        "تصميم نحيف سهل الحمل في الجيب أو الحقيبة"
      ],
      warranty: "كفالة فحص واستبدال لمدة شهرين",
      popularScore: 92,
      isNew: true
    },
    {
      id: "wireless-earbuds-pro",
      title: "سماعات لاسلكية بعزل ضوضاء ANC",
      category: "audio-watch",
      categoryLabel: "ساعات وسماعات",
      price: 26,
      oldPrice: 34,
      badge: "توفير $8",
      badgeType: "sale",
      image: "images/product_earbuds.jpg",
      summary: "صوت نقي مع Bass واضح، مايكروفون ممتاز للمكالمات، وبطارية تدوم حتى 24 ساعة مع العلبة.",
      specs: [
        "اتصال Bluetooth 5.3 ثابت وسريع",
        "عزل ضوضاء نشط للمكالمات والاستماع",
        "مقاومة لرذاذ الماء والتعرّق (مناسبة للرياضة)",
        "علبة شحن أنيقة بمنفذ Type-C"
      ],
      warranty: "فحص عند الاستلام + استبدال 48 ساعة",
      popularScore: 90,
      isNew: false
    },
    {
      id: "smartwatch-titanium",
      title: "ساعة ذكية بإطار معدني ومكالمات",
      category: "audio-watch",
      categoryLabel: "ساعات وسماعات",
      price: 35,
      oldPrice: 42,
      badge: "مختارة",
      badgeType: "new",
      image: "images/product_smartwatch.jpg",
      summary: "شاشة عالية الوضوح، الرد على المكالمات، إشعارات واتساب، وتتبع النشاط والنبض اليومي.",
      specs: [
        "هيكل معدني أنيق مع سوار سيليكون مريح",
        "تدعم اللغة العربية بالكامل في الإشعارات",
        "مقاومة للماء في الاستخدام اليومي",
        "بطارية تدوم 4 – 6 أيام حسب الاستخدام"
      ],
      warranty: "كفالة استبدال لمدة شهرين",
      popularScore: 88,
      isNew: true
    },
    {
      id: "braided-usbc-cable",
      title: "كابل شحن سريع مجدول USB-C (متران)",
      category: "chargers",
      categoryLabel: "شواحن وكابلات",
      price: 8,
      oldPrice: 12,
      badge: "سعر مميز",
      badgeType: "new",
      image: "images/product_cable.jpg",
      summary: "كابل متين ضد القطع والالتواء يدعم الشحن السريع ونقل البيانات حتى 100W بطول عملي 2 متر.",
      specs: [
        "غلاف نايلون مجدول يتحمل آلاف الانحناءات",
        "يدعم الشحن السريع حتى 100W PD",
        "رؤوس ألمنيوم مقواة ومقاومة للحرارة",
        "متوافق مع أندرويد، آيفون 15/16، واللابتوب"
      ],
      warranty: "استبدال فوري عند أي عطل خلال 30 يوماً",
      popularScore: 85,
      isNew: false
    }
  ],

  appCategories: [
    { id: "all", label: "الكل" },
    { id: "productivity", label: "إنتاجية" },
    { id: "utilities", label: "أدوات يومية" },
    { id: "design", label: "تصميم ومحتوى" }
  ],

  apps: [
    {
      id: "local-send",
      name: "LocalSend — نقل ملفات بدون إنترنت",
      category: "utilities",
      categoryLabel: "أدوات يومية",
      platform: "أندرويد · آيفون · ويندوز",
      color: "#0f766e",
      initials: "LS",
      description: "أفضل بديل مجاني لإرسال الصور والفيديوهات بين الموبايل والكمبيوتر بسرعة عبر الواي فاي بدون أسلاك.",
      steps: [
        "نزّل التطبيق على جهازيك (الموبايل والكمبيوتر) من المتجر الرسمي.",
        "تأكد أن الجهازين متصلان بنفس شبكة الواي فاي.",
        "اختر الملفات واضغط إرسال لتصل بجودتها الأصلية بدون ضغط."
      ],
      url: "https://localsend.org/",
      ctaLabel: "الموقع الرسمي المجاني"
    },
    {
      id: "capcut-guide",
      name: "CapCut — مونتاج فيديوهات Reels وTikTok",
      category: "design",
      categoryLabel: "تصميم ومحتوى",
      platform: "أندرويد · آيفون · ويب",
      color: "#1e293b",
      initials: "CC",
      description: "لتجهيز فيديوهات منتجات سريعة وجذابة للمتجر، مع نصوص عربية وقوالب جاهزة خلال دقائق.",
      steps: [
        "صوّر المنتج بإضاءة نهار واضحة لمدة 10 إلى 15 ثانية.",
        "استخدم القص السريع وأضف السعر بالدولار وميزة التوصيل.",
        "صدّر الفيديو بدقة 1080p وانشره على Reels وTikTok مع رابط متجرك."
      ],
      url: "https://www.capcut.com/",
      ctaLabel: "افتح الموقع الرسمي"
    },
    {
      id: "google-keep",
      name: "Google Keep — تنظيم الطلبات والملاحظات",
      category: "productivity",
      categoryLabel: "إنتاجية",
      platform: "أندرويد · آيفون · ويب",
      color: "#b45309",
      initials: "GK",
      description: "طريقة مجانية وسريعة لتسجيل طلبات الزبائن، أرقام الموردين، وقائمة الأغراض الناقصة ومزامنتها بإيميلك.",
      steps: [
        "اعمل ملاحظة مخصصة باسم (طلبات اليوم) مع مربعات اختيار.",
        "أضف اسم الزبون، المنطقة، والمبلغ بالدولار.",
        "علّم علامة صح على كل طلب يتم تسليمه لشركة الديليفري."
      ],
      url: "https://keep.google.com/",
      ctaLabel: "افتح Google Keep"
    },
    {
      id: "snapseed",
      name: "Snapseed — تحسين صور المنتجات مجاناً",
      category: "design",
      categoryLabel: "تصميم ومحتوى",
      platform: "أندرويد · آيفون",
      color: "#047857",
      initials: "SN",
      description: "تطبيق من Google بدون إعلانات أو علامات مائية لتوضيح الإضاءة والألوان قبل رفع صور المنتجات للمتجر.",
      steps: [
        "افتح صورة المنتج ثم اختر أداة Tune Image.",
        "ارفع السطوع والتباين بشكل خفيف لتحصل على خلفية نظيفة.",
        "احفظ الصورة بجودة عالية وارفعها مباشرة على المتجر أو إنستغرام."
      ],
      url: "https://play.google.com/store/apps/details?id=com.niksoftware.snapseed",
      ctaLabel: "صفحة Google Play الرسمية"
    },
    {
      id: "speedtest-net",
      name: "Speedtest — فحص سرعة الإنترنت والراوتر",
      category: "utilities",
      categoryLabel: "أدوات يومية",
      platform: "أندرويد · آيفون · ويب",
      color: "#0369a1",
      initials: "ST",
      description: "يساعدك تختار أفضل مكان لوضع الراوتر في البيت وفحص ثبات السرعة عند التبديل لبطارية Mini UPS.",
      steps: [
        "شغّل الفحص وأنت قريب من الراوتر لتعرف السرعة الأساسية.",
        "أعد الفحص في الغرفة الأبعد لتحديد أماكن ضعف الإشارة.",
        "في حال وجود تقطيع، جرّب تغيير قناة الواي فاي أو مكان الراوتر."
      ],
      url: "https://www.speedtest.net/",
      ctaLabel: "افحص السرعة الآن"
    },
    {
      id: "whatsapp-business",
      name: "WhatsApp Business — إدارة طلبات المتجر",
      category: "productivity",
      categoryLabel: "إنتاجية",
      platform: "أندرويد · آيفون",
      color: "#128c7e",
      initials: "WB",
      description: "أساسي لكل صاحب متجر: رسائل ترحيب تلقائية، ردود سريعة لأسعار التوصيل، وكتالوج منتجات داخل الواتساب.",
      steps: [
        "فعّل رسالة الترحيب لتوضيح أوقات العمل والدفع عند الاستلام.",
        "جهّز ردوداً سريعة لـ (تعرفة التوصيل) و(الموقع والضمان).",
        "اربط رقمك في إعدادات هذا الموقع لتصلك الطلبيات مرتبة تلقائياً."
      ],
      url: "https://business.whatsapp.com/",
      ctaLabel: "معلومات WhatsApp Business"
    }
  ]
};
