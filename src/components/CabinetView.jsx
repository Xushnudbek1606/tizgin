import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  FileBadge,
  Gift,
  History,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  ThumbsDown,
  ThumbsUp,
  User,
  Wallet
} from 'lucide-react';
import { useTizgin } from '../context/TizginContext';
import {
  CATEGORY_META,
  CERTIFICATES_LIST,
  REWARD_STORE_ITEMS,
  STATUS_STEPS
} from '../data/initialData';
import { downloadCertificatePng } from '../utils/certificateGenerator';

export default function CabinetView() {
  const {
    state,
    verifyReportByCitizen,
    redeemStoreItem,
    updateCitizenName
  } = useTizgin();

  const [subTab, setSubTab] = useState('reports'); // 'reports' | 'wallet' | 'certs' | 'store'
  const [storeFilter, setStoreFilter] = useState('all'); // 'all' | 'utility' | 'partner'
  const [abonentCode, setAbonentCode] = useState('0120948512');

  const myReports = state.reports.filter((r) => r.isMine);

  const currentRank =
    state.yearlyEarned >= 500
      ? 'Kommunal xavfsizlik elchisi'
      : state.yearlyEarned >= 250
      ? 'Hudud posboni'
      : 'Faol fuqaro';

  return (
    <div className="space-y-6">
      {/* Citizen Profile & Wallet Summary Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-gov-navy via-blue-900 to-emerald-900 text-white p-6 sm:p-8 shadow-lg">
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex flex-wrap items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur border border-white/25 flex items-center justify-center">
              <User className="w-8 h-8 text-sky-300" />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Maqom: {currentRank}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={state.citizenName}
                  onChange={(e) => updateCitizenName(e.target.value)}
                  aria-label="Fuqaro ismi"
                  className="bg-transparent border-b border-white/30 focus:border-sky-300 focus:outline-none text-2xl font-extrabold text-white"
                />
                <span className="text-xs text-slate-300">(Sertifikat uchun F.I.Sh.)</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300">
                Yuborilgan murojaatlar: <strong>{myReports.length} ta</strong> • Yillik yigʻilgan reyting:{' '}
                <strong>{state.yearlyEarned} ball</strong>
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15">
              <div className="text-xs text-sky-200 font-semibold">Joriy hamyon balansi</div>
              <div className="text-3xl font-black text-emerald-300 mt-1">{state.points} ball</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Almashtirishga tayyor</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15">
              <div className="text-xs text-sky-200 font-semibold">Olingan vaucherlar</div>
              <div className="text-3xl font-black text-white mt-1">{state.redemptions.length} ta</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Kompensatsiya va sovgʻalar</div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'reports', label: `Mening murojaatlarim (${myReports.length})`, icon: CheckCircle2 },
          { id: 'store', label: 'Kompensatsiya va Mukofotlar doʻkoni', icon: ShoppingBag },
          { id: 'certs', label: 'Raqamli Sertifikatlar', icon: FileBadge },
          { id: 'wallet', label: 'Ballar hamyoni tarixi', icon: Wallet }
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition ${
                active
                  ? 'bg-gov-navy text-white border-gov-navy dark:bg-blue-600 dark:border-blue-600 shadow'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: MENING MUROJAATLARIM */}
      {subTab === 'reports' && (
        <div className="space-y-4">
          {myReports.map((r) => {
            const cat = CATEGORY_META[r.category];
            const stepIdx = STATUS_STEPS.indexOf(r.status);
            const isResolved = r.status === 'Hal qilindi';

            return (
              <div
                key={r.id}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-sm font-black text-blue-600 dark:text-sky-400">
                        #{r.id}
                      </span>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${cat.badgeBg}`}>
                        {cat.label}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        📍 {r.district}
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {r.title}
                    </h3>
                  </div>

                  {r.pointsAwarded > 0 && (
                    <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-extrabold">
                      +{r.pointsAwarded} ball taqdim etilgan
                    </span>
                  )}
                </div>

                {/* Real-time 5-Step Progress Tracker */}
                <div className="grid grid-cols-5 gap-1.5">
                  {STATUS_STEPS.map((st, idx) => {
                    const passed = idx <= stepIdx;
                    return (
                      <div
                        key={st}
                        className={`p-2 rounded-xl text-center border text-[11px] font-bold ${
                          passed
                            ? isResolved
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                              : 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800'
                            : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        {st}
                      </div>
                    );
                  })}
                </div>

                {/* Before & After Comparison + Citizen Confirmation */}
                {isResolved && (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <span className="text-xs font-bold text-slate-500 block mb-1">
                          OLDIN (Siz yuborgan rasm):
                        </span>
                        <img
                          src={r.beforeImage}
                          alt="Oldin"
                          className="w-full h-36 object-cover rounded-xl border border-slate-200 dark:border-slate-700"
                        />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mb-1">
                          KEYIN (Ishchi guruh hisoboti — {r.brigadeName || cat.agencyName}):
                        </span>
                        <img
                          src={r.afterImage || r.beforeImage}
                          alt="Keyin"
                          className="w-full h-36 object-cover rounded-xl border border-emerald-300 dark:border-emerald-800"
                        />
                      </div>
                    </div>

                    {r.afterNote && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <strong>Brigada izohi:</strong> {r.afterNote}
                      </p>
                    )}

                    {/* Citizen Verification Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                        Ishchi guruh bajargan natijani tasdiqlaysizmi?
                      </span>

                      {r.citizenVerified === 'approved' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" /> Siz tomondan tasdiqlangan (+10 bonus ball olingan)
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => verifyReportByCitizen(r.id, true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>Ha, muammo hal boʻldi (+10 ball)</span>
                          </button>
                          <button
                            onClick={() => verifyReportByCitizen(r.id, false)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-100 hover:bg-red-200 dark:bg-red-950/70 text-red-700 dark:text-red-300 text-xs font-extrabold transition"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                            <span>Yoʻq, chala qolgan</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: KOMPENSATSIYA VA MUKOFOTLAR DO'KONI */}
      {subTab === 'store' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'Barcha mukofotlar' },
                { id: 'utility', label: 'Kommunal toʻlov kompensatsiyalari' },
                { id: 'partner', label: 'Hamkorlar sovgʻalari va vaucherlar' }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setStoreFilter(f.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    storeFilter === f.id
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-blue-600 dark:border-blue-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-slate-500 dark:text-slate-400">Shaxsiy abonent hisob raqami:</span>
              <input
                type="text"
                value={abonentCode}
                onChange={(e) => setAbonentCode(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono font-bold w-36"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {REWARD_STORE_ITEMS.filter(
              (item) => storeFilter === 'all' || item.type === storeFilter
            ).map((item) => {
              const canAfford = state.points >= item.cost;
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-sky-300">
                        {item.utilityType}
                      </span>
                      <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {item.cost} ball
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <button
                    onClick={() => redeemStoreItem(item, abonentCode)}
                    disabled={!canAfford}
                    className={`w-full py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
                      canAfford
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Gift className="w-4 h-4" />
                    <span>
                      {canAfford ? 'Ballarni almashtirish' : `Yana ${item.cost - state.points} ball kerak`}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {state.redemptions.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Rasmiylashtirilgan kompensatsiya kvitansiyalari va vaucherlar
              </h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {state.redemptions.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{rec.title}</div>
                      <div className="text-slate-500 dark:text-slate-400">
                        Hisob: {rec.accountCode} • {rec.date}
                      </div>
                    </div>
                    <span className="font-mono font-black text-emerald-700 dark:text-emerald-300">
                      {rec.id}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: RAQAMLI SERTIFIKATLAR */}
      {subTab === 'certs' && (
        <div className="grid lg:grid-cols-3 gap-5">
          {CERTIFICATES_LIST.map((cert) => {
            const unlocked = state.yearlyEarned >= cert.requiredPoints;
            return (
              <div
                key={cert.id}
                className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between space-y-5"
              >
                {/* Visual Certificate Card */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/60 dark:from-slate-800 dark:to-slate-900 border-2 border-double border-blue-900/30 dark:border-sky-500/30 text-center space-y-2.5">
                  <div className="text-[10px] font-black tracking-widest uppercase text-blue-800 dark:text-sky-400">
                    «TIZGIN» RASMIY SERTIFIKATI
                  </div>
                  <div
                    className="text-xl font-black"
                    style={{ color: cert.badgeColor }}
                  >
                    «{cert.title}»
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Taqdirlanuvchi:</div>
                  <div className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-300 dark:border-slate-700 pb-1">
                    {state.citizenName}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cert.subtitle}
                  </p>
                  <div className="text-[10px] font-mono text-slate-400 pt-1">
                    Talab: {cert.requiredPoints} yillik ball • Holat:{' '}
                    {unlocked ? 'Tasdiqlangan ✓' : 'Qulflangan'}
                  </div>
                </div>

                <button
                  disabled={!unlocked}
                  onClick={() =>
                    downloadCertificatePng(cert, state.citizenName, state.yearlyEarned)
                  }
                  className={`w-full py-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition ${
                    unlocked
                      ? 'bg-gov-navy hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white shadow'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {unlocked
                      ? 'Rasmiy sertifikatni yuklab olish (PNG)'
                      : `Ochilishi uchun ${cert.requiredPoints - state.yearlyEarned} ball qoldi`}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: BALLAR HAMYONI TARIXI */}
      {subTab === 'wallet' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600 dark:text-sky-400" />
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
              Ballar hamyoni tranzaksiyalari
            </h3>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {state.walletHistory.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{tx.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{tx.date}</div>
                </div>
                <span
                  className={`font-extrabold ${
                    tx.amount >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} ball
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
