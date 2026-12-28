/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Droplets,
  Menu,
  X,
} from 'lucide-react';
import { ServiceRequestForm } from './components/ServiceRequestForm';
import {
  FAQ_ITEMS,
  HERO_MEDIA,
  PACKAGES,
  SERVICE_CATEGORIES,
  SERVICES,
  WORKFLOW_STEPS,
  type CareService,
  type ServiceCategory,
} from './data/services';

function ResilientImage({
  src,
  alt,
  className,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#ECE8E0] p-6 text-center text-[#4D524E] ${className ?? ''}`}
      >
        <Droplets className="mb-3 h-7 w-7 text-[#3B4A38]" aria-hidden="true" />
        <span className="font-display text-lg font-semibold text-[#1F2220]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function EditorialServiceVisual({ service }: { service: CareService }) {
  if (service.image) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#D8D3C9] bg-[#ECE8E0]">
        <ResilientImage
          src={service.image}
          alt={service.imageAlt || service.title}
          fallbackTitle={service.title}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (service.visualVariant === 'lettering') {
    return (
      <div
        aria-hidden="true"
        className="flex aspect-[4/3] w-full flex-col items-center justify-center border-b border-[#D8D3C9] bg-[#ECE8E0] px-6"
      >
        <div className="flex w-full max-w-[230px] flex-col items-center border border-[#C8C1B4] bg-[#F5F3EE] px-6 py-7">
          <div className="font-display text-4xl font-semibold tracking-[0.06em] text-[#1F2220]">
            Aa
          </div>
          <div className="mt-3 h-px w-16 bg-[#3B4A38]/40" />
          <div className="mt-3 text-xs tracking-wide text-[#4D524E]">
            Kalıcı dış mekân yenileme
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex aspect-[4/3] w-full flex-col items-center justify-center border-b border-[#D8D3C9] bg-[#ECE8E0] px-6"
    >
      <svg
        viewBox="0 0 180 120"
        className="h-28 w-44 text-[#3B4A38]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="24" y="22" width="132" height="76" rx="2" stroke="#C8C1B4" strokeWidth="1.2" fill="#F5F3EE" />
        <rect x="38" y="36" width="104" height="48" rx="1" stroke="#3B4A38" strokeOpacity="0.35" strokeWidth="1" />
        <path
          d="M64 60C74 49 86 49 90 60C94 49 106 49 116 60"
          stroke="#3B4A38"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path d="M90 42V76" stroke="#3B4A38" strokeOpacity="0.5" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="90" cy="60" r="2.2" fill="#3B4A38" />
      </svg>
      <span className="mt-2 text-xs tracking-wide text-[#4D524E]">
        Duru su ve doğal kıl fırça
      </span>
    </div>
  );
}

const NAV_LINKS = [
  { href: '#ana-sayfa', label: 'Ana Sayfa' },
  { href: '#hizmetler', label: 'Hizmetler' },
  { href: '#paketler', label: 'Paketler' },
  { href: '#sss', label: 'SSS' },
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('Tümü');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(SERVICES[0].id);
  const [selectedPackageId, setSelectedPackageId] = useState<string>(PACKAGES[0].id);
  const [selectionNotice, setSelectionNotice] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  const filteredServices =
    activeCategory === 'Tümü'
      ? SERVICES
      : SERVICES.filter((service) => service.category === activeCategory);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectService = (service: CareService) => {
    setSelectedServiceId(service.id);
    setSelectionNotice(`"${service.title}" hizmeti talep formuna eklendi.`);
    scrollToSection('talep-olustur');
  };

  const handleSelectPackage = (packageId: string, packageName: string) => {
    setSelectedPackageId(packageId);
    setSelectionNotice(`"${packageName}" bakım paketi talep formuna seçildi.`);
    scrollToSection('talep-olustur');
  };

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#1F2220]">
      {/* Üst Menü — 3 bölgeli sade yapı */}
      <header className="sticky top-0 z-40 border-b border-[#D8D3C9] bg-[#F5F3EE]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Bölge 1: Tek satır marka adı */}
          <a
            href="#ana-sayfa"
            className="font-display text-2xl font-semibold tracking-tight text-[#1F2220] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B4A38]"
          >
            Huzur Bakım
          </a>

          {/* Bölge 2: Masaüstü metin bağlantıları */}
          <nav aria-label="Ana menü" className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#4D524E] underline-offset-8 transition-colors hover:text-[#1F2220] hover:underline whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B4A38]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Bölge 3: Tek ana eylem butonu */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#talep-olustur"
              className="hidden min-h-[40px] items-center rounded-md bg-[#3B4A38] px-4 py-2 text-sm font-medium text-[#FCFBF8] transition-colors hover:bg-[#2E3B2C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38] md:inline-flex"
            >
              Talep Oluştur
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#D8D3C9] bg-[#FCFBF8] text-[#1F2220] transition-colors hover:bg-[#ECE8E0] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobil Açılır Menü */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobil menü"
            className="border-t border-[#D8D3C9] bg-[#FCFBF8] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-[#1F2220] transition-colors hover:bg-[#ECE8E0]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#talep-olustur"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 flex min-h-[44px] items-center justify-center rounded-md bg-[#3B4A38] px-4 text-sm font-medium text-[#FCFBF8] transition-colors hover:bg-[#2E3B2C]"
              >
                Talep Oluştur
              </a>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* 1. Ana Sayfa / Hero */}
        <section id="ana-sayfa" className="scroll-mt-20 border-b border-[#D8D3C9]">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-sm font-medium text-[#3B4A38]">
                  Özenli ve saygılı kabir bakımı
                </p>
                <h1 className="font-display text-balance mt-4 text-[clamp(2.35rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#1F2220]">
                  Sevdiklerinizin kabirleri her mevsim düzenli ve bakımlı kalsın.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-[1.7] text-[#4D524E] sm:text-[17px]">
                  Şehir dışında yaşıyor veya düzenli ziyaret imkânı bulamıyorsanız; temizlik,
                  toprak düzenleme, mermer bakımı ve mevsimlik çiçeklendirme işlemlerini sessiz ve
                  saygılı bir özenle yürütüp işlem sonunda fotoğraflı rapor olarak iletiyoruz.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                  <a
                    href="#talep-olustur"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#3B4A38] px-6 py-3 text-sm font-semibold text-[#FCFBF8] transition-colors hover:bg-[#2E3B2C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38]"
                  >
                    <span>Talep Oluştur</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#hizmetler"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-md border border-[#B9B3A8] bg-transparent px-6 py-3 text-sm font-semibold text-[#1F2220] transition-colors hover:bg-[#ECE8E0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38]"
                  >
                    Hizmetleri İncele
                  </a>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#D8D3C9] pt-5 text-xs text-[#656A66]">
                  <span>Ön inceleme sonrası dönüş</span>
                  <span aria-hidden="true">·</span>
                  <span>Üyelik gerekmez</span>
                  <span aria-hidden="true">·</span>
                  <span>WhatsApp veya e-posta raporlama</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full overflow-hidden rounded-lg border border-[#D8D3C9] bg-[#ECE8E0]">
                  <ResilientImage
                    src={HERO_MEDIA.src}
                    alt={HERO_MEDIA.alt}
                    fallbackTitle="Huzur Bakım"
                    className="aspect-[16/10] h-full w-full object-cover lg:aspect-auto lg:min-h-[440px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Nasıl Çalışır? */}
        <section className="border-b border-[#D8D3C9] bg-[#FCFBF8]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1F2220] sm:text-4xl">
                Nasıl Çalışır?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#4D524E]">
                Üyelik oluşturmadan veya karmaşık adımlarla uğraşmadan üç net aşamada bakım sürecini
                planlayabilirsiniz.
              </p>
            </div>

            <ol className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
              {WORKFLOW_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="flex flex-col border-t border-[#D8D3C9] pt-6"
                >
                  <span className="font-display text-3xl font-medium text-[#3B4A38] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-[#1F2220]">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-[1.7] text-[#4D524E]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            {/* Öne çıkan hizmetler özeti */}
            <div className="mt-14 border-t border-[#D8D3C9] pt-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-baseline">
                <h3 className="text-sm font-semibold text-[#1F2220]">
                  Başlıca Bakım Hizmetlerimiz
                </h3>
                <a
                  href="#hizmetler"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B4A38] underline-offset-4 hover:underline whitespace-nowrap shrink-0"
                >
                  <span>Tüm kapsamı incele</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {SERVICES.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory('Tümü');
                      scrollToSection('hizmetler');
                    }}
                    className="group flex flex-col items-start border-t border-[#E6E2DA] pt-3 text-left transition-colors hover:border-[#3B4A38]"
                  >
                    <span className="text-xs text-[#656A66] tabular-nums">{service.index}</span>
                    <span className="mt-1 text-sm font-medium text-[#1F2220] group-hover:text-[#3B4A38]">
                      {service.title}
                    </span>
                    <span className="mt-1 text-xs text-[#656A66] tabular-nums">
                      {service.estimatedDuration}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Hizmetler */}
        <section id="hizmetler" className="scroll-mt-20 border-b border-[#D8D3C9]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1F2220] sm:text-4xl">
                  Hizmetler
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#4D524E]">
                  Her uygulama kabrin mevcut durumuna göre özenle planlanır. Seçtiğiniz hizmet talep
                  formuna otomatik olarak aktarılır.
                </p>
              </div>

              {/* Etkileşimli kategori filtre düğmeleri */}
              <div
                role="tablist"
                aria-label="Hizmet kategorileri"
                className="flex flex-wrap items-center gap-1 rounded-lg border border-[#D8D3C9] bg-[#ECE8E0] p-1"
              >
                {SERVICE_CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38] ${
                        isActive
                          ? 'bg-[#FCFBF8] text-[#1F2220] shadow-xs'
                          : 'text-[#4D524E] hover:text-[#1F2220]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service) => (
                <article
                  key={service.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[#D8D3C9] bg-[#FCFBF8] transition-colors hover:border-[#B3ACA0]"
                >
                  <EditorialServiceVisual service={service} />

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2 text-xs text-[#656A66]">
                      <span>{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {service.estimatedDuration}
                      </span>
                    </div>

                    <h3 className="font-display mt-2.5 text-2xl font-semibold tracking-tight text-[#1F2220]">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4D524E]">
                      {service.shortDescription}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-[#ECE8E0] pt-4 text-sm leading-relaxed text-[#4D524E]">
                      {service.scope.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check
                            className="mt-1 h-3.5 w-3.5 shrink-0 text-[#3B4A38]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {service.permitNote && (
                      <p className="mt-4 text-xs leading-relaxed text-[#656A66]">
                        Not: {service.permitNote}
                      </p>
                    )}

                    <div className="mt-auto pt-6">
                      <button
                        type="button"
                        onClick={() => handleSelectService(service)}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#3B4A38] bg-transparent px-4 py-2.5 text-sm font-medium text-[#3B4A38] transition-colors hover:bg-[#3B4A38] hover:text-[#FCFBF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38]"
                      >
                        <span>Bu Hizmeti Seç</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Paketler */}
        <section id="paketler" className="scroll-mt-20 border-b border-[#D8D3C9] bg-[#ECE8E0]/60">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1F2220] sm:text-4xl">
                Bakım Paketleri
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#4D524E]">
                İhtiyacınıza göre tek seferlik uygulama veya yıl boyunca süren düzenli bakım planı
                seçebilirsiniz. Net ücret bilgisi saha ve konum ön incelemesinin ardından
                paylaşılır.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {PACKAGES.map((pkg) => (
                <article
                  key={pkg.id}
                  className={`flex flex-col rounded-lg border p-6 sm:p-8 ${
                    pkg.featured
                      ? 'border-[#3B4A38] bg-[#FCFBF8]'
                      : 'border-[#D8D3C9] bg-[#FCFBF8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#656A66]">
                    <span>{pkg.cadence}</span>
                    {pkg.featured && (
                      <span className="font-medium text-[#3B4A38]">Sık tercih edilen plan</span>
                    )}
                  </div>

                  <h3 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#1F2220]">
                    {pkg.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4D524E]">{pkg.summary}</p>

                  <div className="mt-5 border-t border-[#ECE8E0] pt-4 text-xs text-[#656A66]">
                    Kimler için uygun?{' '}
                    <span className="font-medium text-[#1F2220]">{pkg.recommendedFor}</span>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[#4D524E]">
                    {pkg.includedServices.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[#3B4A38]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    <button
                      type="button"
                      onClick={() => handleSelectPackage(pkg.id, pkg.name)}
                      className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38] ${
                        pkg.featured
                          ? 'bg-[#3B4A38] text-[#FCFBF8] hover:bg-[#2E3B2C]'
                          : 'border border-[#D8D3C9] bg-[#F5F3EE] text-[#1F2220] hover:border-[#3B4A38] hover:bg-[#E6EBE3]'
                      }`}
                    >
                      {pkg.name} Paketini Seç
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Karşılaştırma Tablosu */}
            <div className="mt-12 overflow-x-auto rounded-lg border border-[#D8D3C9] bg-[#FCFBF8]">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#D8D3C9] bg-[#F5F3EE]">
                    <th className="px-5 py-3.5 font-semibold text-[#1F2220]">Karşılaştırma</th>
                    {PACKAGES.map((pkg) => (
                      <th key={pkg.id} className="px-5 py-3.5 font-semibold text-[#1F2220]">
                        {pkg.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE8E0] text-[#4D524E]">
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#1F2220]">Planlanan Ziyaret</td>
                    {PACKAGES.map((pkg) => (
                      <td key={pkg.id} className="px-5 py-3.5 tabular-nums">
                        {pkg.visitCount}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#1F2220]">Mevsimlik Çiçeklendirme</td>
                    {PACKAGES.map((pkg) => (
                      <td key={pkg.id} className="px-5 py-3.5">
                        {pkg.seasonalFlowers}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#1F2220]">Yazı ve Taş Kontrolü</td>
                    {PACKAGES.map((pkg) => (
                      <td key={pkg.id} className="px-5 py-3.5">
                        {pkg.letteringControl}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-medium text-[#1F2220]">Fotoğraflı Raporlama</td>
                    {PACKAGES.map((pkg) => (
                      <td key={pkg.id} className="px-5 py-3.5">
                        {pkg.reporting}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 4. SSS */}
        <section id="sss" className="scroll-mt-20 border-b border-[#D8D3C9] bg-[#FCFBF8]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1F2220] sm:text-4xl">
                  Sıkça Sorulan Sorular
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#4D524E]">
                  İdare izni gerektiren işlemler, ada-parsel bilgisi ve fotoğraf raporunun iletim
                  süreci hakkında merak edilenler.
                </p>
              </div>

              <div className="divide-y divide-[#D8D3C9] border-t border-b border-[#D8D3C9] lg:col-span-8">
                {FAQ_ITEMS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${item.id}`}
                        onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                        className="flex min-h-[60px] w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#3B4A38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38]"
                      >
                        <span className="text-base font-medium text-[#1F2220]">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-[#4D524E] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#3B4A38]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div
                          id={`faq-panel-${item.id}`}
                          className="pb-6 pr-8 text-sm leading-[1.75] text-[#4D524E]"
                        >
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Talep Formu */}
        <section id="talep-olustur" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1F2220] sm:text-4xl">
                  Bakım Talebi Oluşturun
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#4D524E]">
                  Formu doldurduktan sonra size özel bir referans kodu oluşturulur. Ekibimiz ön
                  inceleme yaparak seçtiğiniz WhatsApp veya e-posta kanalından sizinle iletişime
                  geçer.
                </p>

                <div className="mt-8 space-y-5 border-t border-[#D8D3C9] pt-6 text-sm leading-relaxed text-[#4D524E]">
                  <div>
                    <h3 className="font-semibold text-[#1F2220]">Ada / Parsel Opsiyoneldir</h3>
                    <p className="mt-1">
                      Ada ve parsel numarasını hatırlamıyorsanız mezarlık adını ve yakın çevreyi
                      notlar kısmına yazmanız yeterlidir.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#1F2220]">Dosya Yükleme Gerekmez</h3>
                    <p className="mt-1">
                      E-posta boyut limitine takılmamak için bu formda dosya eki alınmaz. Bakım
                      sonrası fotoğraflı rapor doğrudan seçtiğiniz kanaldan paylaşılır.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#1F2220]">Onay Öncesi Ücret Alınmaz</h3>
                    <p className="mt-1">
                      Kapsam ve planlama detayları sizinle paylaşılmadan ve onayınız alınmadan
                      herhangi bir işlem başlatılmaz.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                <ServiceRequestForm
                  selectedServiceId={selectedServiceId}
                  selectedPackageId={selectedPackageId}
                  onServiceChange={(id) => {
                    setSelectedServiceId(id);
                    setSelectionNotice(null);
                  }}
                  onPackageChange={(id) => {
                    setSelectedPackageId(id);
                    setSelectionNotice(null);
                  }}
                  selectionNotice={selectionNotice}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Sade Alt Bilgi (Footer) */}
      <footer className="border-t border-[#D8D3C9] bg-[#ECE8E0]/70">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <a
                href="#ana-sayfa"
                className="font-display text-xl font-semibold tracking-tight text-[#1F2220]"
              >
                Huzur Bakım
              </a>
              <p className="mt-1 text-xs text-[#656A66]">
                Saygılı, düzenli ve fotoğraflı raporlama ile mezar bakım hizmeti.
              </p>
            </div>

            <nav aria-label="Alt menü" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#4D524E]">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-[#1F2220]"
                >
                  {link.label}
                </a>
              ))}
              <a href="#talep-olustur" className="font-medium text-[#3B4A38] hover:underline">
                Talep Oluştur
              </a>
            </nav>
          </div>

          <div className="mt-8 border-t border-[#D8D3C9] pt-6 text-xs text-[#656A66]">
            © 2026 Huzur Bakım. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>
    </div>
  );
}
