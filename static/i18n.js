'use strict';
/* مثاني — لغات الواجهة
   العربية هي الأصل، والترجمات في lang/<رمز>.js: كائن LANG_DICT مفاتيحه النصوص العربية نفسها.
   - T('نص {0}', x): للنصوص التي فيها متغيرات (القيمة نص أو دالة تأخذ المتغيرات).
   - النصوص الثابتة في القوائم والنوافذ تُترجم وحدها عند ظهورها (مراقب DOM يطابق النص كاملًا).
   - ما عليه translate="no" (القرآن، والتفسير العربي، والسراج، والكتب) لا يُمسّ. */

const LANGS = [
  // [الرمز, الاسم بلغته, الاتجاه, نص زر التعريف بلغته]
  ['ar', 'العربية', 'rtl', 'التعريف بمثاني'],
  ['en', 'English', 'ltr', 'About Mathani'],
  ['fr', 'Français', 'ltr', 'Présentation de Mathani'],
  ['es', 'Español', 'ltr', 'Acerca de Mathani'],
  ['it', 'Italiano', 'ltr', 'Informazioni su Mathani'],
  ['ur', 'اردو', 'rtl', 'مثانی کا تعارف'],
  ['id', 'Bahasa Indonesia', 'ltr', 'Tentang Mathani'],
  ['tr', 'Türkçe', 'ltr', 'Mesânî Hakkında'],
  ['fa', 'فارسی', 'rtl', 'معرفی مثانی'],
  ['ru', 'Русский', 'ltr', 'О программе «Мафани»'],
];
const LANG_KEY = 'en:lang';   // البادئة en: كبقية مفاتيح هذا الموقع
// اللغة الافتراضية لغة الجهاز (طلب صاحب التطبيق): أول لغة في تفضيلات المتصفح من لغاتنا العشر، وإلا الإنجليزية
const DEVICE_LANG = (() => {
  for (const t of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])) {
    let c = String(t).toLowerCase().split(/[-_]/)[0]; if (c === 'in') c = 'id';   // in: الرمز القديم للإندونيسية
    if (LANGS.some(l => l[0] === c)) return c;
  }
  return 'en';
})();
const LANG_SAVED = (() => {
  try { const v = JSON.parse(localStorage.getItem(LANG_KEY)); if (LANGS.some(l => l[0] === v)) return v; } catch {}
  return null;
})();
const FIRST_OPEN = !LANG_SAVED;                              // أول فتح: نأخذ لغة الجهاز ونحفظها، ونعرض شاشة اللغات لمن أراد غيرها
const LANG = LANG_SAVED || DEVICE_LANG;
if (FIRST_OPEN) try { localStorage.setItem(LANG_KEY, JSON.stringify(LANG)); } catch {}
const UL = LANG;                                             // لغة الواجهة الفعلية
const UDIR = (LANGS.find(l => l[0] === UL) || LANGS[0])[2];
const LATIN = !['ar', 'ur', 'fa'].includes(UL);
let LANG_DICT = {};                                          // يملؤه lang/<رمز>.js
const ARC = ' dir="rtl" lang="ar" translate="no"';          // لعناصر المحتوى العربي داخل الواجهة

// الأرقام: المشرقية في العربية، والفارسية في الأردية، واللاتينية في غيرهما
const DIG = UL === 'ar' ? '٠١٢٣٤٥٦٧٨٩' : UL === 'ur' || UL === 'fa' ? '۰۱۲۳۴۵۶۷۸۹' : '0123456789';
const numL = s => String(s).replace(/[0-9٠-٩۰-۹]/g, d => DIG[('0123456789'.indexOf(d) + 1 || '٠١٢٣٤٥٦٧٨٩'.indexOf(d) + 1 || '۰۱۲۳۴۵۶۷۸۹'.indexOf(d) + 1) - 1])
  .replace(/[٫]/g, LATIN ? '.' : '٫').replace(/٪/g, LATIN ? '%' : '٪');

function T(key, ...args) {
  let v = UL === 'ar' ? undefined : LANG_DICT[key];
  if (typeof v === 'function') return v(...args);
  if (v == null) v = key;
  return v.replace(/\{(\d)\}/g, (_, i) => args[i] ?? '');
}

// أسماء السور بالحروف اللاتينية (الأردية تبقيها بالعربية)
const SURAH_LAT = ['Al-Fatihah','Al-Baqarah','Al-Imran','An-Nisa','Al-Maidah','Al-Anam','Al-Araf','Al-Anfal','At-Tawbah','Yunus','Hud','Yusuf',
  'Ar-Rad','Ibrahim','Al-Hijr','An-Nahl','Al-Isra','Al-Kahf','Maryam','Ta-Ha','Al-Anbiya','Al-Hajj','Al-Muminun','An-Nur','Al-Furqan',
  'Ash-Shuara','An-Naml','Al-Qasas','Al-Ankabut','Ar-Rum','Luqman','As-Sajdah','Al-Ahzab','Saba','Fatir','Ya-Sin','As-Saffat','Sad',
  'Az-Zumar','Ghafir','Fussilat','Ash-Shura','Az-Zukhruf','Ad-Dukhan','Al-Jathiyah','Al-Ahqaf','Muhammad','Al-Fath','Al-Hujurat','Qaf',
  'Adh-Dhariyat','At-Tur','An-Najm','Al-Qamar','Ar-Rahman','Al-Waqiah','Al-Hadid','Al-Mujadilah','Al-Hashr','Al-Mumtahanah','As-Saff',
  'Al-Jumuah','Al-Munafiqun','At-Taghabun','At-Talaq','At-Tahrim','Al-Mulk','Al-Qalam','Al-Haqqah','Al-Maarij','Nuh','Al-Jinn',
  'Al-Muzzammil','Al-Muddaththir','Al-Qiyamah','Al-Insan','Al-Mursalat','An-Naba','An-Naziat','Abasa','At-Takwir','Al-Infitar',
  'Al-Mutaffifin','Al-Inshiqaq','Al-Buruj','At-Tariq','Al-Ala','Al-Ghashiyah','Al-Fajr','Al-Balad','Ash-Shams','Al-Layl','Ad-Duha',
  'Ash-Sharh','At-Tin','Al-Alaq','Al-Qadr','Al-Bayyinah','Az-Zalzalah','Al-Adiyat','Al-Qariah','At-Takathur','Al-Asr','Al-Humazah',
  'Al-Fil','Quraysh','Al-Maun','Al-Kawthar','Al-Kafirun','An-Nasr','Al-Masad','Al-Ikhlas','Al-Falaq','An-Nas'];
const RECITER_LAT = {
  Alafasy_128kbps: 'Mishary Rashid Alafasy', 'Abdurrahmaan_As-Sudais_192kbps': 'Abdul Rahman Al-Sudais', 'Saood_ash-Shuraym_128kbps': 'Saud Al-Shuraim',
  Maher_AlMuaiqly_64kbps: 'Maher Al-Muaiqly', 'Yasser_Ad-Dussary_128kbps': 'Yasser Al-Dosari', Muhammad_Ayyoub_128kbps: 'Muhammad Ayyub',
  Husary_64kbps: 'Mahmoud Khalil Al-Husary', Minshawy_Murattal_128kbps: 'Muhammad Siddiq Al-Minshawi (Murattal)',
  Abdul_Basit_Murattal_64kbps: 'Abdul Basit Abdul Samad (Murattal)', Ghamadi_40kbps: 'Saad Al-Ghamdi',
  'Abu_Bakr_Ash-Shaatree_128kbps': 'Abu Bakr Al-Shatri', Hani_Rifai_192kbps: 'Hani Ar-Rifai', Mohammad_al_Tablaway_128kbps: 'Muhammad Al-Tablawi',
};

// ======================= ترجمة الواجهة عند ظهورها =======================
const I18N_SKIP = '[translate="no"], #pages, #tpages, #bkText, script, style';
const i18nDone = new WeakMap();
const normK = s => s.replace(/\s+/g, ' ').trim();
const HAS_AR = /[ء-ي]/;
function trText(s) {
  const k = normK(s); if (!k || !HAS_AR.test(k)) return null;
  const v = LANG_DICT[k];
  if (typeof v !== 'string') return null;
  const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
  return lead + v + trail;
}
function i18nNode(root) {
  if (UL === 'ar' || !root) return;
  if (root.nodeType === 3) { const p = root.parentElement; if (p && !p.closest(I18N_SKIP)) i18nText(root); return; }
  if (root.nodeType !== 1 || root.closest(I18N_SKIP)) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.nodeType === 1 && n.matches(I18N_SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  for (let n = root; n; n = walk.nextNode()) {
    if (n.nodeType === 3) { i18nText(n); continue; }
    for (const at of ['aria-label', 'placeholder', 'alt', 'title']) {
      const v = n.getAttribute(at); if (v) { const t = trText(v); if (t != null) n.setAttribute(at, t); }
    }
  }
}
function i18nText(n) {
  const v = n.nodeValue; if (i18nDone.get(n) === v) return;
  const t = trText(v); if (t != null && t !== v) n.nodeValue = t;
  i18nDone.set(n, n.nodeValue);
}
if (UL !== 'ar') {
  new MutationObserver(recs => {
    for (const r of recs) {
      if (r.type === 'characterData') i18nNode(r.target);
      else for (const n of r.addedNodes) i18nNode(n);
    }
  }).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
  const c0 = window.confirm.bind(window);
  window.confirm = m => c0(T(m));
  // ما في الصفحة من قبل (القوائم الثابتة في index.html) بعد تحميل ملف اللغة
  addEventListener('DOMContentLoaded', () => { i18nNode(document.body); if (LANG_DICT.__title) document.title = LANG_DICT.__title; });
}

// ======================= الاتجاه واللغة =======================
document.documentElement.lang = UL;
document.documentElement.dir = UDIR;
document.documentElement.classList.add('ui-' + UL, LATIN ? 'ui-latin' : 'ui-arabic');

// ======================= شاشة اختيار اللغة، والتعريف بمثاني =======================
// النصوص التعريفية بكل لغة (تظهر في شاشة الاختيار قبل تحميل ملف اللغة، فهي هنا)
const ABOUT = {
  ar: { t: 'مثاني', start: 'ابدأ بالعربية', body: `<p>«مثاني» تطبيق لقراءة القرآن الكريم وتدبّره، بصفحات مصحف المدينة النبوية متصلةً بتمرير عمودي، مع وضع نصّي بخط حفص يكبَّر ويصغَّر.</p>
<p><b>فيه:</b> التمرير التلقائي، والتلاوة بأصوات عدد من القراء مع تكرار الآية وتظليل الكلمة المقروءة (المطابقة)، وتفسير السعدي، ومعاني الكلمات من «السراج في بيان غريب القرآن»، وتدبرات كل صفحة من «المختصر في تفسير القرآن الكريم».</p>
<p>ومعها: علامة الوقوف، والورد اليومي بختمة تحدد مدتها مع تقارير ورسوم، ومراجعة الحفظ بالتعرّف على التلاوة في جهازك، ومصحف المتشابهات، وكتاب «التبيان في آداب حملة القرآن» للنووي، والبحث في القرآن، ومقاس النظر.</p>
<p>يعمل في المتصفح، ويمكن تثبيته على الشاشة الرئيسية ليعمل كالتطبيق ودون إنترنت فيما قرأته. بلا إعلانات ولا حسابات.</p>` },
  en: { t: 'Mathani', start: 'Start in English', body: `<p><b>Mathani</b> is an app for reading and reflecting on the Noble Qur’an. It shows the pages of the Madinah Mushaf in one continuous vertical scroll, with a text mode in the Hafs script that you can zoom in and out.</p>
<p><b>Features:</b> auto-scroll; recitation by many reciters with verse repetition and word-by-word highlighting; tafsir in your language (Al-Mukhtasar in Interpreting the Noble Qur’an) alongside Tafsir As-Sa‘di in Arabic; meanings of difficult words (in Arabic, from As-Siraj); and reflections (lessons) for every page.</p>
<p>Also: a reading bookmark, a daily reading plan (wird) to complete the Qur’an in the period you choose with reports and charts, memorization review that listens to your recitation on your device, the Mutashabihat (similar verses) Mushaf, a search, and a larger-text mode for the eyes.</p>
<p>It runs in the browser and can be added to your home screen to work like an app, offline for what you have read. No ads, no accounts.</p>` },
  fr: { t: 'Mathani', start: 'Commencer en français', body: `<p><b>Mathani</b> est une application pour lire le Noble Coran et méditer ses sens. Elle présente les pages du Mushaf de Médine en un défilement vertical continu, avec un mode texte en écriture Hafs que l’on peut agrandir ou réduire.</p>
<p><b>Fonctionnalités :</b> défilement automatique ; récitation par de nombreux récitateurs, avec répétition du verset et surlignage mot à mot ; exégèse dans votre langue (Résumé de l’exégèse du noble Coran) à côté de l’exégèse d’As-Sa‘di en arabe ; sens des mots difficiles (en arabe, d’après As-Sirâj) ; et enseignements à méditer pour chaque page.</p>
<p>Et aussi : un signet de lecture, un programme de lecture quotidien (wird) pour achever le Coran dans la durée de votre choix, avec rapports et graphiques, une révision de la mémorisation qui écoute votre récitation sur votre appareil, le Mushaf des passages semblables (mutashâbihât), une recherche et un mode grands caractères.</p>
<p>Elle fonctionne dans le navigateur et peut être ajoutée à l’écran d’accueil pour s’utiliser comme une application, hors ligne pour ce que vous avez déjà lu. Sans publicité ni compte.</p>` },
  es: { t: 'Mathani', start: 'Empezar en español', body: `<p><b>Mathani</b> es una aplicación para leer el Noble Corán y reflexionar sobre él. Muestra las páginas del Mushaf de Medina en un desplazamiento vertical continuo, con un modo de texto en escritura Hafs que puede ampliarse y reducirse.</p>
<p><b>Funciones:</b> desplazamiento automático; recitación por muchos recitadores, con repetición de la aleya y resaltado palabra por palabra; exégesis en su idioma (Compendio de la exégesis del Noble Corán) junto a la exégesis de As-Sa‘di en árabe; significado de las palabras difíciles (en árabe, de As-Siraj); y reflexiones (enseñanzas) para cada página.</p>
<p>Además: un marcador de lectura, un plan de lectura diaria (wird) para completar el Corán en el plazo que usted elija, con informes y gráficos, repaso de la memorización que escucha su recitación en su dispositivo, el Mushaf de las aleyas semejantes (mutashabihat), búsqueda y un modo de letra grande.</p>
<p>Funciona en el navegador y puede añadirse a la pantalla de inicio para usarla como una aplicación, sin conexión para lo que ya ha leído. Sin anuncios ni cuentas.</p>` },
  it: { t: 'Mathani', start: 'Inizia in italiano', body: `<p><b>Mathani</b> è un’applicazione per leggere il Nobile Corano e meditarne i significati. Mostra le pagine del Mushaf di Medina in uno scorrimento verticale continuo, con una modalità testo in scrittura Hafs che si può ingrandire e rimpicciolire.</p>
<p><b>Funzioni:</b> scorrimento automatico; recitazione di molti recitatori, con ripetizione del versetto ed evidenziazione parola per parola; esegesi nella tua lingua (Compendio dell’esegesi del Nobile Corano) accanto all’esegesi di As-Sa‘di in arabo; significato delle parole difficili (in arabo, da As-Siraj); e riflessioni (insegnamenti) per ogni pagina.</p>
<p>Inoltre: un segnalibro di lettura, un piano di lettura quotidiana (wird) per completare il Corano nel periodo che scegli, con resoconti e grafici, un ripasso della memorizzazione che ascolta la tua recitazione sul dispositivo, il Mushaf dei passi simili (mutashabihat), la ricerca e una modalità a caratteri grandi.</p>
<p>Funziona nel browser e può essere aggiunta alla schermata Home per usarla come un’app, anche offline per ciò che hai già letto. Senza pubblicità né account.</p>` },
  ur: { t: 'مثانی', start: 'اردو میں شروع کریں', body: `<p><b>«مثانی»</b> قرآنِ کریم کی تلاوت اور اس میں تدبّر کے لیے ایک ایپ ہے۔ اس میں مدینہ منورہ کے مصحف کے صفحات مسلسل عمودی اسکرول میں دکھائے جاتے ہیں، اور حفص کے رسم الخط میں ایک متنی صورت بھی ہے جسے بڑا اور چھوٹا کیا جا سکتا ہے۔</p>
<p><b>خصوصیات:</b> خودکار اسکرول؛ متعدد قراء کی آواز میں تلاوت، آیت کی تکرار اور پڑھے جانے والے لفظ کی نشان دہی کے ساتھ؛ اردو میں تفسیرِ سعدی اور عربی میں اصل تفسیرِ سعدی؛ مشکل الفاظ کے معانی (عربی میں، «السراج» سے)؛ اور ہر صفحے کے فوائد و تدبرات۔</p>
<p>مزید: تلاوت کا نشان (بُک مارک)، روزانہ ورد کا منصوبہ جس میں آپ ختمِ قرآن کی مدت خود طے کرتے ہیں اور رپورٹیں و چارٹ ملتے ہیں، حفظ کی دہرائی جو آپ کے آلے پر ہی آپ کی تلاوت سنتی ہے، متشابہات والا مصحف، تلاش، اور نظر کے لیے بڑا خط۔</p>
<p>یہ براؤزر میں چلتی ہے اور ہوم اسکرین پر شامل کر کے ایپ کی طرح استعمال ہو سکتی ہے؛ جو پڑھ چکے ہیں وہ انٹرنیٹ کے بغیر بھی کھلتا ہے۔ نہ اشتہارات، نہ اکاؤنٹ۔</p>` },
  id: { t: 'Mathani', start: 'Mulai dalam Bahasa Indonesia', body: `<p><b>Mathani</b> adalah aplikasi untuk membaca dan merenungkan Al-Qur’an Al-Karim. Halaman-halaman Mushaf Madinah ditampilkan dalam satu gulir vertikal yang bersambung, dengan mode teks berhuruf Hafs yang dapat diperbesar dan diperkecil.</p>
<p><b>Fitur:</b> gulir otomatis; murotal oleh banyak qari dengan pengulangan ayat dan penandaan kata yang sedang dibaca; tafsir dalam bahasa Anda (Al-Mukhtashar fi Tafsir Al-Qur’an dan Tafsir As-Sa‘di) di samping Tafsir As-Sa‘di berbahasa Arab; makna kata-kata sulit (berbahasa Arab, dari As-Siraj); serta renungan (pelajaran) untuk setiap halaman.</p>
<p>Juga: penanda bacaan, rencana bacaan harian (wirid) untuk mengkhatamkan Al-Qur’an dalam waktu yang Anda tentukan, lengkap dengan laporan dan grafik, muraja’ah hafalan yang mendengarkan bacaan Anda langsung di perangkat, Mushaf ayat-ayat mutasyabihat, pencarian, dan mode huruf besar.</p>
<p>Berjalan di peramban dan dapat ditambahkan ke layar utama agar seperti aplikasi, serta tetap terbuka tanpa internet untuk bagian yang sudah dibaca. Tanpa iklan dan tanpa akun.</p>` },
  tr: { t: 'Mesânî', start: 'Türkçe başla', body: `<p><b>Mesânî</b>, Kur’an-ı Kerim’i okumak ve üzerinde tefekkür etmek için bir uygulamadır. Medine Mushafı’nın sayfalarını kesintisiz dikey bir kaydırmayla gösterir; ayrıca büyütüp küçültebileceğiniz Hafs yazısıyla bir metin modu vardır.</p>
<p><b>Özellikler:</b> otomatik kaydırma; birçok kâriden tilavet, ayet tekrarı ve okunan kelimenin vurgulanmasıyla; kendi dilinizde tefsir (Kur’an-ı Kerim Tefsiri Muhtasarı ve Türkçeye çevrilmiş Es-Sa‘dî Tefsiri) ile Arapça Es-Sa‘dî Tefsiri; zor kelimelerin anlamları (Arapça, Es-Sirâc’tan); ve her sayfa için tefekkürler (dersler).</p>
<p>Ayrıca: kaldığım yer işareti, Kur’an’ı seçtiğiniz sürede hatmetmek için raporlu ve grafikli günlük vird planı, okuyuşunuzu cihazınızda dinleyen hafız kontrolü, müteşâbih ayetler Mushafı, arama ve büyük yazı modu.</p>
<p>Tarayıcıda çalışır; ana ekrana eklenerek bir uygulama gibi kullanılabilir ve okuduğunuz kısımlar internetsiz de açılır. Reklam yok, hesap yok.</p>` },
  fa: { t: 'مثانی', start: 'شروع به فارسی', body: `<p><b>«مثانی»</b> برنامه‌ای برای خواندن قرآن کریم و تدبر در آن است. صفحه‌های مصحف مدینه را در یک پیمایش عمودی پیوسته نشان می‌دهد و حالت متنی با خط حفص هم دارد که می‌توان آن را بزرگ و کوچک کرد.</p>
<p><b>ویژگی‌ها:</b> پیمایش خودکار؛ تلاوت با صدای قاریان متعدد، همراه با تکرار آیه و برجسته‌شدن واژهٔ در حال تلاوت؛ تفسیر به زبان شما («المختصر فی تفسیر القرآن الکریم» و تفسیر سعدی به ترجمهٔ فارسی) در کنار تفسیر سعدی به عربی؛ معنای واژه‌های دشوار (به عربی، از «السراج»)؛ و تدبرها (فواید) برای هر صفحه.</p>
<p>همچنین: نشانهٔ توقف، برنامهٔ وِرد روزانه برای ختم قرآن در مدتی که خودتان تعیین می‌کنید با گزارش و نمودار، مرور حفظ که تلاوت شما را روی همان دستگاه می‌شنود، مصحف متشابهات، جستجو و حالت خط درشت.</p>
<p>در مرورگر کار می‌کند و می‌توان آن را به صفحهٔ اصلی افزود تا مانند یک برنامه به کار رود؛ آنچه خوانده‌اید بی‌اینترنت هم باز می‌شود. بی تبلیغ و بی حساب کاربری.</p>` },
  ru: { t: 'Мафани', start: 'Начать на русском', body: `<p><b>«Мафани»</b> — приложение для чтения Благородного Корана и размышления над ним. Оно показывает страницы Мединского мусхафа одной непрерывной вертикальной прокруткой, а также имеет текстовый режим шрифтом Хафс, который можно увеличивать и уменьшать.</p>
<p><b>Возможности:</b> автопрокрутка; чтение многими чтецами с повтором аята и подсветкой читаемого слова; тафсир на вашем языке («Аль-Мухтасар фи тафсир аль-Куран аль-Карим» и тафсир ас-Саади в русском переводе) наряду с тафсиром ас-Саади на арабском; значения трудных слов (на арабском, из «Ас-Сираджа»); размышления (уроки) к каждой странице.</p>
<p>А также: закладка, план ежедневного чтения (вирд), чтобы прочитать Коран за выбранный вами срок, с отчётами и графиками, проверка заучивания, которая слушает ваше чтение прямо на устройстве, мусхаф схожих мест, поиск и режим крупного шрифта.</p>
<p>Работает в браузере; её можно добавить на главный экран и пользоваться как приложением, а прочитанное открывается и без интернета. Без рекламы и без учётной записи.</p>` },
};
// للمراسلة والاقتراحات (طلب صاحب التطبيق: في التعريف بكل اللغات)
const CONTACT_MAIL = 'muslm111@gmail.com';
const CONTACT = { ar: 'للمراسلة والاقتراحات:', en: 'For correspondence and suggestions:', fr: 'Pour toute correspondance et suggestion :',
  es: 'Para correspondencia y sugerencias:', it: 'Per corrispondenza e suggerimenti:', ur: 'رابطے اور تجاویز کے لیے:', id: 'Untuk korespondensi dan saran:',
  tr: 'Yazışma ve öneriler için:', fa: 'برای مکاتبه و پیشنهادها:', ru: 'Для переписки и предложений:' };
for (const k in ABOUT) ABOUT[k].body += `<p class="aboutMail"><b>${CONTACT[k]}</b> <a href="mailto:${CONTACT_MAIL}" dir="ltr">${CONTACT_MAIL}</a></p>`;
function setLang(code) {
  try { localStorage.setItem(LANG_KEY, JSON.stringify(code)); } catch {}
  location.reload();
}
// النافذة التعريفية بلغة معيّنة (من شاشة الاختيار أو من فهرس السور)
function showAbout(code, fromPicker) {
  const L0 = LANGS.find(l => l[0] === code) || LANGS[0], A0 = ABOUT[code];
  const ov = document.createElement('div'); ov.id = 'aboutOv'; ov.dir = L0[2]; ov.lang = code; ov.setAttribute('translate', 'no');
  ov.innerHTML = `<div class="aboutCard"><button class="xclose" aria-label="✕">✕</button>
    <div class="aboutLogo">${A0.t}</div><div class="aboutBody">${A0.body}</div>
    ${fromPicker || code !== UL ? `<button class="tb fill aboutGo">${A0.start}</button>` : ''}</div>`;
  document.body.appendChild(ov);
  ov.querySelector('.xclose').onclick = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) ov.remove(); };
  const go = ov.querySelector('.aboutGo'); if (go) go.onclick = () => setLang(code);
}
function showLangPicker(closable) {
  if (document.getElementById('langPick')) return;
  const el = document.createElement('div'); el.id = 'langPick'; el.setAttribute('translate', 'no');
  el.innerHTML = `<div class="lpCard">${closable ? '<button class="xclose" aria-label="✕">✕</button>' : ''}
    <div class="lpLogo">مثاني</div><div class="lpSub">Mathani</div>
    <div class="lpHint" dir="rtl">اختر اللغة · اپنی زبان منتخب کریں</div>
    <div class="lpHint" dir="ltr">Choose your language · Choisissez votre langue · Elija su idioma · Scegli la lingua · Pilih bahasa</div>
    <div class="lpList">${LANGS.map(([c, n, d, about]) => `<div class="lpItem${c === LANG ? ' on' : ''}" dir="${d}" lang="${c}">
      <button class="lpLang" data-l="${c}">${n}</button>
      <button class="lpAbout" data-a="${c}">ⓘ ${about}</button></div>`).join('')}</div></div>`;
  document.body.appendChild(el);
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('xclose')) return el.remove();
    if (b.dataset.l) return b.dataset.l === LANG ? el.remove() : setLang(b.dataset.l);
    if (b.dataset.a) showAbout(b.dataset.a, true);
  };
}
// أول فتح: الواجهة بلغة الجهاز، وبعد الشاشة الافتتاحية تظهر شاشة اللغات (تُغلق بـ ✕ فتبقى لغة الجهاز)
if (FIRST_OPEN) addEventListener('DOMContentLoaded', () => setTimeout(() => showLangPicker(true), 2100));

// ملف ترجمة اللغة المختارة (متزامن، قبل app.js)
if (UL !== 'ar') document.write(`<script src="lang/${UL}.js?v=__BUILD__"><\/script>`);
