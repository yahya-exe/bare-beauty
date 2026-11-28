// English/Arabic strings and the language switch. All UI copy lives here.
const STORE_KEY = 'bb-lang';

const STR = {
  en: {
    'meta.tagline': 'Be your barest beautiful',
    'nav.home': 'Home', 'nav.shop': 'Shop all', 'nav.concerns': 'Shop by concern', 'nav.brands': 'Brands',
    'nav.about': 'About', 'nav.contact': 'Contact', 'nav.faq': 'FAQ', 'nav.menu': 'Menu', 'nav.close': 'Close',
    'nav.lang': 'العربية', 'nav.langLabel': 'Switch to Arabic', 'nav.order': 'Your order', 'nav.skip': 'Skip to content',
    'announce': 'No checkout, no fuss — order in seconds on WhatsApp',

    'hero.eyebrow': 'Korean & Japanese skincare · Cairo',
    'hero.title1': 'Be your', 'hero.title2': 'barest', 'hero.title3': 'beautiful',
    'hero.sub': 'Hand-picked skincare that actually works. Find what your skin needs, build your order, and send it to us on WhatsApp.',
    'hero.ctaShop': 'Shop all products', 'hero.ctaConcern': 'Shop by concern',

    'home.concernsEyebrow': 'Find your match', 'home.concernsTitle': 'Shop by concern',
    'home.concernsSub': 'Tell us what your skin needs — we’ll show you what helps.',
    'home.picksEyebrow': 'Loved by us', 'home.picksTitle': 'Our picks', 'home.viewAll': 'View all', 'home.prev': 'Previous', 'home.next': 'Next',
    'home.typesEyebrow': 'Build your routine', 'home.typesTitle': 'Shop by type',
    'home.howEyebrow': 'Simple as a message', 'home.howTitle': 'How ordering works',
    'home.how1t': 'Pick your products', 'home.how1d': 'Browse by concern, brand or type and add what you like to your order.',
    'home.how2t': 'Send it on WhatsApp', 'home.how2d': 'One tap sends your full list and total straight to our WhatsApp.',
    'home.how3t': 'We confirm & deliver', 'home.how3d': 'We reply to confirm your order, delivery and payment — no card needed.',
    'home.brandsEyebrow': 'Only names we trust', 'home.brandsTitle': 'Our brands',
    'home.tiktokTitle': 'Routines, reviews & new arrivals', 'home.tiktokSub': 'Follow us on TikTok',
    'home.productsCount': '{n} products', 'home.productsCountOne': '1 product',

    'card.add': 'Add', 'card.added': 'Added', 'card.soldOut': 'Sold out', 'card.onlyLeft': 'Only {n} left', 'card.priceOnRequest': 'Ask for price',
    'card.addAria': 'Add {name} to your order', 'card.inOrder': 'In your order',

    'shop.title': 'Shop all', 'shop.sub': 'Everything we stock, in one place.',
    'shop.search': 'Search products or brands', 'shop.searchLabel': 'Search',
    'shop.filter': 'Filter', 'shop.filters': 'Filters', 'shop.sort': 'Sort',
    'shop.sort.featured': 'Featured', 'shop.sort.priceAsc': 'Price: low to high', 'shop.sort.priceDesc': 'Price: high to low',
    'shop.sort.name': 'Name: A–Z', 'shop.sort.brand': 'Brand: A–Z',
    'shop.all': 'All', 'shop.concern': 'Concern', 'shop.type': 'Type', 'shop.brand': 'Brand',
    'shop.results': '{n} products', 'shop.resultsOne': '1 product', 'shop.clear': 'Clear all',
    'shop.showResults': 'Show {n} products', 'shop.emptyTitle': 'Nothing matches yet',
    'shop.emptySub': 'Try removing a filter — or message us and we’ll help you choose.', 'shop.emptyCta': 'Clear filters',
    'shop.concernTitle': 'For {c}', 'shop.brandTitle': '{b}', 'shop.typeTitle': '{t}',

    'product.home': 'Home', 'product.goodFor': 'Good for', 'product.keyIngredients': 'Key ingredients',
    'product.howToUse': 'How to use', 'product.qty': 'Quantity', 'product.decrease': 'Decrease quantity',
    'product.increase': 'Increase quantity', 'product.addToOrder': 'Add to order', 'product.update': 'Update order',
    'product.orderNow': 'Order now on WhatsApp', 'product.related': 'You may also like',
    'product.notFound': 'We couldn’t find that product.', 'product.backToShop': 'Back to the shop',
    'product.size': 'Size', 'product.type': 'Type', 'product.note': 'Not sure it’s right for you? Message us — we’re happy to help.',
    'product.photo': 'Photo {i} of {n}',

    'use.cleanser': 'Massage onto damp skin, then rinse well with lukewarm water. Use morning and/or evening.',
    'use.toner': 'After cleansing, pat onto skin with your hands or a cotton pad.',
    'use.serum': 'Apply a few drops after toner and before moisturiser. Introduce acids and retinoids slowly, and always wear sunscreen during the day.',
    'use.moisturizer': 'Smooth over face and neck as the last step of your routine — before sunscreen in the morning.',
    'use.eye': 'Gently tap a small amount around the eye area with your ring finger, morning and evening.',
    'use.sun': 'Apply generously as the last step every morning, and reapply every two hours in the sun.',
    'use.set': 'Use the pieces in routine order: cleanse, tone, treat, then moisturise.',
    'use.hair': 'Work through mid-lengths and ends. Masks: leave on for a few minutes, then rinse. Oils: use on damp or dry ends.',

    'order.title': 'Your order', 'order.empty': 'Your order list is empty.', 'order.emptySub': 'Add products and send them to us on WhatsApp in one tap.',
    'order.browse': 'Start shopping', 'order.total': 'Total', 'order.items': '{n} items', 'order.itemsOne': '1 item',
    'order.remove': 'Remove {name}', 'order.clear': 'Clear list', 'order.details': 'Your details (optional)',
    'order.name': 'Name', 'order.area': 'Area / address', 'order.notes': 'Notes',
    'order.namePh': 'e.g. Sara', 'order.areaPh': 'e.g. Maadi, Street 9', 'order.notesPh': 'Anything we should know?',
    'order.send': 'Send order on WhatsApp', 'order.help': 'No online payment. We’ll confirm your order, delivery and payment with you on WhatsApp.',
    'order.open': 'View order', 'order.added': 'Added to your order', 'order.copied': 'Order copied — paste it in the WhatsApp chat',
    'order.copyFail': 'Opening WhatsApp — please type your order in the chat', 'order.unavailable': 'Sold out — removed from your order',
    'order.priceNote': 'Prices for some items will be confirmed on WhatsApp.',

    'wa.greeting': 'Hi Bare Beauty! I’d like to order:', 'wa.total': 'Total', 'wa.name': 'Name', 'wa.area': 'Area / address',
    'wa.notes': 'Notes', 'wa.single': 'Hi Bare Beauty! I’d like to order {name} ({qty}).', 'wa.ask': 'price to confirm',
    'wa.hello': 'Hi Bare Beauty! I have a question.',

    'footer.tagline': 'Hand-picked Korean & Japanese skincare, delivered across Cairo.',
    'footer.shop': 'Shop', 'footer.help': 'Help', 'footer.follow': 'Follow us', 'footer.rights': 'All rights reserved.',
    'footer.chat': 'Chat on WhatsApp', 'footer.instagramSoon': 'Instagram — coming soon',

    'about.eyebrow': 'Our story', 'about.title': 'Skincare, kept simple.',
    'about.p1': 'Bare Beauty started at home in Cairo, with a mother and daughter who love skincare and were tired of guessing what actually works.',
    'about.p2': 'We hand-pick every product we stock — the Korean and Japanese formulas we use and trust ourselves — so you can skip the endless scrolling and go straight to what your skin needs.',
    'about.p3': 'We keep ordering personal. There’s no checkout and no account: build your list, send it on WhatsApp, and talk to a real person who can help you choose.',
    'about.v1t': 'Hand-picked', 'about.v1d': 'A small, considered edit — never everything, just what works.',
    'about.v2t': 'Personal', 'about.v2d': 'Real advice from real people, one message away.',
    'about.v3t': 'Honest', 'about.v3d': 'Clear prices in EGP and no pressure to buy more than you need.',

    'contact.eyebrow': 'Say hello', 'contact.title': 'We’re one message away',
    'contact.sub': 'Questions about a product, your routine, or an order? Message us on WhatsApp — we usually reply the same day.',
    'contact.whatsapp': 'WhatsApp', 'contact.whatsappCta': 'Start a chat', 'contact.tiktok': 'TikTok',
    'contact.instagram': 'Instagram', 'contact.instagramSoon': 'New account coming soon', 'contact.location': 'Based in', 'contact.city': 'Cairo, Egypt',
    'contact.qr': 'Scan to chat with us on WhatsApp',

    'faq.eyebrow': 'Good to know', 'faq.title': 'Frequently asked questions',
    'faq.q1': 'How do I place an order?', 'faq.a1': 'Add products to your order list, then tap “Send order on WhatsApp”. Your list and total arrive in our chat, and we reply to confirm.',
    'faq.q2': 'Do I need to pay online?', 'faq.a2': 'No. There’s no online payment on this site. We agree on payment with you directly on WhatsApp when we confirm your order.',
    'faq.q3': 'Can you help me choose products?', 'faq.a3': 'Of course. Start with “Shop by concern”, or message us with your skin type and concerns and we’ll suggest a routine.',
    'faq.q4': 'Are the prices final?', 'faq.a4': 'Prices on the site are in Egyptian pounds and kept up to date. We always confirm the final total with you on WhatsApp before anything is sent.',
    'faq.q5': 'Is a product suitable for sensitive skin?', 'faq.a5': 'Look for the “Redness & sensitivity” concern, and patch-test anything new on a small area first. If you have a skin condition, check with your dermatologist.',
    'faq.q6': 'Can I use retinoids and acids together?', 'faq.a6': 'Introduce them slowly and on different nights to start, and always wear sunscreen in the day. Ask us if you’re unsure — we’re happy to help.',
    'faq.more': 'Still have a question?', 'faq.moreCta': 'Ask us on WhatsApp',

    '404.title': 'This page wandered off', '404.sub': 'The link may be old or mistyped.', '404.cta': 'Back to home',
    'error.load': 'Products couldn’t load. Please check your connection and refresh.', 'error.retry': 'Try again',

    'footer.privacy': 'Privacy policy',
    'privacy.eyebrow': 'Your data', 'privacy.title': 'Privacy policy', 'privacy.updated': 'Last updated 28 November 2026',
    'privacy.s1t': 'The short version', 'privacy.s1': 'This website has no cookies, no analytics and no ads. We only see what you choose to send us on WhatsApp.',
    'privacy.s2t': 'What stays on your device', 'privacy.s2': 'Your language choice and your order list are saved in your own browser so they’re still there when you come back. They never reach us until you send your order. Clearing your order list or your browser data removes them.',
    'privacy.s3t': 'When you send an order', 'privacy.s3': 'Tapping “Send order on WhatsApp” opens WhatsApp with a message you can read and change before sending. If you send it, we receive the products, and any name, area or notes you added. We use these only to confirm, prepare and deliver your order and to reply to you. We never sell your details; we only share your name, address and phone with a delivery courier when needed to deliver.',
    'privacy.s4t': 'Where you found us', 'privacy.s4': 'If you arrive from one of our links (for example on TikTok or Instagram), the order message includes a short note such as “Found you via TikTok”, so we know which channel helps. You can see it, and delete it, before you send.',
    'privacy.s5t': 'Other services', 'privacy.s5': 'Messages go through WhatsApp (Meta), under WhatsApp’s own privacy policy. Our product list and some product photos are loaded from Google (Sheets and Drive), which — like any website you visit — can see your device’s IP address.',
    'privacy.s6t': 'Your choices', 'privacy.s6': 'You can ask us at any time, on WhatsApp, what details we have from your orders, or ask us to delete them, and we will.',
    'privacy.s7t': 'Questions', 'privacy.s7': 'Message us on WhatsApp — we’re happy to help.',

    'order.consent': 'Your details go only to our WhatsApp.', 'order.privacyLink': 'Privacy',
    'order.emptyErr': 'Add at least one product first.', 'order.blocked': 'WhatsApp didn’t open on this device. Copy your order and send it to us on WhatsApp.',
    'order.copy': 'Copy order', 'order.copiedBtn': 'Copied',
    'thanks.eyebrow': 'Order sent', 'thanks.title': 'Thank you!', 'thanks.sub': 'Your order is ready in WhatsApp — just press send there if you haven’t yet. We’ll reply to confirm everything.',
    'thanks.again': 'Open WhatsApp again', 'thanks.copy': 'Copy my order', 'thanks.clear': 'I’ve sent it — clear my list', 'thanks.cleared': 'Your list is cleared. See you soon!',
    'thanks.continue': 'Keep shopping', 'thanks.noOrder': 'Your order list is empty.', 'thanks.next': 'What happens next',
    'thanks.n1': 'We read your order and check stock.', 'thanks.n2': 'We reply on WhatsApp to confirm the total, delivery and payment.', 'thanks.n3': 'Your skincare is on its way.',
    'wa.source': 'Found you via', 'product.moreFrom': 'More from {b}', 'faq.a3Link': 'Browse by concern', 'faq.a1Link': 'Start shopping',
  },

  ar: {
    'meta.tagline': 'كوني أجمل بأبسط صورة',
    'nav.home': 'الرئيسية', 'nav.shop': 'كل المنتجات', 'nav.concerns': 'تسوّقي حسب المشكلة', 'nav.brands': 'الماركات',
    'nav.about': 'من نحن', 'nav.contact': 'تواصلي معنا', 'nav.faq': 'الأسئلة الشائعة', 'nav.menu': 'القائمة', 'nav.close': 'إغلاق',
    'nav.lang': 'English', 'nav.langLabel': 'التبديل إلى الإنجليزية', 'nav.order': 'طلبك', 'nav.skip': 'انتقلي إلى المحتوى',
    'announce': 'من غير دفع أونلاين ولا تعقيد — اطلبي في ثواني على واتساب',

    'hero.eyebrow': 'عناية كورية ويابانية · القاهرة',
    'hero.title1': 'كوني', 'hero.title2': 'أجمل', 'hero.title3': 'بأبسط صورة',
    'hero.sub': 'منتجات عناية مختارة بعناية وبتفرق فعلًا. اعرفي بشرتك محتاجة إيه، جهّزي طلبك، وابعتيه لنا على واتساب.',
    'hero.ctaShop': 'تسوّقي كل المنتجات', 'hero.ctaConcern': 'تسوّقي حسب المشكلة',

    'home.concernsEyebrow': 'لاقي اللي يناسبك', 'home.concernsTitle': 'تسوّقي حسب المشكلة',
    'home.concernsSub': 'قولي لنا بشرتك محتاجة إيه — ونوريكي اللي يساعدها.',
    'home.picksEyebrow': 'المفضّلة عندنا', 'home.picksTitle': 'اختياراتنا', 'home.viewAll': 'عرض الكل', 'home.prev': 'السابق', 'home.next': 'التالي',
    'home.typesEyebrow': 'كوّني روتينك', 'home.typesTitle': 'تسوّقي حسب النوع',
    'home.howEyebrow': 'سهل زي رسالة', 'home.howTitle': 'إزاي تطلبي',
    'home.how1t': 'اختاري منتجاتك', 'home.how1d': 'تصفّحي حسب المشكلة أو الماركة أو النوع، وضيفي اللي يعجبك لطلبك.',
    'home.how2t': 'ابعتيه على واتساب', 'home.how2d': 'بضغطة واحدة توصلنا قائمتك كاملة بالإجمالي على واتساب.',
    'home.how3t': 'نأكّد ونوصّل', 'home.how3d': 'هنرد عليكي نأكد الطلب والتوصيل وطريقة الدفع — من غير كارت.',
    'home.brandsEyebrow': 'أسماء بنثق فيها بس', 'home.brandsTitle': 'ماركاتنا',
    'home.tiktokTitle': 'روتينات، تجارب ووصل حديثًا', 'home.tiktokSub': 'تابعينا على تيك توك',
    'home.productsCount': '{n} منتج', 'home.productsCountOne': 'منتج واحد',

    'card.add': 'إضافة', 'card.added': 'اتضاف', 'card.soldOut': 'نفد', 'card.onlyLeft': 'باقي {n} بس', 'card.priceOnRequest': 'اسألي عن السعر',
    'card.addAria': 'أضيفي {name} لطلبك', 'card.inOrder': 'في طلبك',

    'shop.title': 'كل المنتجات', 'shop.sub': 'كل اللي عندنا في مكان واحد.',
    'shop.search': 'ابحثي عن منتج أو ماركة', 'shop.searchLabel': 'بحث',
    'shop.filter': 'فلترة', 'shop.filters': 'الفلاتر', 'shop.sort': 'ترتيب',
    'shop.sort.featured': 'المميّز', 'shop.sort.priceAsc': 'السعر: من الأقل للأعلى', 'shop.sort.priceDesc': 'السعر: من الأعلى للأقل',
    'shop.sort.name': 'الاسم: أ–ي', 'shop.sort.brand': 'الماركة: أ–ي',
    'shop.all': 'الكل', 'shop.concern': 'المشكلة', 'shop.type': 'النوع', 'shop.brand': 'الماركة',
    'shop.results': '{n} منتج', 'shop.resultsOne': 'منتج واحد', 'shop.clear': 'مسح الكل',
    'shop.showResults': 'عرض {n} منتج', 'shop.emptyTitle': 'مفيش نتائج',
    'shop.emptySub': 'جرّبي تشيلي فلتر — أو ابعتي لنا ونساعدك تختاري.', 'shop.emptyCta': 'مسح الفلاتر',
    'shop.concernTitle': 'لـ{c}', 'shop.brandTitle': '{b}', 'shop.typeTitle': '{t}',

    'product.home': 'الرئيسية', 'product.goodFor': 'مناسب لـ', 'product.keyIngredients': 'أهم المكونات',
    'product.howToUse': 'طريقة الاستخدام', 'product.qty': 'الكمية', 'product.decrease': 'تقليل الكمية',
    'product.increase': 'زيادة الكمية', 'product.addToOrder': 'أضيفي للطلب', 'product.update': 'تحديث الطلب',
    'product.orderNow': 'اطلبي الآن على واتساب', 'product.related': 'ممكن يعجبك كمان',
    'product.notFound': 'مش لاقيين المنتج ده.', 'product.backToShop': 'رجوع للمتجر',
    'product.size': 'الحجم', 'product.type': 'النوع', 'product.note': 'مش متأكدة إنه مناسب ليكي؟ ابعتي لنا — يسعدنا نساعدك.',
    'product.photo': 'صورة {i} من {n}',

    'use.cleanser': 'دلّكيه على بشرة مبلولة، وبعدين اشطفيه كويس بمية فاترة. صباحًا و/أو مساءً.',
    'use.toner': 'بعد الغسول، طبطبي عليه على البشرة بإيدك أو بقطنة.',
    'use.serum': 'حطي كام نقطة بعد التونر وقبل المرطب. ابدئي بالأحماض والريتينويد بالتدريج، واستخدمي واقي الشمس دايمًا في النهار.',
    'use.moisturizer': 'وزّعيه على الوش والرقبة كآخر خطوة في روتينك — وقبل واقي الشمس الصبح.',
    'use.eye': 'طبطبي كمية صغيرة حوالين العين بإصبع البنصر، صباحًا ومساءً.',
    'use.sun': 'حطيه بكمية كافية كآخر خطوة كل يوم الصبح، وجدّديه كل ساعتين في الشمس.',
    'use.set': 'استخدمي القطع بترتيب الروتين: غسول، تونر، علاج، وبعدين مرطب.',
    'use.hair': 'وزّعيه على أطراف الشعر ونصّه. الماسك: سيبيه كام دقيقة واشطفيه. الزيت: على الأطراف وهي مبلولة أو ناشفة.',

    'order.title': 'طلبك', 'order.empty': 'قائمة طلبك فاضية.', 'order.emptySub': 'ضيفي منتجات وابعتيها لنا على واتساب بضغطة واحدة.',
    'order.browse': 'ابدئي التسوّق', 'order.total': 'الإجمالي', 'order.items': '{n} منتجات', 'order.itemsOne': 'منتج واحد',
    'order.remove': 'إزالة {name}', 'order.clear': 'مسح القائمة', 'order.details': 'بياناتك (اختياري)',
    'order.name': 'الاسم', 'order.area': 'المنطقة / العنوان', 'order.notes': 'ملاحظات',
    'order.namePh': 'مثلًا: سارة', 'order.areaPh': 'مثلًا: المعادي، شارع 9', 'order.notesPh': 'أي حاجة تحبي تقوليها؟',
    'order.send': 'ابعتي الطلب على واتساب', 'order.help': 'مفيش دفع أونلاين. هنأكد معاكي الطلب والتوصيل وطريقة الدفع على واتساب.',
    'order.open': 'عرض الطلب', 'order.added': 'اتضاف لطلبك', 'order.copied': 'اتنسخ الطلب — الصقيه في محادثة واتساب',
    'order.copyFail': 'بنفتح واتساب — اكتبي طلبك في المحادثة', 'order.unavailable': 'نفد — اتشال من طلبك',
    'order.priceNote': 'أسعار بعض المنتجات هتتأكد على واتساب.',

    'wa.greeting': 'أهلًا Bare Beauty! حابة أطلب:', 'wa.total': 'الإجمالي', 'wa.name': 'الاسم', 'wa.area': 'المنطقة / العنوان',
    'wa.notes': 'ملاحظات', 'wa.single': 'أهلًا Bare Beauty! حابة أطلب {name} ({qty}).', 'wa.ask': 'السعر يتأكد',
    'wa.hello': 'أهلًا Bare Beauty! عندي سؤال.',

    'footer.tagline': 'منتجات عناية كورية ويابانية مختارة، بتوصل لحد باب بيتك في القاهرة.',
    'footer.shop': 'تسوّقي', 'footer.help': 'مساعدة', 'footer.follow': 'تابعينا', 'footer.rights': 'جميع الحقوق محفوظة.',
    'footer.chat': 'كلّمينا على واتساب', 'footer.instagramSoon': 'إنستجرام — قريبًا',

    'about.eyebrow': 'حكايتنا', 'about.title': 'العناية بالبشرة… ببساطة.',
    'about.p1': 'Bare Beauty بدأت من البيت في القاهرة، مع أم وبنتها بيحبوا العناية بالبشرة وتعبوا من التخمين في اللي بيشتغل فعلًا.',
    'about.p2': 'بنختار كل منتج بإيدينا — التركيبات الكورية واليابانية اللي بنستخدمها وبنثق فيها — علشان توفّري وقت التدوير وتروحي على طول للي بشرتك محتاجاه.',
    'about.p3': 'وبنخلّي الطلب شخصي. مفيش دفع أونلاين ولا حساب: جهّزي قائمتك، ابعتيها على واتساب، واتكلمي مع حد حقيقي يساعدك تختاري.',
    'about.v1t': 'مختارة بعناية', 'about.v1d': 'تشكيلة صغيرة ومدروسة — مش كل حاجة، بس اللي بيشتغل.',
    'about.v2t': 'شخصية', 'about.v2d': 'نصيحة حقيقية من ناس حقيقيين، على بُعد رسالة.',
    'about.v3t': 'صادقة', 'about.v3d': 'أسعار واضحة بالجنيه ومن غير ضغط تشتري أكتر من احتياجك.',

    'contact.eyebrow': 'قولي أهلًا', 'contact.title': 'إحنا على بُعد رسالة',
    'contact.sub': 'عندك سؤال عن منتج أو روتينك أو طلبك؟ ابعتي لنا على واتساب — غالبًا بنرد في نفس اليوم.',
    'contact.whatsapp': 'واتساب', 'contact.whatsappCta': 'ابدئي محادثة', 'contact.tiktok': 'تيك توك',
    'contact.instagram': 'إنستجرام', 'contact.instagramSoon': 'حساب جديد قريبًا', 'contact.location': 'مكاننا', 'contact.city': 'القاهرة، مصر',
    'contact.qr': 'امسحي الكود للتواصل معنا على واتساب',

    'faq.eyebrow': 'معلومات تهمّك', 'faq.title': 'الأسئلة الشائعة',
    'faq.q1': 'إزاي أطلب؟', 'faq.a1': 'ضيفي المنتجات لقائمة طلبك، وبعدين دوسي «ابعتي الطلب على واتساب». قائمتك والإجمالي بيوصلوا لمحادثتنا، وإحنا بنرد نأكد.',
    'faq.q2': 'لازم أدفع أونلاين؟', 'faq.a2': 'لأ. مفيش دفع أونلاين على الموقع. بنتفق معاكي على طريقة الدفع على واتساب لما نأكد الطلب.',
    'faq.q3': 'ممكن تساعدوني أختار؟', 'faq.a3': 'طبعًا. ابدئي من «تسوّقي حسب المشكلة»، أو ابعتي لنا نوع بشرتك واللي مضايقك ونقترح عليكي روتين.',
    'faq.q4': 'هل الأسعار نهائية؟', 'faq.a4': 'الأسعار على الموقع بالجنيه المصري وبنحدّثها باستمرار. ودايمًا بنأكد معاكي الإجمالي النهائي على واتساب قبل ما نبعت أي حاجة.',
    'faq.q5': 'المنتج مناسب للبشرة الحساسة؟', 'faq.a5': 'دوّري على «الاحمرار والحساسية»، وجرّبي أي منتج جديد على جزء صغير الأول. ولو عندك مشكلة جلدية، استشيري طبيب الجلدية.',
    'faq.q6': 'ينفع أستخدم الريتينويد والأحماض مع بعض؟', 'faq.a6': 'ابدئي بيهم بالتدريج وفي ليالي مختلفة في الأول، واستخدمي واقي الشمس دايمًا في النهار. ولو مش متأكدة، اسألينا.',
    'faq.more': 'لسه عندك سؤال؟', 'faq.moreCta': 'اسألينا على واتساب',

    '404.title': 'الصفحة دي تاهت', '404.sub': 'ممكن يكون الرابط قديم أو فيه غلطة.', '404.cta': 'رجوع للرئيسية',
    'error.load': 'المنتجات ما اتحمّلتش. اتأكدي من الاتصال وحدّثي الصفحة.', 'error.retry': 'حاولي تاني',

    'footer.privacy': 'سياسة الخصوصية',
    'privacy.eyebrow': 'بياناتك', 'privacy.title': 'سياسة الخصوصية', 'privacy.updated': 'آخر تحديث: ٢٨ نوفمبر ٢٠٢٦',
    'privacy.s1t': 'باختصار', 'privacy.s1': 'الموقع ده مفيهوش كوكيز ولا أدوات تتبّع ولا إعلانات. إحنا بنشوف بس اللي بتختاري تبعتيه لنا على واتساب.',
    'privacy.s2t': 'اللي بيفضل على جهازك', 'privacy.s2': 'اللغة اللي اخترتيها وقائمة طلبك بيتحفظوا في المتصفح بتاعك علشان تلاقيهم لما ترجعي. مش بيوصلولنا غير لما تبعتي الطلب. ولو مسحتي القائمة أو بيانات المتصفح بيتشالوا.',
    'privacy.s3t': 'لما تبعتي طلب', 'privacy.s3': 'لما تدوسي «ابعتي الطلب على واتساب» بيفتح واتساب برسالة تقدري تقريها وتعدّلي فيها قبل ما تبعتي. لو بعتيها، بيوصلنا المنتجات وأي اسم أو منطقة أو ملاحظات كتبتيها. بنستخدمهم بس علشان نأكد طلبك ونجهّزه ونوصّله ونرد عليكي. عمرنا ما بنبيع بياناتك، وبنشارك الاسم والعنوان والتليفون مع مندوب التوصيل بس لما يكون ضروري للتوصيل.',
    'privacy.s4t': 'عرفتينا منين', 'privacy.s4': 'لو دخلتي من لينك من لينكاتنا (زي تيك توك أو إنستجرام)، رسالة الطلب بيكون فيها ملاحظة صغيرة زي «عرفتكم من تيك توك» علشان نعرف أنهي قناة بتفيد. تقدري تشوفيها وتمسحيها قبل ما تبعتي.',
    'privacy.s5t': 'خدمات تانية', 'privacy.s5': 'الرسايل بتعدّي على واتساب (ميتا) وبتخضع لسياسة خصوصية واتساب. قائمة المنتجات وبعض الصور بتتحمّل من جوجل (Sheets و Drive)، واللي — زي أي موقع بتزوريه — بيقدر يشوف عنوان الـ IP بتاع جهازك.',
    'privacy.s6t': 'حقوقك', 'privacy.s6': 'تقدري في أي وقت تسألينا على واتساب إيه البيانات اللي عندنا من طلباتك، أو تطلبي إننا نمسحها، وهنمسحها.',
    'privacy.s7t': 'عندك سؤال؟', 'privacy.s7': 'ابعتي لنا على واتساب — يسعدنا نساعدك.',

    'order.consent': 'بياناتك بتوصل لواتساب بتاعنا بس.', 'order.privacyLink': 'الخصوصية',
    'order.emptyErr': 'ضيفي منتج واحد على الأقل الأول.', 'order.blocked': 'واتساب ما اتفتحش على الجهاز ده. انسخي طلبك وابعتيه لنا على واتساب.',
    'order.copy': 'انسخي الطلب', 'order.copiedBtn': 'اتنسخ',
    'thanks.eyebrow': 'الطلب اتبعت', 'thanks.title': 'شكرًا ليكي!', 'thanks.sub': 'طلبك جاهز في واتساب — دوسي إرسال هناك لو لسه ما بعتيهوش. وهنرد عليكي نأكد كل حاجة.',
    'thanks.again': 'افتحي واتساب تاني', 'thanks.copy': 'انسخي طلبي', 'thanks.clear': 'بعته — امسحي القائمة', 'thanks.cleared': 'القائمة اتمسحت. نشوفك قريب!',
    'thanks.continue': 'كمّلي تسوّق', 'thanks.noOrder': 'قائمة طلبك فاضية.', 'thanks.next': 'اللي هيحصل بعد كده',
    'thanks.n1': 'بنقرا طلبك ونتأكد من المتاح.', 'thanks.n2': 'بنرد عليكي على واتساب نأكد الإجمالي والتوصيل وطريقة الدفع.', 'thanks.n3': 'منتجاتك في الطريق ليكي.',
    'wa.source': 'عرفتكم من', 'product.moreFrom': 'المزيد من {b}', 'faq.a3Link': 'تسوّقي حسب المشكلة', 'faq.a1Link': 'ابدئي التسوّق',
  },
};

let lang = readLang();

// Saved choice, else the browser's language, else English.
function readLang() {
  let saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch { /* storage blocked */ }
  if (saved === 'en' || saved === 'ar') return saved;
  return (navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

export const getLang = () => lang;
export const isRTL = () => lang === 'ar';

// Looks up a UI string and fills {placeholders}. Falls back to English, then the key.
export function t(key, vars) {
  let s = STR[lang][key] ?? STR.en[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return s;
}

// Picks the current language from a {en, ar} object.
export const L = (obj) => (obj && (obj[lang] || obj.en)) || '';

// Pluralised count string: uses the "...One" key when n === 1.
export const tCount = (key, n) => (n === 1 && STR.en[key + 'One'] ? t(key + 'One') : t(key, { n: fmtNum(n) }));

// Western digits in both languages — the norm for prices in Egyptian shops.
const numFmt = new Intl.NumberFormat('en-US');
export const fmtNum = (n) => numFmt.format(n);
export const formatPrice = (n) => (lang === 'ar' ? `${fmtNum(n)} ج.م` : `${fmtNum(n)} EGP`);

// Fills every [data-i18n] / [data-i18n-attr] element under root with the current language.
export function applyI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });
}

// Switches language, persists it, re-labels the page and tells page scripts to re-render.
export function setLang(next) {
  if (next !== 'en' && next !== 'ar' || next === lang) return;
  const swap = () => {
    lang = next;
    try { localStorage.setItem(STORE_KEY, lang); } catch { /* ignore */ }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    applyI18n();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !reduce) document.startViewTransition(swap);
  else swap();
}
