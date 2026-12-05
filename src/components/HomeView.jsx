import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  Search,
  Send,
  Shield,
  Users,
  Wallet,
  Zap
} from 'lucide-react';
import { useTizgin } from '../context/TizginContext';
import { CATEGORY_META, PRIORITY_META } from '../data/initialData';
import CityMap from './CityMap';

export default function HomeView() {
  const { state, navigateToReport, setActiveTab, setDispatchFilter } = useTizgin();
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusCoords, setFocusCoords] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const resolvedDynamicCount = useMemo(() => {
    const resolvedInSample = state.reports.filter((r) => r.status === 'Hal qilindi').length;
    return 13640 + resolvedInSample;
  }, [state.reports]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.reports.filter((r) => {
      if (catFilter !== 'all' && r.category !== catFilter) return false;
      if (statusFilter === 'active' && r.status === 'Hal qilindi') return false;
      if (statusFilter === 'resolved' && r.status !== 'Hal qilindi') return false;
      if (
        q &&
        !r.id.toLowerCase().includes(q) &&
        !r.title.toLowerCase().includes(q) &&
        !r.district.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.reports, catFilter, statusFilter, searchQuery]);

  const formatMlnUzs = (uzs) => {
    return (uzs / 1_000_000).toFixed(2) + ' mln soʻm';
  };

  return (
    <div className="space-y-8">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gov-navy via-blue-900 to-slate-900 text-white p-6 sm:p-10 shadow-xl border border-blue-800/40">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-semibold text-sky-300">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Yagona jamoatchilik kommunal nazorati ekotizimi</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight tracking-tight">
              Tizgin — Muammoni koʻrdingizmi?{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-emerald-300">
                Xabar bering, mukofot oling!
              </span>
            </h1>

            <p className="text-slate-200/90 text-sm sm:text-base max-w-2xl leading-relaxed">
              Suv quvurlari yorilishi, gaz sizib chiqishi hamda elektr tarmoqlaridagi (uzilgan simlar,
              transformatorlar, tok stolbalari) nosozliklarni rasm va GPS-lokatsiya bilan yuboring.
              Murojaatingiz avtomatik tarzda masʼul idoraga yoʻnaltiriladi va hal boʻlgach ball,
              sertifikat hamda kommunal kompensatsiya taqdim etiladi.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => navigateToReport('bot')}
                className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-lg shadow-sky-500/25 transition"
              >
                <Bot className="w-5 h-5" />
                <span>Telegram-bot orqali xabar berish</span>
              </button>

              <button
                onClick={() => navigateToReport('web')}
                className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-lg shadow-emerald-500/25 transition"
              >
                <Send className="w-4 h-4" />
                <span>Saytda murojaat qoldirish</span>
              </button>
            </div>
          </div>

          {/* Right Domain Cards */}
          <div className="lg:col-span-5 grid gap-3">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-blue-500/25 border border-blue-400/30 flex items-center justify-center shrink-0">
                <Droplets className="w-6 h-6 text-sky-300" />
              </div>
              <div>
                <h3 className="font-bold text-base">Suv taʼminoti nazorati</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Quvurlar va shlanglar yorilishi, quduq toshishlari — toʻgʻridan-toʻgʻri «Suv idorasi» brigadalariga.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-500/25 border border-amber-400/30 flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h3 className="font-bold text-base">Gaz tarmoqlari xavfsizligi</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Gaz sizib chiqishi va GRP nosozliklari — yuqori favqulodda ustuvorlik bilan 104 guruhiga.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-red-500/25 border border-red-400/30 flex items-center justify-center shrink-0">
                <Zap className="w-6 h-6 text-red-300" />
              </div>
              <div>
                <h3 className="font-bold text-base">Elektr energiyasi tarmoqlari</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Uzilgan tok simlari, transformatorlar va qiyshaygan stolbalar boʻyicha tezkor dispetcherlik.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE STATS PANEL */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xl xl:text-2xl font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
              {resolvedDynamicCount.toLocaleString('uz-UZ')}
            </div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              Jami hal qilingan muammolar
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xl xl:text-2xl font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
              1.8 soat
            </div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              Oʻrtacha bartaraf etish vaqti
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xl xl:text-2xl font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
              {(state.activeCitizensBase + state.reports.length).toLocaleString('uz-UZ')}
            </div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              Faol fuqarolar soni
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Wallet className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xl xl:text-2xl font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
              {formatMlnUzs(state.totalCompensationsPaidUzs)}
            </div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              Toʻlab berilgan kompensatsiyalar
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE LIVE CITY MAP + FEED */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Navoiy shahri jonli sunʼiy yoʻldosh xaritasi
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Marker ustiga bosing — muammo rasmi, aniq manzili va holati koʻrsatiladi
            </p>
          </div>

          {/* Map Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'Barcha tarmoqlar', dot: null },
              { id: 'water', label: 'Suv (Koʻk)', dot: 'bg-blue-600' },
              { id: 'gas', label: 'Gaz (Sariq)', dot: 'bg-amber-500' },
              { id: 'electric', label: 'Elektr (Qizil)', dot: 'bg-red-600' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setCatFilter(f.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  catFilter === f.id
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600 dark:border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {f.dot && <span className={`w-2.5 h-2.5 rounded-full ${f.dot}`} />}
                <span>{f.label}</span>
              </button>
            ))}

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-full text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <option value="all">Barcha holatlar</option>
              <option value="active">Faqat faol muammolar</option>
              <option value="resolved">Hal qilinganlar (✓)</option>
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          {/* Leaflet Map */}
          <div className="lg:col-span-8 space-y-2.5">
            <CityMap
              reports={filteredReports}
              heightClass="h-[440px] sm:h-[500px]"
              focusCoords={focusCoords}
              onSelectReport={(r) => setSelectedId(r.id)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 px-1">
              <div className="flex flex-wrap items-center gap-4 font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Koʻk — Suv quvurlari
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> Sariq — Gaz tarmoqlari
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> Qizil — Elektr tarmoqlari
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> Yashil halqa — Hal qilindi
                </span>
              </div>
              <span className="font-semibold">Koʻrsatilmoqda: {filteredReports.length} ta nuqta</span>
            </div>
          </div>

          {/* Live Incident Sidebar */}
          <div className="lg:col-span-4 flex flex-col h-[500px]">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Soʻnggi kelib tushgan xabarlar
              </span>
              <button
                onClick={() => setActiveTab('dispatch')}
                className="text-xs font-bold text-blue-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
              >
                Dispetcher paneli <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Search Input */}
            <div className="relative mb-2.5">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="#ID yoki tuman boʻyicha qidirish..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {filteredReports.map((r) => {
                const cat = CATEGORY_META[r.category];
                const pri = PRIORITY_META[r.priority];
                const isSelected = selectedId === r.id;
                const isResolved = r.status === 'Hal qilindi';

                return (
                  <div
                    key={r.id}
                    onClick={() => {
                      setSelectedId(r.id);
                      setFocusCoords({ lat: r.lat, lng: r.lng, ts: Date.now() });
                    }}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/50'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${cat.badgeBg}`}>
                        {cat.label}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          isResolved
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                            : pri.badge
                        }`}
                      >
                        {isResolved ? '✓ Hal qilindi' : r.priority}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                      {r.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                      📍 {r.district}
                    </p>

                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-700/70 text-[11px] text-slate-600 dark:text-slate-300">
                      <span className="font-semibold">#{r.id} • {r.status}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDispatchFilter(r.category);
                          setActiveTab('dispatch');
                        }}
                        className="text-blue-600 dark:text-sky-400 font-bold hover:underline"
                      >
                        Boshqarish →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
