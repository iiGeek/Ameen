export type Locale = "ar" | "en";
export const LOCALES: Locale[] = ["ar", "en"];

export const CATEGORIES = [
  "healing",
  "provision",
  "study",
  "family",
  "relief",
  "mercy",
  "guidance",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];

/** Plural forms. Arabic uses all six CLDR categories; English uses one/other. */
type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

const ar = {
  loading: "جارٍ التحميل…",
  meta: {
    title: "آمين · ادعُ لغريب عند كل غروب",
    description:
      "اكتب دعاءك، فيدعو لك غرباء حول العالم قُرب الغروب. وادعُ أنت لغيرك، فيقول الملَك: ولك بمثل.",
  },
  brand: { name: "آمين", other: "Ameen" },
  nav: { home: "الرئيسية", pray: "ادعُ", ask: "اطلب", mine: "أَدْعِيَتِي", about: "عَنْ آمِين", lang: "English", skip: "تخطَّ إلى المحتوى" },
  home: {
    title: "ادعُ لغريبٍ\nعند كلّ غروب",
    sub: "اقرأ طلبَ شخصٍ لا تعرفه، وادعُ له بظَهر الغيب.",
    pray: "ابدأ الدعاء",
    ask: "اطلب دعاءً",
    maghribNow: "يُؤذَّن المغرب الآن في",
    maghribSoon: "المغرب القادم في",
    statPrayers: "دعوة في آخر ٢٤ ساعة",
    statCountries: "دولة تدعو",
    statWaiting: "دعاء ينتظرك",
    howTitle: "كيف يعمل آمين",
    how: [
      { t: "اكتب دعاءك", d: "سطر واحد، وبلا اسم إن شئت. لا حساب ولا تسجيل." },
      { t: "يسافر مع الغروب", d: "يظهر طلبك لمن يفتح قائمة الدعاء، ونُقدّم الطلبات الأقلّ حظًّا من الدعوات." },
      { t: "وتدعو أنت لغيرك", d: "اضغط مطولًا وادعُ لغريب، فيقول الملَك: ولك بمثل." },
    ],
    hadithIntro: "قَالَ رَسُولُ اللَّهِ ﷺ",
    hadith: "«دَعْوَةُ الْمَرْءِ الْمُسْلِمِ لِأَخِيهِ بِظَهْرِ الْغَيْبِ مُسْتَجَابَةٌ، عِنْدَ رَأْسِهِ مَلَكٌ مُوَكَّلٌ، كُلَّمَا دَعَا لِأَخِيهِ بِخَيْرٍ قَالَ الْمَلَكُ الْمُوَكَّلُ بِهِ: آمِينَ، وَلَكَ بِمِثْلٍ»",
    hadithRef: "صَحِيحُ مُسْلِمٍ · ٢٧٣٣",
    waveTitle: "الغروب لا يتوقف",
    waveBody:
      "في كل دقيقة تغرب الشمس على مدينة ما، فيصلّي أهلها المغرب ويفطر صائموها. آمين يجعل هذه اللحظة جسرًا: ادعُ لغيرك حين تغرب الشمس عندك.",
    footer: "صُنع بحب لهاكاثون BuildGood رمضان ٢٠٢٦",
    pathTitle: "الغروب يصل تاليًا إلى",
    scrub: "حرّك لترى موجة اليوم",
    scrubNow: "الآن",
    phaseNow: "الآن وقت الغروب في مدينتك",
    phaseSoon: "بقي على الغروب {time}",
    phaseBefore: "بقي على الغروب {time}",
    phaseAfter: "غربت الشمس في مدينتك",
    onboardTitle: "آمين",
    onboardBody:
      "قال النبي ﷺ: ما من عبدٍ مسلمٍ يدعو لأخيه بظهر الغيب إلا قال الملَك: ولك بمثل. هنا تدعو لغرباء عند الغروب، وهم يدعون لك.",
    onboardCta: "يلا نبدأ",
    titleRamadan: "ادعُ لغريبٍ\nعند كلّ إفطار",
    subRamadan: "خُصَّ أَحَدًا لَا تَعْرِفُهُ بِدَعْوَةٍ عِنْدَ إِفْطَارِكَ.",
  },
  sky: { aria: "سماء الغروب. الشمس على الأفق، فوق المدن التي يؤذَّن فيها المغرب الآن." },
  cat: {
    healing: "شفاء",
    provision: "رزق",
    study: "دراسة",
    family: "عائلة وزواج",
    relief: "همّ وكرب",
    mercy: "رحمة لمن رحل",
    guidance: "هداية",
    other: "أخرى",
  } satisfies Record<Category, string>,
  card: {
    stranger: "غريب",
    general: "دعاء للأمة",
    from: "من",
    quran: "من القرآن الكريم",
    play: "استمع للآية",
    pause: "إيقاف",
    prayers: { zero: "لا دعوات بعد", one: "دعوة واحدة", two: "دعوتان", few: "{n} دعوات", many: "{n} دعوة", other: "{n} دعوة" } as Plural,
  },
  pray: {
    title: "ادعُ لهم",
    progress: "{i} من {n}",
    hold: "اضغط مطولًا وادعُ",
    holding: "يرتفع دعاؤك…",
    ameen: "آمين",
    ameenSub: "ولك بمثل",
    skip: "التالي",
    report: "إبلاغ",
    loading: "نجهّز لك الأدعية…",
    error: "تعذّر تحميل الأدعية. تحقق من الاتصال وحاول مرة أخرى.",
    retry: "حاول مرة أخرى",
    doneTitle: { zero: "لم تدعُ لأحد بعد", one: "دعوتَ اليوم لغريبٍ واحد", two: "دعوتَ اليوم لغريبَين", few: "دعوتَ اليوم لـ{n} غرباء", many: "دعوتَ اليوم لـ{n} غريبًا", other: "دعوتَ اليوم لـ{n} غريب" } as Plural,
    doneSub: "والملَك يقول لك عن كل دعوة: ولك بمثل.",
    emptyTitle: "دعوتَ لكل من ينتظر الآن",
    emptySub: "تعال عند المغرب القادم، ستجد أدعية جديدة.",
    askToo: "اطلب دعاءً لنفسك",
    home: "إلى الرئيسية",
    reportTitle: "الإبلاغ عن هذا الدعاء",
    reportReasons: { inappropriate: "محتوى غير لائق", spam: "إعلان أو تكرار", personal_info: "معلومات شخصية", other: "سبب آخر" },
    reportSent: "شكرًا، وصلنا البلاغ. يُخفى الدعاء بعد ثلاثة بلاغات.",
    cancel: "إلغاء",
    holdHint: "استمر بالضغط",
    tap: "دعيت له",
    tapHint: "بديل لمن لا يستطيع الضغط المطول",
  },
  ask: {
    title: "اطلب دعاءً",
    sub: "سيظهر طلبك للآخرين. يمكنك ترك اسمك فارغًا.",
    placeholder: "اللهم اشفِ والدي وارفع عنه الألم…",
    category: "عن ماذا دعاؤك؟",
    name: "اسمك الأول",
    optional: "اختياري",
    namePlaceholder: "مثلًا: سارة",
    place: "سيظهر مكانك تقريبيًا: {place}. لا نحفظ موقعك الدقيق أبدًا.",
    placeUnknown: "لن يظهر أي مكان مع دعائك.",
    rules: "بلا أرقام هواتف أو روابط أو أسماء كاملة.",
    submit: "أرسل دعائي مع الغروب",
    sending: "يُرسل…",
    count: "{n} / ٢٨٠",
    change: "غيّر المدينة",
    search: "ابحث عن مدينة",
  },
  dua: {
    sentTitle: "أُرسل دعاؤك مع الغروب",
    sentSub: "طلبك متاح الآن. تغرب الشمس في {city} بعد {time}.",
    sentSubNow: "طلبك متاح الآن، وهذا وقت الغروب في {city}.",
    prayersLabel: "دعوة حتى الآن",
    countries: { zero: "لم تصل لأي دولة بعد", one: "من دولة واحدة", two: "من دولتين", few: "من {n} دول", many: "من {n} دولة", other: "من {n} دولة" } as Plural,
    atMaghrib: "{n} منها قُرب الغروب",
    wave: "دعا لك الناس من",
    waveEmpty: "لم يدعُ أحد بعد. الغروب القادم في {city} بعد {time}.",
    share: "شارك دعاءك",
    shareText: "ادعُ لي في آمين، عند غروب شمسك",
    saveCard: "احفظ بطاقة المشاركة",
    copied: "نُسخ الرابط",
    answer: "استُجيب دعائي",
    answerConfirm: "هل استُجيب دعاؤك؟ سنعرض «الحمد لله» لكل من دعا لك.",
    answered: "استُجيب · الحمد لله",
    delete: "احذف الدعاء",
    deleteConfirm: "سيُحذف الدعاء نهائيًا ولن يظهر لأحد.",
    confirm: "تأكيد",
    cancel: "إلغاء",
    prayed: "دعوتَ لهذا الدعاء · ولك بمثل",
    prayFor: "ادعُ لصاحب هذا الدعاء",
    notFound: "هذا الدعاء غير متاح. ربما حذفه صاحبه.",
    hidden: "هذا الدعاء مخفي بعد بلاغات، ولا يراه غيرك.",
    deviceNote: "دعاؤك مرتبط بهذا الجهاز فقط، فلا حساب ولا اسم مستخدم.",
    alhamdulillah: "الحمد لله",
  },
  mine: {
    title: "أَدْعِيَتِي",
    asked: "طلبتُها",
    prayed: "دعوتُ لها",
    emptyAsked: "لم تطلب دعاءً بعد.",
    emptyPrayed: "لم تدعُ لأحد بعد.",
    note: "محفوظة على هذا الجهاز فقط.",
    todayPrayed: "دعوت اليوم",
  },
  about: {
    title: "عَنْ آمِين",
    lead: "آمِين مِسَاحَةٌ صَغِيرَةٌ لِدُعَاءِ الْغَيْبِ: تَكْتُبُ مَا يُثْقِلُ قَلْبَكَ، فَيَدْعُو لَكَ غُرَبَاءُ وَقْتَ الْمَغْرِبِ، وَتَدْعُو أَنْتَ لِغَيْرِكَ.",
    sections: [
      { t: "الْفِكْرَةُ", d: "نَبْحَثُ عَمَّنْ يَدْعُو لَنَا، وَالنَّبِيُّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ أَخْبَرَنَا أَنَّ دُعَاءَ الْأَخِ لِأَخِيهِ بِظَهْرِ الْغَيْبِ مُسْتَجَابٌ، وَأَنَّ الْمَلَكَ يَقُولُ لَهُ: وَلَكَ بِمِثْلٍ. فَبَنَيْنَا مَكَانًا يَلْتَقِي فِيهِ مَنْ يَحْتَاجُ دُعَاءً بِمَنْ يُرِيدُ أَنْ يَدْعُوَ." },
      { t: "كيف تعمل الخريطة؟", d: "يُبيّن الخطّ الذهبيّ أين تغرب الشمس الآن. والنقاط المضيئة مواضع مدنٍ على الخريطة. يمكنك الدعاء في أيّ وقت، ونُقدّم طلبات من تلقّوا دعوات أقلّ. وفي صفحة طلبك ترى كم دعوةً سُجّلت قرب الغروب بالتوقيت المحليّ لمن دعا لك." },
      { t: "الْخُصُوصِيَّةُ", d: "لَا حِسَابَاتِ وَلَا بَرِيدَ وَلَا رَقْمَ هَاتِفٍ. يَرْتَبِطُ دُعَاؤُكَ بِمِفْتَاحٍ عَشْوَائِيٍّ فِي جِهَازِكَ، وَلَا نَحْفَظُ إِلَّا بَصْمَتَهُ الْمُشَفَّرَةَ. نَعْرِضُ مَدِينَتَكَ تَقْرِيبِيًّا فَقَطْ، وَنُخْفِي أَيَّ دُعَاءٍ يَصِلُهُ ثَلَاثَةُ بَلَاغَاتٍ." },
      { t: "قَوَاعِدُ بَسِيطَةٌ", d: "اُكْتُبْ بِلُغَةٍ طَيِّبَةٍ، وَلَا تَضَعْ أَرْقَامًا أَوْ رَوَابِطَ أَوْ أَسْمَاءً كَامِلَةً. يُرْفَضُ تِلْقَائِيًّا الْكَلَامُ الْبَذِيءُ وَوَسَائِلُ الِاتِّصَالِ." },
    ],
    sources: "الْمَصَادِرُ",
    sourcesBody: "نَصُّ الْقُرْآنِ الْكَرِيمِ مِنْ مَوْسُوعَةِ الْقُرْآنِ الْكَرِيمِ (QuranEnc) بِرَسْمِ الْمُصْحَفِ، وَالتَّرْجَمَةُ الْإِنْجِلِيزِيَّةُ لِصَحِيح إِنْتَرْنَاشُونَال، وَالتِّلَاوَةُ بِصَوْتِ الشَّيْخِ مِشَارِي الْعَفَاسِيِّ عَبْرَ Quran.com. الْحَدِيثُ مِنْ صَحِيحِ مُسْلِمٍ (٢٧٣٣).",
    open: "الْكُودُ مَفْتُوحُ الْمَصْدَرِ بِرُخْصَةِ MIT.",
    builtFor: "بُنِيَ لِهَاكَاثُون BuildGood رَمَضَانَ ٢٠٢٦.",
  },
  errors: {
    too_short: "اكتب دعاءك بكلمات أكثر قليلًا.",
    too_long: "الدعاء أطول من ٢٨٠ حرفًا.",
    name_too_long: "الاسم طويل، اكتب اسمك الأول فقط.",
    blocked: "في الدعاء كلمة لا تناسب هذا المكان. أعد صياغته من فضلك.",
    contact: "احذف أرقام الهواتف والروابط والحسابات من الدعاء.",
    rate_limited: "وصلت للحد المسموح لهذا اليوم. جرّب لاحقًا.",
    already_prayed: "دعوتَ لهذا الدعاء من قبل.",
    own_dua: "هذا دعاؤك. شاركه ليدعو لك غيرك.",
    not_found: "هذا الدعاء لم يعد متاحًا.",
    network: "تعذّر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.",
  },
  notFound: { title: "غربت هذه الصفحة", sub: "الرابط غير صحيح أو لم يعد موجودًا.", home: "إلى الرئيسية" },
  error: { title: "حدث خطأ غير متوقع", retry: "حاول مرة أخرى" },
  time: { now: "الآن" },
};

export type Dict = typeof ar;

const en: Dict = {
  loading: "Loading…",
  meta: {
    title: "Ameen · Pray for a stranger at every sunset",
    description:
      "Write your dua and strangers around the world pray for you at maghrib. Pray for someone else, and the angel says: and for you the same.",
  },
  brand: { name: "Ameen", other: "آمين" },
  nav: { home: "Home", pray: "Pray", ask: "Ask", mine: "My duas", about: "About", lang: "عربي", skip: "Skip to content" },
  home: {
    title: "Pray for a stranger\nat every sunset",
    sub: "Read someone’s request and pray for them in private.",
    pray: "Start praying",
    ask: "Ask for a dua",
    maghribNow: "Maghrib is now in",
    maghribSoon: "Next maghrib in",
    statPrayers: "prayers in the last 24 hours",
    statCountries: "countries praying",
    statWaiting: "duas waiting for you",
    howTitle: "How Ameen works",
    how: [
      { t: "Write your dua", d: "One line, without your name if you like. No account, no sign-up." },
      { t: "It travels with the sunset", d: "Requests with fewer prayers appear first." },
      { t: "You pray for others", d: "Hold to pray for a stranger, and the angel says: and for you the same." },
    ],
    hadithIntro: "The Prophet Muhammad (peace be upon him) said",
    hadith:
      "The supplication of a Muslim for his brother in his absence is answered. At his head is an angel, and every time he prays for good for his brother, the angel says: Ameen, and for you the same.",
    hadithRef: "Sahih Muslim 2733",
    waveTitle: "The sunset never stops",
    waveBody:
      "Every minute the sun sets on some city, and its people pray maghrib and break their fast. Ameen turns that moment into a bridge: pause at your sunset to pray for someone else.",
    footer: "Made with love for the BuildGood Ramadan Buildathon 2026",
    pathTitle: "The sunset reaches next",
    scrub: "Drag to watch today's wave",
    scrubNow: "Now",
    phaseNow: "It’s around sunset where you are",
    phaseSoon: "Your maghrib in {time}",
    phaseBefore: "Your sunset in {time}",
    phaseAfter: "The sun has set where you are",
    onboardTitle: "Ameen",
    onboardBody:
      "The Prophet ﷺ said that whoever prays for his brother in his absence, an angel says: and for you the same. Here you pray for strangers at sunset, and they pray for you.",
    onboardCta: "Let's begin",
    titleRamadan: "Pray for a stranger\nat every iftar",
    subRamadan: "Remember someone you’ve never met as you break your fast.",
  },
  sky: { aria: "A sunset sky. The sun sits on the horizon, over the cities where it is maghrib now." },
  cat: {
    healing: "Healing",
    provision: "Provision",
    study: "Studies",
    family: "Family",
    relief: "Hardship",
    mercy: "For the departed",
    guidance: "Guidance",
    other: "Other",
  },
  card: {
    stranger: "A stranger",
    general: "For the ummah",
    from: "from",
    quran: "From the Quran",
    play: "Listen",
    pause: "Pause",
    prayers: { zero: "No prayers yet", one: "1 prayer", other: "{n} prayers" },
  },
  pray: {
    title: "Pray for them",
    progress: "{i} of {n}",
    hold: "Hold to pray",
    holding: "Lifting your prayer…",
    ameen: "Ameen",
    ameenSub: "and for you the same",
    skip: "Skip",
    report: "Report",
    loading: "Gathering duas for you…",
    error: "Couldn't load duas. Check your connection and try again.",
    retry: "Try again",
    doneTitle: { zero: "You haven't prayed yet", one: "You prayed for 1 stranger today", other: "You prayed for {n} strangers today" },
    doneSub: "And for every one, the angel says to you: and for you the same.",
    emptyTitle: "You've prayed for everyone waiting",
    emptySub: "Come back at the next maghrib for new duas.",
    askToo: "Ask for a dua yourself",
    home: "Back home",
    reportTitle: "Report this dua",
    reportReasons: { inappropriate: "Inappropriate", spam: "Spam or repeated", personal_info: "Personal information", other: "Something else" },
    reportSent: "Thanks, we got it. A dua is hidden after three reports.",
    cancel: "Cancel",
    holdHint: "Keep holding",
    tap: "I've prayed",
    tapHint: "For anyone who can't hold the button",
  },
  ask: {
    title: "Ask for a dua",
    sub: "Your request will be public. You can leave your name blank.",
    placeholder: "Please pray that my father recovers…",
    category: "What is it about?",
    name: "First name",
    optional: "optional",
    namePlaceholder: "e.g. Sara",
    place: "Your place shows roughly: {place}. We never store your exact location.",
    placeUnknown: "No place will be shown with your dua.",
    rules: "No phone numbers, links or full names.",
    submit: "Send my dua with the sunset",
    sending: "Sending…",
    count: "{n} / 280",
    change: "Change city",
    search: "Search for a city",
  },
  dua: {
    sentTitle: "Your dua is on its way",
    sentSub: "Your request is live. Sunset in {city} is in {time}.",
    sentSubNow: "Your request is live. It’s around sunset in {city} now.",
    prayersLabel: "prayers so far",
    countries: { zero: "No countries yet", one: "from 1 country", other: "from {n} countries" },
    atMaghrib: "{n} near local sunset",
    wave: "People prayed for you from",
    waveEmpty: "No one has prayed yet. Next sunset: {city} in {time}.",
    share: "Share your dua",
    shareText: "Pray for me on Ameen, at your sunset",
    saveCard: "Save a share card",
    copied: "Link copied",
    answer: "My dua was answered",
    answerConfirm: "Was your dua answered? Everyone who prayed for you will see “Alhamdulillah”.",
    answered: "Answered · Alhamdulillah",
    delete: "Delete dua",
    deleteConfirm: "Your dua will be removed for good and no one will see it.",
    confirm: "Confirm",
    cancel: "Cancel",
    prayed: "You prayed for this · and for you the same",
    prayFor: "Pray for whoever wrote this",
    notFound: "This dua isn't available. Its owner may have deleted it.",
    hidden: "This dua is hidden after reports. Only you can see it.",
    deviceNote: "Your dua is tied to this device only. No account, no username.",
    alhamdulillah: "Alhamdulillah",
  },
  mine: {
    title: "My duas",
    asked: "Asked",
    prayed: "Prayed for",
    emptyAsked: "You haven't asked for a dua yet.",
    emptyPrayed: "You haven't prayed for anyone yet.",
    note: "Saved on this device only.",
    todayPrayed: "Prayed today",
  },
  about: {
    title: "About Ameen",
    lead: "Ameen is a small place for praying in someone's absence: you write what weighs on your heart, strangers pray for you at maghrib, and you pray for others.",
    sections: [
      { t: "The idea", d: "We all look for someone to pray for us. The Prophet, peace be upon him, told us that a prayer for a brother in his absence is answered, and that an angel says: and for you the same. So we built a place where people who need a prayer meet people who want to pray." },
      { t: "How the map works", d: "The golden line follows sunset. The lights mark cities. You can pray at any time. We prioritize requests with fewer prayers and show you how many people marked a prayer near their own local sunset." },
      { t: "Privacy", d: "No accounts, no email, no phone number. Your dua is tied to a random key on your device and we keep only its encrypted fingerprint. We show your city roughly, and hide any dua that gets three reports." },
      { t: "Simple rules", d: "Write kindly, and leave out numbers, links and full names. Profanity and contact details are rejected automatically." },
    ],
    sources: "Sources",
    sourcesBody: "Quran text in Uthmani script from QuranEnc (The Noble Quran Encyclopedia), English translation by Saheeh International, recitation by Mishary Alafasy via Quran.com. Hadith from Sahih Muslim (2733).",
    open: "Open source under the MIT license.",
    builtFor: "Built for the BuildGood Ramadan Buildathon 2026.",
  },
  errors: {
    too_short: "Add a few more words to your dua.",
    too_long: "Your dua is longer than 280 characters.",
    name_too_long: "That name is long. Your first name is enough.",
    blocked: "Something in your dua doesn't fit here. Please reword it.",
    contact: "Please remove phone numbers, links and handles from your dua.",
    rate_limited: "You've reached today's limit. Please try later.",
    already_prayed: "You've already prayed for this dua.",
    own_dua: "This is your dua. Share it so others can pray for you.",
    not_found: "This dua is no longer available.",
    network: "Couldn't connect. Check your internet and try again.",
  },
  notFound: { title: "This page has set", sub: "The link is wrong or no longer exists.", home: "Back home" },
  error: { title: "Something went wrong", retry: "Try again" },
  time: { now: "just now" },
};

export const DICTS: Record<Locale, Dict> = { ar, en };

export function isLocale(v: unknown): v is Locale {
  return v === "ar" || v === "en";
}

export function dirOf(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Pick a locale from an Accept-Language header. Arabic wins only if it is preferred over English. */
export function fromAcceptLanguage(header: string | null | undefined): Locale {
  if (!header) return "en";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag = "", ...params] = part.trim().toLowerCase().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { tag, q: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { tag } of ranked) {
    if (tag.startsWith("ar")) return "ar";
    if (tag.startsWith("en")) return "en";
  }
  return "en";
}

const numberFormats = new Map<Locale, Intl.NumberFormat>();
export function formatNumber(n: number, locale: Locale): string {
  let f = numberFormats.get(locale);
  if (!f) {
    f = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US");
    numberFormats.set(locale, f);
  }
  return f.format(n);
}

export function plural(forms: Plural, n: number, locale: Locale): string {
  const rule = new Intl.PluralRules(locale === "ar" ? "ar" : "en").select(n);
  const tmpl = forms[rule] ?? forms.other;
  return tmpl.replace("{n}", formatNumber(n, locale));
}

export function fill(tmpl: string, vars: Record<string, string | number>, locale?: Locale): string {
  return tmpl.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = vars[k];
    if (v === undefined) return "";
    return typeof v === "number" && locale ? formatNumber(v, locale) : String(v);
  });
}

export function relativeTime(iso: string, locale: Locale, now = Date.now()): string {
  const diff = (new Date(iso).getTime() - now) / 1000;
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat(locale === "ar" ? "ar" : "en", { numeric: "auto" });
  if (abs < 60) return DICTS[locale].time.now;
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}

/** "in 2 hours 10 minutes" style duration, without the "in". */
export function formatDuration(ms: number, locale: Locale): string {
  const mins = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const parts: string[] = [];
  const unit = (value: number, u: "hour" | "minute") =>
    new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", { style: "unit", unit: u, unitDisplay: "long" }).format(value);
  if (h) parts.push(unit(h, "hour"));
  if (m || !h) parts.push(unit(m, "minute"));
  return parts.join(locale === "ar" ? " و" : " ");
}

const regionNames = new Map<Locale, Intl.DisplayNames>();
export function countryName(code: string | null | undefined, locale: Locale): string | null {
  if (!code) return null;
  let f = regionNames.get(locale);
  if (!f) {
    f = new Intl.DisplayNames([locale], { type: "region" });
    regionNames.set(locale, f);
  }
  try {
    return f.of(code.toUpperCase()) ?? null;
  } catch {
    return null;
  }
}
