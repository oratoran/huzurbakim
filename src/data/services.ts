export type ServiceCategory =
  | 'Tümü'
  | 'Temizlik & Düzen'
  | 'Taş & Yazı Bakımı'
  | 'Bitkilendirme';

export interface CareService {
  id: string;
  index: string;
  title: string;
  category: Exclude<ServiceCategory, 'Tümü'>;
  shortDescription: string;
  scope: string[];
  estimatedDuration: string;
  image?: string;
  imageAlt?: string;
  visualVariant?: 'water-stone' | 'lettering';
  permitNote?: string;
}

export interface CarePackage {
  id: string;
  name: string;
  cadence: string;
  summary: string;
  recommendedFor: string;
  includedServices: string[];
  reporting: string;
  visitCount: string;
  seasonalFlowers: string;
  letteringControl: string;
  featured?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface WorkflowStep {
  number: string;
  title: string;
  description: string;
}

export const HERO_MEDIA = {
  src: '/src/assets/images/hero_olive_stone_1798318297947.jpg',
  alt: 'Zeytin ve servi ağaçlarıyla çevrili, gün ışığında sakin taş mezarlık yolu',
};

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Talep Formu',
    description:
      'Şehir, mezarlık adı ve tercih ettiğiniz bakım kapsamını birkaç dakikada iletin. Ada ve parsel bilgisini hatırlamıyorsanız bu alanı boş bırakabilirsiniz.',
  },
  {
    number: '02',
    title: 'Saha İncelemesi ve Bakım',
    description:
      'Ekibimiz kabir yerini teyit eder, kapsam ve uygun zamanı sizinle paylaşır. Onayınızın ardından özenli ve saygılı bakım uygulaması gerçekleştirilir.',
  },
  {
    number: '03',
    title: 'Fotoğraflı Rapor İletimi',
    description:
      'Bakım tamamlandığında işlem öncesi ve sonrası fotoğraflar, seçtiğiniz WhatsApp veya e-posta kanalından düzenli bir rapor halinde tarafınıza ulaştırılır.',
  },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Tümü',
  'Temizlik & Düzen',
  'Taş & Yazı Bakımı',
  'Bitkilendirme',
];

export const SERVICES: CareService[] = [
  {
    id: 'temel-temizlik',
    index: '01',
    title: 'Temel Temizlik',
    category: 'Temizlik & Düzen',
    shortDescription:
      'Çevre temizliği, kuru yaprak ve yüzey tozunun uzaklaştırılması ile düzenli suyla yıkama işlemi.',
    scope: [
      'Kabir çevresindeki kuru yaprak, dal ve yabancı atıkların toplanması',
      'Mezar taşı ve bordür yüzeylerinin yumuşak fırça ve duru suyla yıkanması',
      'Suluk veya küçük aksesuarların temizlenip düzenli yerleştirilmesi',
    ],
    estimatedDuration: '45 – 60 dakika',
    visualVariant: 'water-stone',
  },
  {
    id: 'yabani-ot-toprak-duzenleme',
    index: '02',
    title: 'Yabani Ot & Toprak Düzenleme',
    category: 'Temizlik & Düzen',
    shortDescription:
      'Kökten yabani ot temizliği, toprak havalandırma ve mevcut seviyenin düzgün biçimde tazelenmesi.',
    scope: [
      'Yabani ot ve zararlı bitkilerin toprağa zarar vermeden temizlenmesi',
      'Toprağın çapalanarak havalandırılması ve tesviyesinin yapılması',
      'Gerektiğinde üst katmana ek bahçe toprağı ilavesi ve sulama',
    ],
    estimatedDuration: '60 – 90 dakika',
    image: '/src/assets/images/service_garden_soil_1798318298353.jpg',
    imageAlt: 'Taş bordür içinde temizlenmiş, düzeltilmiş koyu bahçe toprağı ve sulama kabı',
  },
  {
    id: 'mermer-bakimi',
    index: '03',
    title: 'Mermer Bakımı',
    category: 'Taş & Yazı Bakımı',
    shortDescription:
      'Taşı aşındırmayan özel doğal yöntemlerle yosun, kararma ve yüzey kirlerinin nazikçe arındırılması.',
    scope: [
      'Asidik olmayan, mermer dostu solüsyonla yosun ve liken temizliği',
      'Doğal kıl fırçayla derz ve köşe birikintilerinin arındırılması',
      'Kurulama sonrası taş yüzeyinde koruyucu son kontrol',
    ],
    estimatedDuration: '90 – 120 dakika',
    image: '/src/assets/images/service_marble_care_1798318297847.jpg',
    imageAlt: 'Doğal kıl fırça ve temiz su ile nazikçe temizlenen açık renkli mermer yüzey',
    permitNote: 'Derin onarım veya taş değişimi gerektiren haller belediye/idare iznine tabidir.',
  },
  {
    id: 'yazi-boyama',
    index: '04',
    title: 'Yazı Boyama',
    category: 'Taş & Yazı Bakımı',
    shortDescription:
      'Zamanla silikleşen isim, tarih ve duaların dış mekâna dayanıklı boya ile okunaklı hâle getirilmesi.',
    scope: [
      'Eski dökülen boya kalıntılarının yüzeyi çizmeden temizlenmesi',
      'Taş rengine uyumlu siyah, koyu gri veya altın tonlarında yenileme',
      'Hava koşullarına dayanıklı dış cephe boyası ile özenli rötüş',
    ],
    estimatedDuration: '60 – 90 dakika',
    visualVariant: 'lettering',
    permitNote: 'Mevcut yazının yenilenmesi kapsamındadır; yeni metin veya kitabe değişikliği idari onaya tabidir.',
  },
  {
    id: 'mevsimlik-ciceklendirme',
    index: '05',
    title: 'Mevsimlik Çiçeklendirme',
    category: 'Bitkilendirme',
    shortDescription:
      'İklim ve mevsime dayanıklı, sade ve bakımlı çiçeklerin toprak hazırlığı sonrası dikimi.',
    scope: [
      'Mevsim koşullarına uygun sade çiçek veya yer örtücü bitki seçimi',
      'Dikim öncesi toprak nemlendirmesi ve düzenli yerleşim',
      'İlk can suyu verilmesi ve bakım sonrası fotoğraflı onay',
    ],
    estimatedDuration: '45 – 75 dakika',
    image: '/src/assets/images/service_seasonal_flowers_1798318297756.jpg',
    imageAlt: 'Kireçtaşı bordür kenarında koyu toprağa dikilmiş sade beyaz mevsimlik çiçekler ve zeytin dalları',
  },
];

export const PACKAGES: CarePackage[] = [
  {
    id: 'tek-seferlik',
    name: 'Tek Seferlik',
    cadence: 'İhtiyaca göre tek ziyaret',
    summary:
      'Bayram öncesi, anma günü veya şehir dışından yaptırılmak istenen tek seferlik kapsamlı bakım.',
    recommendedFor: 'Kısa süreli kontrol veya ilk deneme talepleri',
    includedServices: [
      'Temel temizlik ve suyla yıkama',
      'Yabani ot temizliği ve yüzey toprak düzenleme',
      'İsteğe bağlı ek hizmet seçimi (mermer, yazı, çiçek)',
    ],
    reporting: 'Öncesi / sonrası fotoğraf raporu',
    visitCount: '1 ziyaret',
    seasonalFlowers: 'İsteğe bağlı eklenir',
    letteringControl: 'Durum gözlemi paylaşılır',
  },
  {
    id: 'donemsel',
    name: 'Dönemsel',
    cadence: 'Yılda 4 planlı ziyaret',
    summary:
      'Mevsim geçişlerinde ve belirlediğiniz özel günlerde düzenli temizlik, kontrol ve bitki bakımı.',
    recommendedFor: 'Yıl boyunca kabrin düzenli kalmasını isteyen aileler',
    includedServices: [
      'Her ziyarette temel temizlik ve yabani ot arındırma',
      'Yılda 2 kez mevsimlik toprak tazeleme ve çiçeklendirme',
      'Taş yüzeyi ve yazı okunaklılığı için mevsimlik kontrol',
    ],
    reporting: 'Her ziyaret sonrası fotoğraflı rapor',
    visitCount: '4 ziyaret / yıl',
    seasonalFlowers: '2 mevsim geçişinde dahil',
    letteringControl: 'Rutin kontrol ve bilgilendirme',
    featured: true,
  },
  {
    id: 'yillik',
    name: 'Yıllık',
    cadence: 'Aylık takip, yılda 12 ziyaret',
    summary:
      'Uzaktan yaşayan aileler için kesintisiz bakım takibi, mevsimlik dikim ve taş koruma planı.',
    recommendedFor: 'Düzenli ziyaret imkânı bulamayan aileler',
    includedServices: [
      'Aylık temizlik, yabani ot kontrolü ve sulama',
      '4 mevsimlik çiçeklendirme ve toprak güçlendirme',
      'Yılda 1 kez kapsamlı mermer temizliği ve yazı rötüş kontrolü',
    ],
    reporting: 'Aylık öncelikli fotoğraf raporu',
    visitCount: '12 ziyaret / yıl',
    seasonalFlowers: '4 mevsim yenileme dahil',
    letteringControl: 'Yıllık rötüş kontrolü dahil',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'belediye-izni',
    question: 'Hangi işlemler belediye veya mezarlık idaresi iznine tabidir?',
    answer:
      'Rutin temizlik, yabani ot alımı, yüzey yıkama ve mevsimlik çiçeklendirme işlemleri olağan bakım kapsamındadır. Ancak yeni mezar taşı yapımı, mermer blok değişimi, temel/çevre duvarı tadilatı, büyük ağaç dikimi veya mevcut kitabe bilgisinin değiştirilmesi gibi yapısal müdahaleler ilgili belediye ya da mezarlık müdürlüğünün önceden vereceği yazılı izne tabidir. Saha incelemesi sırasında izin gerektiren bir durum tespit edilirse işlem öncesinde size açıkça bilgi verilir.',
  },
  {
    id: 'ada-parsel',
    question: 'Ada ve parsel bilgisini bilmiyorsam talep oluşturabilir miyim?',
    answer:
      'Evet. Ada ve parsel bilgisi formda tamamen isteğe bağlıdır. Mezarlık adını ve biliyorsanız merhumun adı-soyadı veya yakın tarif bilgisini (kapı numarası, ağaç/çeşme yakını gibi) notlar bölümüne yazabilirsiniz. Ekibimiz ön inceleme aşamasında yer teyidi için sizinle iletişime geçer.',
  },
  {
    id: 'fotograf-raporu',
    question: 'Bakım sonrası fotoğraf raporu bana nasıl ulaştırılır?',
    answer:
      'Uygulama tamamlandığında kabrin bakım öncesi ve bakım sonrası görünümünü gösteren net fotoğraflar, talep formunda seçtiğiniz WhatsApp numarası veya e-posta adresine gönderilir. Böylece şehir dışında olsanız dahi yapılan çalışmayı doğrudan görebilirsiniz.',
  },
  {
    id: 'dosya-yukleme',
    question: 'Talep formunda neden fotoğraf veya dosya yükleme alanı yok?',
    answer:
      'E-posta iletimlerinde boyut sınırına takılmamak ve talebinizin güvenle ulaşmasını sağlamak için ilk formda dosya eki alınmamaktadır. Ön inceleme sırasında konum veya kabir fotoğrafı paylaşmak isterseniz, size ulaştığımız WhatsApp hattı veya e-posta yanıtı üzerinden doğrudan iletebilirsiniz.',
  },
  {
    id: 'ucretlendirme',
    question: 'Ücretlendirme ve ödeme süreci nasıl ilerler?',
    answer:
      'Talep formunuz bize ulaştığında herhangi bir ödeme talep edilmez. Ekibimiz seçtiğiniz hizmet, mezarlığın konumu ve saha koşullarını değerlendirdikten sonra kapsamı ve net teklifi tercih ettiğiniz iletişim kanalından paylaşır. Bakım yalnızca açık onayınızdan sonra planlanır.',
  },
  {
    id: 'kvkk',
    question: 'Paylaştığım iletişim bilgileri nasıl korunur?',
    answer:
      'Ad soyad, telefon, e-posta ve mezarlık konumu gibi bilgiler yalnızca bakım talebinizin değerlendirilmesi, saha koordinasyonu ve işlem sonrası raporun size iletilmesi amacıyla kullanılır. Bilgileriniz üçüncü kişi veya reklam ağlarıyla paylaşılmaz.',
  },
];

export const FORM_CITIES = [
  'İstanbul',
  'Ankara',
  'İzmir',
  'Bursa',
  'Antalya',
  'Adana',
  'Konya',
  'Kocaeli',
  'Mersin',
  'Eskişehir',
  'Diğer',
];
