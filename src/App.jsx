import React from 'react';
import { AlertCircle, CheckCircle2, Info, ShieldCheck, X } from 'lucide-react';
import { TizginProvider, useTizgin } from './context/TizginContext';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import ReportView from './components/ReportView';
import DispatchView from './components/DispatchView';
import CabinetView from './components/CabinetView';
import LeaderboardView from './components/LeaderboardView';

function TizginShell() {
  const { activeTab, setActiveTab, navigateToReport, toast, setToast } = useTizgin();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'home' && <HomeView />}
        {activeTab === 'report' && <ReportView />}
        {activeTab === 'dispatch' && <DispatchView />}
        {activeTab === 'cabinet' && <CabinetView />}
        {activeTab === 'leaderboard' && <LeaderboardView />}
      </main>

      {/* GovTech Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gov-navy text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-slate-800 dark:text-slate-200">
                «TIZGIN» — Kommunal muammolarni tezkor aniqlash va bartaraf etish platformasi
              </strong>
              <div>Loyiha rahbari: Ernazarov Xushnudbek • GovTech / CivicTech jamoatchilik nazorati tizimi</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 font-semibold">
            <button onClick={() => navigateToReport('bot')} className="hover:text-blue-600">
              @TizginGovBot
            </button>
            <button onClick={() => setActiveTab('dispatch')} className="hover:text-blue-600">
              Dispetcher paneli
            </button>
            <button onClick={() => setActiveTab('cabinet')} className="hover:text-blue-600">
              Sertifikatlar va kompensatsiya
            </button>
          </div>
        </div>
      </footer>

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-bounce-short">
          <div
            className={`flex items-start gap-3 px-4 py-3.5 rounded-2xl shadow-2xl border text-xs sm:text-sm font-semibold ${
              toast.tone === 'success'
                ? 'bg-emerald-950 text-emerald-100 border-emerald-700'
                : toast.tone === 'warning'
                ? 'bg-amber-950 text-amber-100 border-amber-700'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : toast.tone === 'warning' ? (
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button onClick={() => setToast(null)} className="opacity-70 hover:opacity-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <TizginProvider>
      <TizginShell />
    </TizginProvider>
  );
}
