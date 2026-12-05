import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  Bot,
  Camera,
  CheckCircle2,
  CopyCheck,
  Droplets,
  Flame,
  Globe,
  Navigation,
  Send,
  Sparkles,
  Zap
} from 'lucide-react';
import { useTizgin } from '../context/TizginContext';
import { CATEGORY_META, PRIORITY_META, TASHKENT_SPOTS } from '../data/initialData';
import { getSceneImage } from '../utils/sceneImages';
import CityMap from './CityMap';

export default function ReportView() {
  const {
    state,
    reportEntryMode,
    setReportEntryMode,
    findDuplicate24h,
    confirmDuplicateReport,
    submitNewReport,
    setActiveTab,
    setDispatchFilter
  } = useTizgin();

  // Web Form State
  const [category, setCategory] = useState('electric');
  const [title, setTitle] = useState('Uzilgan tok simi (uchqun chiqmoqda)');
  const [description, setDescription] = useState(
    'Koʻcha yoritish stolbasidan elektr simi uzilib tushgan, atrof xavfli.'
  );
  const [priority, setPriority] = useState('Xavfli');
  const [autoEscalated, setAutoEscalated] = useState(true);
  const [district, setDistrict] = useState('Navoiy sh., Islom Karimov koʻchasi');
  const [coords, setCoords] = useState({ lat: 40.0985, lng: 65.3792 });
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoName, setPhotoName] = useState('Avtomatik namuna rasmi (yoki oʻzingiz yuklang)');
  const [ignoreDuplicate, setIgnoreDuplicate] = useState(false);
  const [justSubmittedId, setJustSubmittedId] = useState(null);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const duplicateBannerRef = useRef(null);
  const botChatScrollRef = useRef(null);

  // Telegram Bot Interactive Simulator State
  const [botStep, setBotStep] = useState(1);
  const [botCategory, setBotCategory] = useState('gas');
  const [botPriority, setBotPriority] = useState('Xavfli');
  const [botSpotIdx, setBotSpotIdx] = useState(2);
  const [botMessages, setBotMessages] = useState([
    {
      from: 'bot',
      text: 'Assalomu alaykum! 🇺🇿 «Tizgin» rasmiy kommunal nazorat botiga xush kelibsiz. Qaysi yoʻnalish boʻyicha nosozlikni koʻrdingiz?'
    }
  ]);

  // Auto-scroll Telegram bot chat container whenever new messages arrive
  useEffect(() => {
    if (botChatScrollRef.current) {
      botChatScrollRef.current.scrollTo({
        top: botChatScrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [botMessages]);

  // Detect 24h duplicate (excluding the ticket just created in this exact session step)
  const duplicateMatch = useMemo(() => {
    if (ignoreDuplicate) return null;
    const found = findDuplicate24h(coords.lat, coords.lng, category);
    if (found && found.id === justSubmittedId) return null;
    return found;
  }, [coords, category, state.reports, ignoreDuplicate, justSubmittedId]);

  useEffect(() => {
    setIgnoreDuplicate(false);
  }, [coords, category]);

  const handleSwitchMode = (mode) => {
    setSubmittedTicket(null);
    setReportEntryMode(mode);
  };

  // Auto-detect dangerous keywords to escalate priority automatically
  const handleTitleOrSubType = (newTitle, forcedPriority = null) => {
    setTitle(newTitle);
    const lower = newTitle.toLowerCase();
    if (
      forcedPriority === 'Xavfli' ||
      lower.includes('gaz siz') ||
      lower.includes('uzilgan tok') ||
      lower.includes('uchqun') ||
      lower.includes('transformator') ||
      lower.includes('portlash')
    ) {
      setPriority('Xavfli');
      setAutoEscalated(true);
    } else if (forcedPriority) {
      setPriority(forcedPriority);
      setAutoEscalated(false);
    } else {
      setAutoEscalated(false);
    }
  };

  const handleCategoryChange = (catId) => {
    setCategory(catId);
    setJustSubmittedId(null);
    const firstSub = CATEGORY_META[catId].subTypes[0];
    handleTitleOrSubType(firstSub.label, firstSub.autoPriority);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMapClick = (lat, lng) => {
    setJustSubmittedId(null);
    setCoords({ lat, lng });
    setDistrict(`Navoiy sh., belgilangan nuqta (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
  };

  // Trigger a guaranteed duplicate spot for easy live demo testing
  const triggerDuplicateDemoSpot = () => {
    const activeExisting = state.reports.find((r) => r.status !== 'Hal qilindi') || state.reports[0];
    if (!activeExisting) return;
    setJustSubmittedId(null);
    setCategory(activeExisting.category);
    setCoords({ lat: activeExisting.lat + 0.0003, lng: activeExisting.lng + 0.0003 });
    setDistrict(activeExisting.district);
    setIgnoreDuplicate(false);
    setTimeout(() => {
      duplicateBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  };

  const handleWebSubmit = (e) => {
    e.preventDefault();
    const created = submitNewReport({
      category,
      title,
      description,
      priority,
      district,
      lat: coords.lat,
      lng: coords.lng,
      photoDataUrl,
      source: 'Veb-platforma'
    });
    setJustSubmittedId(created.id);
    setSubmittedTicket(created);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Telegram Bot step handlers
  const botChooseCategory = (catId) => {
    const meta = CATEGORY_META[catId];
    setBotCategory(catId);
    const autoDanger = catId === 'gas' || catId === 'electric';
    setBotPriority(autoDanger ? 'Xavfli' : 'Shoshilinch');
    setBotMessages((prev) => [
      ...prev,
      { from: 'user', text: `${meta.label}` },
      {
        from: 'bot',
        text: autoDanger
          ? `⚠️ «${meta.label}» tanlandi. Xavfsizlik qoidasiga koʻra gaz sizishi va uzilgan elektr simlariga avtomatik «Xavfli» (150 ball) ustuvorligi tavsiya etiladi. Favqulodda darajani tasdiqlang:`
          : `«${meta.label}» tanlandi. Nosozlikning favqulodda darajasini belgilang:`
      }
    ]);
    setBotStep(2);
  };

  const botChoosePriority = (pri) => {
    setBotPriority(pri);
    setBotMessages((prev) => [
      ...prev,
      { from: 'user', text: `Daraja: ${pri} (+${PRIORITY_META[pri].points} ball)` },
      {
        from: 'bot',
        text: '📷 Endi hodisa joyidan rasm va 📍 GPS-lokatsiyani yuboring (pastdagi tayyor tugmani bosing):'
      }
    ]);
    setBotStep(3);
  };

  const botSendMediaAndGps = () => {
    const spot = TASHKENT_SPOTS[botSpotIdx % TASHKENT_SPOTS.length];
    const jitterLat = spot.lat + (Math.random() - 0.5) * 0.012;
    const jitterLng = spot.lng + (Math.random() - 0.5) * 0.012;
    const sub = CATEGORY_META[botCategory].subTypes[0].label;

    const dup = findDuplicate24h(jitterLat, jitterLng, botCategory);
    if (dup) {
      confirmDuplicateReport(dup.id);
      setBotMessages((prev) => [
        ...prev,
        { from: 'user', text: `📷 Foto-dalil + 📍 GPS (${spot.name})` },
        {
          from: 'bot',
          text: `ℹ️ Diqqat! Ushbu nuqtadan oxirgi 24 soatda #${dup.id} murojaati tushgan. Sizning xabaringiz +1 tasdiqlovchi ovoz sifatida qoʻshildi va hamyoningizga +15 ball yozildi!`
        }
      ]);
      setBotStep(4);
      return;
    }

    const created = submitNewReport({
      category: botCategory,
      title: sub,
      description: `Telegram-bot (@TizginGovBot) orqali rasm va GPS koordinata bilan yuborildi.`,
      priority: botPriority,
      district: spot.name,
      lat: jitterLat,
      lng: jitterLng,
      photoDataUrl: '',
      source: 'Telegram-bot'
    });

    setBotSpotIdx((i) => i + 1);
    setBotMessages((prev) => [
      ...prev,
      { from: 'user', text: `📷 Foto-dalil + 📍 GPS (${spot.name})` },
      {
        from: 'bot',
        text: `✅ Qabul qilindi! Murojaat raqami: #${created.id}. Avtomatik tarzda «${CATEGORY_META[botCategory].agencyName}» dispetcherlik paneliga va jonli xaritaga joylandi. Muammo hal boʻlgach +${PRIORITY_META[botPriority].points} ball olasiz!`
      }
    ]);
    setSubmittedTicket(created);
    setBotStep(4);
  };

  const resetBotFlow = () => {
    setBotStep(1);
    setBotMessages([
      {
        from: 'bot',
        text: 'Yangi murojaat uchun kommunal yoʻnalishni tanlang:'
      }
    ]);
  };

  const previewSrc =
    photoDataUrl || getSceneImage(category, 'before', `${district} • Namuna tasvir`);

  return (
    <div className="space-y-6">
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Murojaat yuborish va Telegram-bot integratsiyasi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Rasm va GPS-lokatsiya bilan yuboring — tizim 24 soatlik dublikatni tekshiradi va masʼul idoraga yoʻnaltiradi
          </p>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => handleSwitchMode('web')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              reportEntryMode === 'web'
                ? 'bg-gov-navy text-white dark:bg-blue-600 shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Sayt orqali murojaat</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('bot')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              reportEntryMode === 'bot'
                ? 'bg-sky-500 text-slate-950 shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Telegram-bot simulyatori</span>
          </button>
        </div>
      </div>

      {/* Recently Created Ticket Confirmation Banner */}
      {submittedTicket && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="text-sm">
              <span className="font-extrabold text-emerald-900 dark:text-emerald-200">
                #{submittedTicket.id} murojaati tizimga qoʻshildi!
              </span>{' '}
              <span className="text-emerald-800 dark:text-emerald-300">
                U jonli xaritada va «{CATEGORY_META[submittedTicket.category].agencyName}» panelida paydo boʻldi.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setDispatchFilter(submittedTicket.category);
                setActiveTab('dispatch');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              Idora panelida koʻrish →
            </button>
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-slate-700 text-xs font-bold"
            >
              Xaritada koʻrish
            </button>
          </div>
        </div>
      )}

      {/* MODE A: WEB REPORT FORM */}
      {reportEntryMode === 'web' ? (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Form */}
          <form
            onSubmit={handleWebSubmit}
            className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5"
          >
            {/* 1. Category */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                1. Yoʻnalishni tanlang
              </label>
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  { id: 'water', icon: Droplets, activeCls: 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200' },
                  { id: 'gas', icon: Flame, activeCls: 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200' },
                  { id: 'electric', icon: Zap, activeCls: 'border-red-600 bg-red-50/80 dark:bg-red-950/40 text-red-800 dark:text-red-200' }
                ].map((c) => {
                  const Icon = c.icon;
                  const meta = CATEGORY_META[c.id];
                  const selected = category === c.id;
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => handleCategoryChange(c.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition flex flex-col gap-1.5 ${
                        selected
                          ? c.activeCls
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="w-5 h-5" />
                        <span className="text-[11px] font-bold opacity-75">{meta.agencyName}</span>
                      </div>
                      <div className="font-extrabold text-sm">{meta.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Typical Sub-issues */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Tezkor muammo tavsifi (yoki oʻzingiz yozing)
              </label>
              <div className="flex flex-wrap gap-2 mb-2.5">
                {CATEGORY_META[category].subTypes.map((st) => (
                  <button
                    type="button"
                    key={st.label}
                    onClick={() => handleTitleOrSubType(st.label, st.autoPriority)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      title === st.label
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600 dark:border-blue-600'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleOrSubType(e.target.value)}
                placeholder="Muammo sarlavhasi..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* 2. Emergency Level */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  2. Favqulodda darajasi
                </label>
                {autoEscalated && priority === 'Xavfli' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 dark:text-red-400">
                    <Sparkles className="w-3.5 h-3.5" /> Yuqori xavf avtomatik belgilandi
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {(['Oddiy', 'Shoshilinch', 'Xavfli']).map((lvl) => {
                  const active = priority === lvl;
                  const pts = PRIORITY_META[lvl].points;
                  return (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => {
                        setPriority(lvl);
                        setAutoEscalated(false);
                      }}
                      className={`p-3 rounded-2xl border-2 text-left transition ${
                        active
                          ? lvl === 'Xavfli'
                            ? 'border-red-600 bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200'
                            : lvl === 'Shoshilinch'
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200'
                            : 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="font-extrabold text-sm">{lvl}</div>
                      <div className="text-[11px] opacity-80 font-semibold mt-0.5">Mukofot: +{pts} ball</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Photo Upload + Preview */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                3. Rasm yuklash (kamera yoki galereyadan)
              </label>
              <div className="grid sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-5 h-28 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900">
                  <img src={previewSrc} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <div className="sm:col-span-7 space-y-2">
                  <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-blue-400 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-950/20 text-blue-700 dark:text-sky-300 text-xs sm:text-sm font-bold cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-950/40 transition">
                    <Camera className="w-4 h-4" />
                    <span>Kamera / Galereyadan rasm tanlash</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    📎 {photoName}
                  </p>
                </div>
              </div>
            </div>

            {/* Additional Description */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Qoʻshimcha moʻljal / izoh
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* 24-HOUR DUPLICATE WARNING */}
            {duplicateMatch && (
              <div
                ref={duplicateBannerRef}
                className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-400 dark:border-amber-600 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <AlertOctagon className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm">
                    <div className="font-extrabold text-amber-900 dark:text-amber-200">
                      Dublikat aniqlandi (oxirgi 24 soat ichida)!
                    </div>
                    <p className="text-amber-800 dark:text-amber-300 mt-0.5">
                      Ushbu GPS nuqta yaqinida <strong>#{duplicateMatch.id}</strong> ({duplicateMatch.title}) boʻyicha
                      faol murojaat mavjud ({duplicateMatch.confirmations} kishi tasdiqlagan). Yangi takroriy ariza
                      ochish oʻrniga tasdiqlovchi ovoz qoʻshishingiz mumkin:
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => confirmDuplicateReport(duplicateMatch.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs"
                  >
                    <CopyCheck className="w-4 h-4" />
                    <span>+1 Tasdiqlovchi ovoz sifatida qoʻshish (+15 ball)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIgnoreDuplicate(true)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-amber-300 dark:border-slate-700 text-xs font-bold"
                  >
                    Bu boshqa nosozlik — alohida yuborish
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gov-navy hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-extrabold text-sm sm:text-base shadow-lg transition flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Murojaatni «{CATEGORY_META[category].agencyName}»ga yuborish</span>
            </button>
          </form>

          {/* Right GPS Map Picker */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4 flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  4. GPS-lokatsiyani xaritadan belgilang
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Xarita ustiga bosing — koʻk nishon aniq koordinatani oladi
                </p>
              </div>
              <button
                type="button"
                onClick={triggerDuplicateDemoSpot}
                className="px-2.5 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 text-[11px] font-bold hover:bg-amber-200 transition whitespace-nowrap"
              >
                🔍 Dublikat test nuqtasi
              </button>
            </div>

            <CityMap
              reports={state.reports}
              heightClass="h-[310px]"
              pickerCoords={coords}
              focusCoords={coords}
              onPickLocation={handleMapClick}
              scrollWheelZoom={false}
            />

            {duplicateMatch && (
              <div className="px-3 py-2 rounded-xl bg-amber-100/90 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700 text-xs font-bold text-amber-900 dark:text-amber-200">
                ⚠️ Tanlangan nuqtada faol #{duplicateMatch.id} arizasi mavjud — chap formadagi dublikat oynasidan tasdiqlashingiz mumkin.
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-500 dark:text-slate-400">Tanlangan manzil:</span>
                <span className="font-mono font-bold text-blue-600 dark:text-sky-400">
                  {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                </span>
              </div>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {TASHKENT_SPOTS.slice(0, 4).map((s) => (
                  <button
                    type="button"
                    key={s.name}
                    onClick={() => {
                      setJustSubmittedId(null);
                      setCoords({ lat: s.lat, lng: s.lng });
                      setDistrict(s.name);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold hover:border-blue-500 transition"
                  >
                    📍 {s.name.replace('Navoiy sh., ', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* MODE B: INTERACTIVE TELEGRAM BOT SIMULATOR */
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Phone Frame */}
          <div className="lg:col-span-6 mx-auto w-full max-w-md bg-slate-900 text-white rounded-[34px] p-3.5 shadow-2xl border-4 border-slate-800">
            <div className="bg-[#0e1621] rounded-[26px] overflow-hidden flex flex-col h-[530px]">
              {/* Telegram Top Bar */}
              <div className="px-4 py-3 bg-[#17212b] border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-sky-500 flex items-center justify-center font-extrabold text-slate-950">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold flex items-center gap-1">
                      @TizginGovBot
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300">rasmiy</span>
                    </div>
                    <div className="text-[11px] text-emerald-400">bot • doimiy onlayn</div>
                  </div>
                </div>
                <button
                  onClick={resetBotFlow}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  /start
                </button>
              </div>

              {/* Chat Messages */}
              <div
                ref={botChatScrollRef}
                className="flex-1 p-4 overflow-y-auto space-y-3 text-xs sm:text-sm"
              >
                {botMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl leading-relaxed ${
                        m.from === 'user'
                          ? 'bg-[#2b5278] text-white rounded-br-sm'
                          : 'bg-[#182533] text-slate-100 border border-slate-800 rounded-bl-sm'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Inline Bot Keyboard */}
              <div className="p-3 bg-[#17212b] border-t border-slate-800 space-y-2">
                {botStep === 1 && (
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => botChooseCategory('water')}
                      className="py-2.5 px-2 rounded-xl bg-[#242f3d] hover:bg-blue-600 text-xs font-bold transition"
                    >
                      💧 Suv
                    </button>
                    <button
                      onClick={() => botChooseCategory('gas')}
                      className="py-2.5 px-2 rounded-xl bg-[#242f3d] hover:bg-amber-500 hover:text-slate-950 text-xs font-bold transition"
                    >
                      🔥 Gaz
                    </button>
                    <button
                      onClick={() => botChooseCategory('electric')}
                      className="py-2.5 px-2 rounded-xl bg-[#242f3d] hover:bg-red-600 text-xs font-bold transition"
                    >
                      ⚡ Elektr
                    </button>
                  </div>
                )}

                {botStep === 2 && (
                  <div className="grid grid-cols-3 gap-2">
                    {(['Oddiy', 'Shoshilinch', 'Xavfli']).map((p) => (
                      <button
                        key={p}
                        onClick={() => botChoosePriority(p)}
                        className={`py-2.5 px-2 rounded-xl text-xs font-bold transition ${
                          botPriority === p
                            ? 'bg-sky-500 text-slate-950'
                            : 'bg-[#242f3d] hover:bg-slate-700 text-white'
                        }`}
                      >
                        {p} (+{PRIORITY_META[p].points})
                      </button>
                    ))}
                  </div>
                )}

                {botStep === 3 && (
                  <button
                    onClick={botSendMediaAndGps}
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm transition flex items-center justify-center gap-2"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>📷 Rasm + 📍 GPS lokatsiyani bir bosishda yuborish</span>
                  </button>
                )}

                {botStep === 4 && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={resetBotFlow}
                      className="py-2.5 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs"
                    >
                      + Yangi xabar yuborish
                    </button>
                    <button
                      onClick={() => setActiveTab('dispatch')}
                      className="py-2.5 rounded-xl bg-[#242f3d] text-white font-bold text-xs"
                    >
                      Idora panelini ochish →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bot Architecture Info */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 text-xs font-bold">
              30 soniyada ilovasiz murojaat
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Telegram-bot qanday ishlaydi?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Aholining aksariyat qismi qoʻshimcha mobil ilova yuklab olishni xohlamaydi. Shu bois
              <strong> @TizginGovBot</strong> orqali 3 ta tugma bilan rasm va geolokatsiya yuboriladi —
              murojaat shu zahoti yagona veb-xaritaga hamda tegishli kommunal idora dispetcheriga tushadi.
            </p>

            <div className="space-y-3">
              {[
                {
                  step: '01',
                  title: 'Avtomatik idoraviy yoʻnaltirish',
                  desc: 'Suv → «Suv idorasi», Gaz → «Gaz idorasi (104)», Elektr → «Elektr tarmoqlari» navbatchi qismiga.'
                },
                {
                  step: '02',
                  title: 'Xavfli holatlarda ustuvor signal',
                  desc: 'Gaz sizib chiqishi yoki uzilgan tok simi haqidagi xabarlar dispetcher ekranida qizil «Xavfli» maqomida birinchi oʻringa chiqadi.'
                },
                {
                  step: '03',
                  title: '24 soatlik intellektual dublikat filtri',
                  desc: 'Bir xil nuqtadan tushgan takroriy xabarlar brigadani chalgʻitmaydi — ular mavjud arizaga tasdiqlovchi ovoz sifatida birlashtiriladi.'
                },
                {
                  step: '04',
                  title: 'Ikki tomonlama teskari aloqa',
                  desc: 'Ishchi guruh «Keyin» rasmini yuklagach, bot fuqaroga fotohisobot yuborib, ish sifatini tasdiqlashni soʻraydi va ball beradi.'
                }
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex gap-3.5"
                >
                  <span className="text-sm font-black text-blue-600 dark:text-sky-400">{item.step}</span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
