import React, { useMemo, useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  Clock,
  Medal,
  Star,
  TrendingUp,
  Trophy
} from 'lucide-react';
import { useTizgin } from '../context/TizginContext';
import { CATEGORY_META, INITIAL_CITIZEN_LEADERBOARD } from '../data/initialData';

export default function LeaderboardView() {
  const { state } = useTizgin();
  const [period, setPeriod] = useState('monthly'); // 'monthly' | 'yearly'

  // Merge live user into citizen leaderboard
  const citizenList = useMemo(() => {
    const myReportsCount = state.reports.filter((r) => r.isMine).length;
    const me = {
      id: 'me',
      name: `${state.citizenName} (Siz)`,
      district: 'Navoiy sh.',
      monthlyPts: state.points,
      yearlyPts: state.yearlyEarned,
      reports: myReportsCount,
      isMe: true
    };
    const all = [me, ...INITIAL_CITIZEN_LEADERBOARD];
    return all.sort((a, b) =>
      period === 'monthly' ? b.monthlyPts - a.monthlyPts : b.yearlyPts - a.yearlyPts
    );
  }, [state.citizenName, state.points, state.yearlyEarned, state.reports, period]);

  // Compute utility agency rankings dynamically
  const agencyRanking = useMemo(() => {
    return (['gas', 'electric', 'water']).map((catId) => {
      const meta = CATEGORY_META[catId];
      const m = state.agencyMetrics[catId];
      const catReports = state.reports.filter((r) => r.category === catId);
      const resolvedNow = catReports.filter((r) => r.status === 'Hal qilindi').length;
      const totalResolved = m.baseResolved + resolvedNow;
      const rating = (m.ratingSum / m.ratingCount).toFixed(1);
      // Higher score = faster response + higher citizen rating
      const efficiencyScore = Math.round((5 / m.avgHours) * 22 + parseFloat(rating) * 10);

      return {
        id: catId,
        agencyName: meta.agencyName,
        officialOrg: meta.officialOrg,
        badgeBg: meta.badgeBg,
        avgHours: m.avgHours,
        rating,
        totalResolved,
        activeCount: catReports.length - resolvedNow,
        efficiencyScore: Math.min(99, efficiencyScore)
      };
    }).sort((a, b) => a.avgHours - b.avgHours);
  }, [state.agencyMetrics, state.reports]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span>Ochiq jamoatchilik nazorati koʻrsatkichlari</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Shaffoflik va Reyting jadvali (Leaderboard)
          </h1>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: ENG FAOL FUQAROLAR REYTINGI */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">
                  Eng faol fuqarolar reytingi
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tasdiqlangan murojaatlar va yigʻilgan ballar boʻyicha
                </p>
              </div>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">
              <button
                onClick={() => setPeriod('monthly')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  period === 'monthly'
                    ? 'bg-gov-navy text-white dark:bg-blue-600'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Oylik
              </button>
              <button
                onClick={() => setPeriod('yearly')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  period === 'yearly'
                    ? 'bg-gov-navy text-white dark:bg-blue-600'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Yillik
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {citizenList.map((c, idx) => {
              const pts = period === 'monthly' ? c.monthlyPts : c.yearlyPts;
              const rankBadge =
                idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`;

              return (
                <div
                  key={c.id}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                    c.isMe
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 text-center font-black text-base">{rankBadge}</span>
                    <div>
                      <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {c.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {c.district} • {c.reports} ta tasdiqlangan xabar
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-sm text-emerald-600 dark:text-emerald-400">
                      {pts} ball
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {period === 'monthly' ? 'Shu oyda' : 'Yil boshidan'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: ENG TEZKOR KOMMUNAL IDORALAR REYTINGI */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">
                Eng tezkor kommunal idoralar reytingi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Oʻrtacha bartaraf etish soati va aholi sifat bahosiga koʻra
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {agencyRanking.map((ag, idx) => (
              <div
                key={ag.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-gov-navy dark:bg-blue-600 text-white font-black text-xs flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-extrabold text-base text-slate-900 dark:text-white">
                        {ag.agencyName}{' '}
                        <span className="text-xs font-medium text-slate-500">({ag.officialOrg})</span>
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {ag.rating} / 5.0
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500">Tezkorlik</div>
                    <div className="text-sm font-black text-blue-600 dark:text-sky-400 mt-0.5">
                      {ag.avgHours} soat
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500">Hal etilgan</div>
                    <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {ag.totalResolved.toLocaleString('uz-UZ')}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500">Samaradorlik</div>
                    <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                      {ag.efficiencyScore}%
                    </div>
                  </div>
                </div>

                {/* Efficiency Progress Bar */}
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500"
                    style={{ width: `${ag.efficiencyScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
