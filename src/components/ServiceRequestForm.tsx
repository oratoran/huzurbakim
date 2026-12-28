import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Info,
  Loader2,
  Mail,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { FORM_CITIES, PACKAGES, SERVICES } from '../data/services';

export interface ServiceRequestFormProps {
  selectedServiceId: string;
  selectedPackageId: string;
  onServiceChange: (serviceId: string) => void;
  onPackageChange: (packageId: string) => void;
  selectionNotice?: string | null;
}

type ReportChannel = 'whatsapp' | 'email';

interface SubmitSuccessState {
  referenceCode: string;
  message: string;
  fullName: string;
  city: string;
  cemeteryName: string;
  serviceTitle: string;
  packageName: string;
  reportChannel: ReportChannel;
  deliveryMode?: 'preview' | 'live';
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          language?: string;
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() || '';

export function ServiceRequestForm({
  selectedServiceId,
  selectedPackageId,
  onServiceChange,
  onPackageChange,
  selectionNotice,
}: ServiceRequestFormProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reportChannel, setReportChannel] = useState<ReportChannel>('whatsapp');
  const [citySelect, setCitySelect] = useState('İstanbul');
  const [customCity, setCustomCity] = useState('');
  const [cemeteryName, setCemeteryName] = useState('');
  const [adaParsel, setAdaParsel] = useState('');
  const [notes, setNotes] = useState('');
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [kvkkExpanded, setKvkkExpanded] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot

  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<SubmitSuccessState | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Cloudflare Turnstile betiğini yalnızca VITE_TURNSTILE_SITE_KEY tanımlıysa yükle
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || successData) return;

    let cancelled = false;

    const renderWidget = () => {
      if (cancelled || !window.turnstile || !turnstileContainerRef.current) return;
      if (turnstileWidgetIdRef.current) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {
          // Widget zaten kaldırılmış olabilir
        }
        turnstileWidgetIdRef.current = null;
      }
      turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'light',
        language: 'tr',
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-cf-turnstile="true"]'
    );

    if (window.turnstile) {
      renderWidget();
    } else if (existingScript) {
      existingScript.addEventListener('load', renderWidget);
    } else {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.cfTurnstile = 'true';
      script.addEventListener('load', renderWidget);
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (existingScript) {
        existingScript.removeEventListener('load', renderWidget);
      }
      if (turnstileWidgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {
          // Sessiz temizlik
        }
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [successData]);

  const effectiveCity = citySelect === 'Diğer' ? customCity.trim() : citySelect;
  const currentService = SERVICES.find((s) => s.id === selectedServiceId);
  const currentPackage = PACKAGES.find((p) => p.id === selectedPackageId);

  const handleCopyCode = async () => {
    if (!successData) return;
    try {
      await navigator.clipboard.writeText(successData.referenceCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleResetForm = () => {
    setSuccessData(null);
    setErrorMsg(null);
    setCopiedCode(false);
    setFullName('');
    setPhone('');
    setEmail('');
    setCemeteryName('');
    setAdaParsel('');
    setNotes('');
    setKvkkAccepted(false);
    setWebsite('');
    setTurnstileToken('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg('Lütfen ad ve soyad bilginizi eksiksiz girin.');
      return;
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setErrorMsg('Lütfen geçerli bir telefon veya WhatsApp numarası girin.');
      return;
    }

    if (reportChannel === 'email' && !email.trim()) {
      setErrorMsg('E-posta raporu seçildiğinde e-posta adresi zorunludur.');
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }

    if (effectiveCity.length < 2) {
      setErrorMsg('Lütfen şehir bilgisini belirtin.');
      return;
    }

    if (cemeteryName.trim().length < 2) {
      setErrorMsg('Lütfen mezarlık adını girin.');
      return;
    }

    if (!kvkkAccepted) {
      setErrorMsg('Talebinizi göndermek için KVKK bilgilendirme onayını işaretlemeniz gerekir.');
      return;
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setErrorMsg('Lütfen güvenlik doğrulamasını tamamlayın.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          reportChannel,
          city: effectiveCity,
          cemeteryName: cemeteryName.trim(),
          adaParsel: adaParsel.trim(),
          serviceId: currentService?.id || 'genel-degerlendirme',
          serviceTitle: currentService?.title || 'Genel Değerlendirme',
          packageId: currentPackage?.id || 'tek-seferlik',
          packageName: currentPackage?.name || 'Tek Seferlik',
          notes: notes.trim(),
          kvkkAccepted,
          website, // Honeypot
          turnstileToken,
        }),
      });

      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        referenceCode?: string;
        message?: string;
        error?: string;
        deliveryMode?: 'preview' | 'live';
      } | null;

      if (!response.ok || !result?.ok || !result.referenceCode) {
        if (TURNSTILE_SITE_KEY && window.turnstile && turnstileWidgetIdRef.current) {
          window.turnstile.reset(turnstileWidgetIdRef.current);
          setTurnstileToken('');
        }
        setErrorMsg(
          result?.error || 'Talebiniz şu anda gönderilemedi. Lütfen birkaç dakika sonra tekrar deneyin.'
        );
        return;
      }

      setSuccessData({
        referenceCode: result.referenceCode,
        message:
          result.message || 'Ön inceleme sonrası seçtiğiniz kanaldan dönüş yapılacaktır.',
        fullName: fullName.trim(),
        city: effectiveCity,
        cemeteryName: cemeteryName.trim(),
        serviceTitle: currentService?.title || 'Genel Değerlendirme',
        packageName: currentPackage?.name || 'Tek Seferlik',
        reportChannel,
        deliveryMode: result.deliveryMode,
      });
    } catch {
      setErrorMsg('Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-lg border border-[#D8D3C9] bg-[#FCFBF8] p-6 sm:p-10"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E6EBE3] text-[#3B4A38]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-3xl font-semibold tracking-tight text-[#1F2220]">
              Talebiniz Alındı
            </h3>
            <p className="mt-2 text-base leading-relaxed text-[#4D524E]">
              {successData.message}
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-md border border-[#D8D3C9] bg-[#ECE8E0] p-5">
          <div className="text-xs font-medium text-[#4D524E]">Talep Referans Kodu</div>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
            <code className="font-mono text-xl font-medium tracking-wider text-[#3B4A38] tabular-nums sm:text-2xl">
              {successData.referenceCode}
            </code>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#D8D3C9] bg-[#FCFBF8] px-3.5 py-2 text-xs font-medium text-[#1F2220] transition-colors hover:bg-[#F5F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38] whitespace-nowrap shrink-0"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#3B4A38]" aria-hidden="true" />
                  Kopyalandı
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Kodu Kopyala
                </>
              )}
            </button>
          </div>
        </div>

        <dl className="mt-6 divide-y divide-[#D8D3C9] border-t border-b border-[#D8D3C9] text-sm">
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
            <dt className="text-[#656A66]">Talep Sahibi</dt>
            <dd className="font-medium text-[#1F2220] sm:col-span-2">{successData.fullName}</dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
            <dt className="text-[#656A66]">Konum</dt>
            <dd className="font-medium text-[#1F2220] sm:col-span-2">
              {successData.cemeteryName} · {successData.city}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
            <dt className="text-[#656A66]">Hizmet ve Paket</dt>
            <dd className="font-medium text-[#1F2220] sm:col-span-2">
              {successData.serviceTitle} · {successData.packageName}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
            <dt className="text-[#656A66]">Rapor Kanalı</dt>
            <dd className="font-medium text-[#1F2220] sm:col-span-2">
              {successData.reportChannel === 'whatsapp' ? 'WhatsApp' : 'E-posta'}
            </dd>
          </div>
        </dl>

        {successData.deliveryMode === 'preview' && (
          <div className="mt-5 flex items-start gap-2.5 rounded-md border border-[#D8D3C9] bg-[#F5F3EE] p-3.5 text-xs leading-relaxed text-[#4D524E]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B4A38]" aria-hidden="true" />
            <span>
              Önizleme modu: Sunucu ortam değişkenleri (<code className="font-mono">RESEND_API_KEY</code>,{' '}
              <code className="font-mono">MAIL_FROM</code>, <code className="font-mono">MAIL_TO</code>,{' '}
              <code className="font-mono">TURNSTILE_SECRET_KEY</code>) henüz tanımlanmadığı için gerçek e-posta
              gönderimi yapılmadı; form doğrulaması ve referans kodu üretimi canlıdaki gibi çalıştırıldı.
            </span>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleResetForm}
            className="min-h-[44px] rounded-md bg-[#3B4A38] px-6 py-2.5 text-sm font-medium text-[#FCFBF8] transition-colors hover:bg-[#2E3B2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38] whitespace-nowrap shrink-0"
          >
            Yeni Talep Oluştur
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-lg border border-[#D8D3C9] bg-[#FCFBF8] p-6 sm:p-8 lg:p-10"
    >
      {selectionNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex items-center gap-2.5 rounded-md border border-[#C6CFC2] bg-[#E6EBE3] px-4 py-3 text-sm text-[#2E3B2C]"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{selectionNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-md border border-[#C8A49E] bg-[#FBF2F0] px-4 py-3 text-sm text-[#6E2A22]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Gizli honeypot alanı — insan kullanıcılar görmez ve doldurmaz */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="req-website">Web sitesi</label>
        <input
          id="req-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="space-y-6">
        {/* Rapor Kanalı */}
        <fieldset>
          <legend className="text-sm font-medium text-[#1F2220]">
            Rapor İletim Kanalı <span className="text-[#6E2A22]">*</span>
          </legend>
          <p className="mt-1 text-xs text-[#656A66]">
            Ön inceleme dönüşü ve işlem sonrası fotoğraflı rapor hangi kanaldan paylaşılsın?
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label
              className={`flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-medium transition-colors ${
                reportChannel === 'whatsapp'
                  ? 'border-[#3B4A38] bg-[#E6EBE3] text-[#1F2220]'
                  : 'border-[#D8D3C9] bg-[#FCFBF8] text-[#4D524E] hover:border-[#A8A297]'
              }`}
            >
              <input
                type="radio"
                name="reportChannel"
                value="whatsapp"
                checked={reportChannel === 'whatsapp'}
                onChange={() => setReportChannel('whatsapp')}
                className="sr-only"
              />
              <MessageSquare className="h-4 w-4 text-[#3B4A38]" aria-hidden="true" />
              <span>WhatsApp</span>
            </label>

            <label
              className={`flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-medium transition-colors ${
                reportChannel === 'email'
                  ? 'border-[#3B4A38] bg-[#E6EBE3] text-[#1F2220]'
                  : 'border-[#D8D3C9] bg-[#FCFBF8] text-[#4D524E] hover:border-[#A8A297]'
              }`}
            >
              <input
                type="radio"
                name="reportChannel"
                value="email"
                checked={reportChannel === 'email'}
                onChange={() => setReportChannel('email')}
                className="sr-only"
              />
              <Mail className="h-4 w-4 text-[#3B4A38]" aria-hidden="true" />
              <span>E-posta</span>
            </label>
          </div>
        </fieldset>

        {/* Kişisel İletişim Bilgileri */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="req-full-name" className="block text-sm font-medium text-[#1F2220]">
              Ad Soyad <span className="text-[#6E2A22]">*</span>
            </label>
            <input
              id="req-full-name"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Örn. Ayşe Yılmaz"
              className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] placeholder:text-[#8E938F] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
            />
          </div>

          <div>
            <label htmlFor="req-phone" className="block text-sm font-medium text-[#1F2220]">
              Telefon / WhatsApp <span className="text-[#6E2A22]">*</span>
            </label>
            <input
              id="req-phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="05XX XXX XX XX"
              className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] placeholder:text-[#8E938F] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20 tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor="req-email" className="block text-sm font-medium text-[#1F2220]">
            E-posta{' '}
            {reportChannel === 'email' ? (
              <span className="text-[#6E2A22]">*</span>
            ) : (
              <span className="font-normal text-[#656A66]">(isteğe bağlı)</span>
            )}
          </label>
          <input
            id="req-email"
            name="email"
            type="email"
            required={reportChannel === 'email'}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@alanadi.com"
            className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] placeholder:text-[#8E938F] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
          />
          <p className="mt-1.5 text-xs text-[#656A66]">
            E-posta adresinizi paylaştığınızda talep alındı bilgilendirmesi de gönderilir.
          </p>
        </div>

        {/* Konum Bilgileri */}
        <div className="grid grid-cols-1 gap-5 border-t border-[#E6E2DA] pt-6 sm:grid-cols-2">
          <div>
            <label htmlFor="req-city" className="block text-sm font-medium text-[#1F2220]">
              Şehir <span className="text-[#6E2A22]">*</span>
            </label>
            <select
              id="req-city"
              name="city"
              required
              value={citySelect}
              onChange={(e) => setCitySelect(e.target.value)}
              className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
            >
              {FORM_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          {citySelect === 'Diğer' ? (
            <div>
              <label htmlFor="req-custom-city" className="block text-sm font-medium text-[#1F2220]">
                Şehir Adı <span className="text-[#6E2A22]">*</span>
              </label>
              <input
                id="req-custom-city"
                name="customCity"
                type="text"
                required
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                placeholder="İl adını yazın"
                className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] placeholder:text-[#8E938F] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="req-ada-parsel" className="block text-sm font-medium text-[#1F2220]">
                Ada / Parsel <span className="font-normal text-[#656A66]">(isteğe bağlı)</span>
              </label>
              <input
                id="req-ada-parsel"
                name="adaParsel"
                type="text"
                value={adaParsel}
                onChange={(e) => setAdaParsel(e.target.value)}
                placeholder="Bilmiyorsanız boş bırakabilirsiniz"
                className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] placeholder:text-[#8E938F] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className={citySelect === 'Diğer' ? '' : 'sm:col-span-2'}>
            <label htmlFor="req-cemetery" className="block text-sm font-medium text-[#1F2220]">
              Mezarlık Adı <span className="text-[#6E2A22]">*</span>
            </label>
            <input
              id="req-cemetery"
              name="cemeteryName"
              type="text"
              required
              value={cemeteryName}
              onChange={(e) => setCemeteryName(e.target.value)}
              placeholder="Örn. Karacaahmet Mezarlığı, Zincirlikuyu Mezarlığı"
              className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] placeholder:text-[#8E938F] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
            />
          </div>

          {citySelect === 'Diğer' && (
            <div>
              <label htmlFor="req-ada-parsel-alt" className="block text-sm font-medium text-[#1F2220]">
                Ada / Parsel <span className="font-normal text-[#656A66]">(isteğe bağlı)</span>
              </label>
              <input
                id="req-ada-parsel-alt"
                name="adaParsel"
                type="text"
                value={adaParsel}
                onChange={(e) => setAdaParsel(e.target.value)}
                placeholder="Bilmiyorsanız boş bırakabilirsiniz"
                className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] placeholder:text-[#8E938F] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
              />
            </div>
          )}
        </div>

        {/* Hizmet & Paket Seçimi */}
        <div className="grid grid-cols-1 gap-5 border-t border-[#E6E2DA] pt-6 sm:grid-cols-2">
          <div>
            <label htmlFor="req-service" className="block text-sm font-medium text-[#1F2220]">
              Talep Edilen Hizmet
            </label>
            <select
              id="req-service"
              name="serviceId"
              value={selectedServiceId}
              onChange={(e) => onServiceChange(e.target.value)}
              className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
            >
              {SERVICES.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.title}
                </option>
              ))}
              <option value="genel-degerlendirme">Genel Değerlendirme / Birden Fazla Hizmet</option>
            </select>
          </div>

          <div>
            <label htmlFor="req-package" className="block text-sm font-medium text-[#1F2220]">
              Bakım Paketi
            </label>
            <select
              id="req-package"
              name="packageId"
              value={selectedPackageId}
              onChange={(e) => onPackageChange(e.target.value)}
              className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm text-[#1F2220] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
            >
              {PACKAGES.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} ({pkg.visitCount})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Notlar ve dosya yükleme bilgilendirmesi */}
        <div>
          <label htmlFor="req-notes" className="block text-sm font-medium text-[#1F2220]">
            Notlar ve Yer Tarifi <span className="font-normal text-[#656A66]">(isteğe bağlı)</span>
          </label>
          <textarea
            id="req-notes"
            name="notes"
            rows={4}
            maxLength={1500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Merhumun adı, yakın kapı veya ağaç tarifi, özel çiçek tercihiniz ya da planlamak istediğiniz tarih aralığı..."
            className="mt-1.5 block w-full rounded-md border border-[#D8D3C9] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1F2220] placeholder:text-[#8E938F] transition-colors focus:border-[#3B4A38] focus:outline-none focus:ring-2 focus:ring-[#3B4A38]/20"
          />
          <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-[#656A66]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B4A38]" aria-hidden="true" />
            <span>
              E-posta boyut limitine takılmamak için bu formda dosya yükleme alanı bulunmaz.
              Bakım öncesi ve sonrası fotoğraf raporu işlem tamamlandığında seçtiğiniz WhatsApp veya
              e-posta kanalından paylaşılır.
            </span>
          </p>
        </div>

        {/* Cloudflare Turnstile Widget Alanı */}
        <div className="rounded-md border border-[#D8D3C9] bg-[#F5F3EE] p-4">
          {TURNSTILE_SITE_KEY ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#4D524E]">
                <ShieldCheck className="h-4 w-4 text-[#3B4A38]" aria-hidden="true" />
                <span>Güvenlik Doğrulaması</span>
              </div>
              <div ref={turnstileContainerRef} id="cf-turnstile-container" className="min-h-[65px]" />
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3B4A38]" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#1F2220]">
                  Cloudflare Turnstile Doğrulama Alanı
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#4D524E]">
                  Canlı yayında bu bölüm otomatik gönderimleri engellemek için Turnstile doğrulama
                  kutusunu gösterir (<code className="font-mono">VITE_TURNSTILE_SITE_KEY</code>).
                </p>
              </div>
            </div>
          )}
        </div>

        {/* KVKK Onay Kutusu */}
        <div className="border-t border-[#E6E2DA] pt-5">
          <div className="flex items-start gap-3">
            <input
              id="req-kvkk"
              name="kvkkAccepted"
              type="checkbox"
              required
              checked={kvkkAccepted}
              onChange={(e) => setKvkkAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 rounded border-[#A8A297] accent-[#3B4A38] focus:ring-2 focus:ring-[#3B4A38]/30"
            />
            <div className="text-xs leading-relaxed text-[#4D524E]">
              <label htmlFor="req-kvkk" className="cursor-pointer font-medium text-[#1F2220]">
                Paylaştığım iletişim ve konum bilgilerinin bakım talebimin değerlendirilmesi ve rapor
                iletimi amacıyla işlenmesini kabul ediyorum. <span className="text-[#6E2A22]">*</span>
              </label>
              <button
                type="button"
                onClick={() => setKvkkExpanded((prev) => !prev)}
                className="ml-1.5 inline-flex items-center gap-0.5 font-medium text-[#3B4A38] underline decoration-[#3B4A38]/40 underline-offset-2 hover:text-[#2E3B2C]"
              >
                <span>Kısa aydınlatma metni</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${kvkkExpanded ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {kvkkExpanded && (
                <p className="mt-2 rounded-md border border-[#D8D3C9] bg-[#F5F3EE] p-3 text-xs leading-relaxed text-[#4D524E]">
                  Form aracılığıyla ilettiğiniz ad soyad, telefon/WhatsApp, e-posta, şehir, mezarlık
                  adı ve not bilgileri yalnızca talebinizin ön incelemesi, saha koordinasyonu ve
                  bakım sonrası fotoğraflı raporun ulaştırılması amacıyla kullanılır. Veriler bir
                  veritabanına kaydedilmez ve reklam ya da pazarlama amacıyla üçüncü taraflarla
                  paylaşılmaz.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Gönder Butonu */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#3B4A38] px-6 py-3 text-sm font-semibold text-[#FCFBF8] transition-colors hover:bg-[#2E3B2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4A38] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:min-w-[220px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Gönderiliyor...</span>
              </>
            ) : (
              <span>Bakım Talebi Gönder</span>
            )}
          </button>
          <p className="mt-3 text-xs text-[#656A66]">
            Bu aşamada ödeme alınmaz. Ön inceleme sonrası seçtiğiniz kanaldan kapsam ve teklif
            paylaşılır.
          </p>
        </div>
      </div>
    </form>
  );
}
