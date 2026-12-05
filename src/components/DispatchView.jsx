import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronRight,
  Download,
  Droplets,
  Flame,
  HardHat,
  Plus,
  Search,
  Truck,
  Wrench,
  Zap
} from 'lucide-react';
import { useTizgin } from '../context/TizginContext';
import { CATEGORY_META, PRIORITY_META, STATUS_STEPS } from '../data/initialData';
import { getSceneImage } from '../utils/sceneImages';
import CityMap from './CityMap';

export default function DispatchView() {
  const {
    state,
    dispatchFilter,
    setDispatchFilter,
    assignBrigadeToReport,
    createCustomBrigade,
    updateReportStatus,
    notify
  } = useTizgin();

  const [selectedId, setSelectedId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [selectedBrigadeId, setSelectedBrigadeId] = useState('');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState('');
  const [afterNote, setAfterNote] = useState('');
  const [showNewBrigadeForm, setShowNewBrigadeForm] = useState(false);
  const [newBrigadeName, setNewBrigadeName] = useState('');
  const [newBrigadeSpec, setNewBrigadeSpec] = useState('');

  // Filter & sort by urgency (Xavfli -> Shoshilinch -> Oddiy) and recency, active first
  const sortedReports = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const filtered = state.reports.filter((r) => {
      if (dispatchFilter !== 'all' && r.category !== dispatchFilter) return false;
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
    return [...filtered].sort((a, b) => {
      const aDone = a.status === 'Hal qilindi' ? 1 : 0;
      const bDone = b.status === 'Hal qilindi' ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      const pw = (PRIORITY_META[b.priority]?.weight || 1) - (PRIORITY_META[a.priority]?.weight || 1);
      if (pw !== 0) return pw;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [state.reports, dispatchFilter, searchText]);

  const activeReport = useMemo(() => {
    return sortedReports.find((r) => r.id === selectedId) || sortedReports[0] || null;
  }, [sortedReports, selectedId]);

  useEffect(() => {
    if (activeReport) {
      setSelectedId(activeReport.id);
      setAfterPhotoUrl(activeReport.afterImage || '');
      setAfterNote(
        activeReport.afterNote ||
          'Avariya joyida taʼmirlash va xavfsizlik sinovi toʻliq yakunlandi.'
      );
      const avail = state.brigades.filter(
        (b) => b.category === activeReport.category && b.status === 'free'
      );
      setSelectedBrigadeId(avail[0]?.id || '');
    }
  }, [activeReport?.id, state.brigades]);

  const matchingBrigades = useMemo(() => {
    if (!activeReport) return [];
    return state.brigades.filter((b) => b.category === activeReport.category);
  }, [state.brigades, activeReport]);

  const handleAfterFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAfterPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateBrigade = (e) => {
    e.preventDefault();
    if (!newBrigadeName.trim() || !activeReport) return;
    const created = createCustomBrigade(activeReport.category, newBrigadeName.trim(), newBrigadeSpec.trim());
    setSelectedBrigadeId(created.id);
    setNewBrigadeName('');
    setNewBrigadeSpec('');
    setShowNewBrigadeForm(false);
  };

  const exportCsvRegistry = () => {
    const header = ['ID', 'Idora', 'Ustuvorlik', 'Holat', 'Manzil', 'Brigada', 'Tasdiqlar'];
    const rows = sortedReports.map((r) => [
      r.id,
      CATEGORY_META[r.category].agencyName,
      r.priority,
      r.status,
      `"${r.district.replace(/"/g, '""')}"`,
      `"${(r.brigadeName || 'Biriktirilmagan').replace(/"/g, '""')}"`,
      r.confirmations
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Tizgin_Dispetcher_Reyestri_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Dispetcherlik reyestri CSV formatda yuklab olindi!', 'success');
  };

  const currentStepIdx = activeReport ? STATUS_STEPS.indexOf(activeReport.status) : 0;
  const nextStepName =
    activeReport && currentStepIdx < STATUS_STEPS.length - 1
      ? STATUS_STEPS[currentStepIdx + 1]
      : null;

  const agencyTabs = [
    { id: 'all', label: 'Barcha tarmoqlar', icon: HardHat },
    { id: 'water', label: 'Suv idorasi', icon: Droplets },
    { id: 'gas', label: 'Gaz idorasi', icon: Flame },
    { id: 'electric', label: 'Elektr tarmoqlari', icon: Zap }
  ];

  return (
    <div className="space-y-6">
      {/* Header & 3 Agency Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 mb-1">
            <HardHat className="w-4 h-4" />
            <span>Kommunal dispetcherlik markazi</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Idoralar boshqaruv paneli (Dispatch Dashboard)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {agencyTabs.map((t) => {
            const Icon = t.icon;
            const active = dispatchFilter === t.id;
            const count = state.reports.filter(
              (r) => (t.id === 'all' || r.category === t.id) && r.status !== 'Hal qilindi'
            ).length;

            return (
              <button
                key={t.id}
                onClick={() => setDispatchFilter(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border whitespace-nowrap transition ${
                  active
                    ? 'bg-gov-navy text-white border-gov-navy dark:bg-blue-600 dark:border-blue-600 shadow-md'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}

          <button
            onClick={exportCsvRegistry}
            title="Joriy roʻyxatni Excel / CSV koʻrinishida yuklab olish"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-extrabold hover:bg-emerald-100 transition whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>CSV Eksport</span>
          </button>
        </div>
      </div>

      {/* Main Dispatch Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Sorted Incident Queue */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Kelib tushgan murojaatlar ({sortedReports.length})
            </h2>
            <span className="text-[11px] font-semibold text-slate-400">
              Xavflilik va vaqt boʻyicha
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="#ID, koʻcha yoki muammo boʻyicha qidiruv..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2.5 max-h-[650px] overflow-y-auto pr-1">
            {sortedReports.map((r) => {
              const cat = CATEGORY_META[r.category];
              const pri = PRIORITY_META[r.priority];
              const selected = activeReport?.id === r.id;
              const isResolved = r.status === 'Hal qilindi';

              return (
                <div
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition ${
                    selected
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-extrabold text-slate-700 dark:text-slate-200">
                        #{r.id}
                      </span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${cat.badgeBg}`}>
                        {cat.agencyName}
                      </span>
                    </div>

                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                        isResolved
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300'
                          : pri.badge
                      }`}
                    >
                      {isResolved ? '✓ Hal qilindi' : r.priority}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                    {r.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-1">
                    📍 {r.district}
                  </p>

                  {r.citizenVerified === 'rejected' && (
                    <div className="mt-2 px-2.5 py-1 rounded-lg bg-red-100 dark:bg-red-950/70 text-red-800 dark:text-red-300 text-[11px] font-bold">
                      ⚠️ Fuqaro qayta taʼmirlashni soʻradi (chala qolgan)
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Holat: {r.status}
                    </span>
                    <span>
                      {r.brigadeName ? `👷 ${r.brigadeName}` : '⏳ Brigada biriktirilmagan'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Selected Incident Workspace */}
        {activeReport && (
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="font-mono text-sm font-black text-blue-600 dark:text-sky-400">
                      #{activeReport.id}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                        CATEGORY_META[activeReport.category].badgeBg
                      }`}
                    >
                      {CATEGORY_META[activeReport.category].officialOrg}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Manba: {activeReport.source} • 👥 {activeReport.confirmations} ta tasdiq
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {activeReport.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {activeReport.description}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-[11px] uppercase font-bold text-slate-400">GPS Koordinata</div>
                  <div className="font-mono text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    {activeReport.lat.toFixed(4)}° N, {activeReport.lng.toFixed(4)}° E
                  </div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                    Fuqaro mukofoti: +{PRIORITY_META[activeReport.priority].points} ball
                  </div>
                </div>
              </div>

              {/* 5-STAGE STATUS STEPPER */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Holat (Status) zanjiri
                  </span>
                  {nextStepName && nextStepName !== 'Hal qilindi' && (
                    <button
                      onClick={() => updateReportStatus(activeReport.id, nextStepName)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition"
                    >
                      <span>Keyingi bosqich: {nextStepName}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {STATUS_STEPS.map((st, idx) => {
                    const done = idx <= currentStepIdx;
                    const isCurrent = idx === currentStepIdx;
                    return (
                      <button
                        key={st}
                        onClick={() => {
                          if (st === 'Hal qilindi') {
                            updateReportStatus(activeReport.id, 'Hal qilindi', {
                              afterImage: afterPhotoUrl,
                              afterNote
                            });
                          } else {
                            updateReportStatus(activeReport.id, st);
                          }
                        }}
                        className={`p-2 rounded-xl text-center border transition ${
                          done
                            ? st === 'Hal qilindi' && isCurrent
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : isCurrent
                              ? 'bg-gov-navy dark:bg-blue-600 text-white border-gov-navy dark:border-blue-600'
                              : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                            : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        <div className="text-[10px] font-black opacity-75">{idx + 1}-bosqich</div>
                        <div className="text-[11px] font-bold leading-tight mt-0.5">{st}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Coordinate Mini-Map & Brigade Formation Module */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Aniq hodisa joyi xaritada
                  </div>
                  <CityMap
                    reports={[activeReport]}
                    heightClass="h-[215px]"
                    focusCoords={{ lat: activeReport.lat, lng: activeReport.lng }}
                    center={[activeReport.lat, activeReport.lng]}
                    zoom={14}
                    scrollWheelZoom={false}
                  />
                </div>

                {/* Brigade Assignment */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Ishchi guruhni biriktirish
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowNewBrigadeForm(!showNewBrigadeForm)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-sky-400 hover:underline"
                      >
                        <Plus className="w-3.5 h-3.5" /> Yangi guruh
                      </button>
                    </div>

                    {activeReport.brigadeName && (
                      <div className="px-3 py-2 rounded-xl bg-blue-100/80 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-800 text-xs font-bold text-blue-900 dark:text-blue-200 flex items-center gap-2">
                        <Truck className="w-4 h-4 shrink-0" />
                        <span>Biriktirilgan: {activeReport.brigadeName}</span>
                      </div>
                    )}

                    {showNewBrigadeForm ? (
                      <form onSubmit={handleCreateBrigade} className="space-y-2 pt-1">
                        <input
                          type="text"
                          required
                          placeholder="Masalan: Brigada #8 — 9-kichik tuman"
                          value={newBrigadeName}
                          onChange={(e) => setNewBrigadeName(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          placeholder="Mutaxassisligi va xodimlar soni"
                          value={newBrigadeSpec}
                          onChange={(e) => setNewBrigadeSpec(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                        />
                        <button
                          type="submit"
                          className="w-full py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                        >
                          Guruhni yaratish
                        </button>
                      </form>
                    ) : (
                      <div className="space-y-1.5 max-h-[115px] overflow-y-auto pr-1">
                        {matchingBrigades.map((b) => (
                          <label
                            key={b.id}
                            className={`flex items-start gap-2 p-2 rounded-xl border text-xs cursor-pointer ${
                              selectedBrigadeId === b.id
                                ? 'border-blue-600 bg-white dark:bg-slate-900'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <input
                              type="radio"
                              name="brigadePick"
                              checked={selectedBrigadeId === b.id}
                              onChange={() => setSelectedBrigadeId(b.id)}
                              className="mt-0.5"
                            />
                            <div className="flex-1">
                              <div className="font-bold flex items-center justify-between">
                                <span>{b.name}</span>
                                <span
                                  className={`text-[10px] px-1.5 py-0.2 rounded ${
                                    b.status === 'free'
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                  }`}
                                >
                                  {b.status === 'free' ? 'Boʻsh' : 'Band'}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">{b.spec}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!selectedBrigadeId || activeReport.status === 'Hal qilindi'}
                    onClick={() => assignBrigadeToReport(activeReport.id, selectedBrigadeId)}
                    className="w-full py-2.5 rounded-xl bg-gov-navy hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-extrabold transition flex items-center justify-center gap-1.5"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>Brigadani murojaatga biriktirish</span>
                  </button>
                </div>
              </div>

              {/* BEFORE & AFTER REPORT MODULE */}
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                      «Oldin va Keyin» (Before / After) fotohisoboti
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Ishchi guruh taʼmirlash yakunlangach natija rasmini yuklaydi va murojaatni yopadi
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-400 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer hover:bg-emerald-50 transition">
                    <Camera className="w-4 h-4" />
                    <span>«Keyin» rasmini yuklash</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAfterFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-red-600 dark:text-red-400">
                      OLDIN (Fuqaro yuborgan dalil):
                    </span>
                    <div className="h-40 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900">
                      <img
                        src={activeReport.beforeImage}
                        alt="Oldin"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      KEYIN (Brigada bajargan ish natijasi):
                    </span>
                    <div className="h-40 rounded-2xl overflow-hidden border border-emerald-300 dark:border-emerald-800 bg-slate-900">
                      <img
                        src={
                          afterPhotoUrl ||
                          activeReport.afterImage ||
                          getSceneImage(
                            activeReport.category,
                            'after',
                            `#${activeReport.id} • Ta'mirlash natijasi namunasi`
                          )
                        }
                        alt="Keyin"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={afterNote}
                    onChange={(e) => setAfterNote(e.target.value)}
                    placeholder="Bajarilgan ish boʻyicha maʼlumot..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                  />
                  <button
                    type="button"
                    disabled={activeReport.status === 'Hal qilindi'}
                    onClick={() =>
                      updateReportStatus(activeReport.id, 'Hal qilindi', {
                        afterImage: afterPhotoUrl,
                        afterNote
                      })
                    }
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2 shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {activeReport.status === 'Hal qilindi'
                        ? 'Hal qilingan (Ball berilgan)'
                        : `«Hal qilindi» deb belgilash (+${PRIORITY_META[activeReport.priority].points} ball)`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
