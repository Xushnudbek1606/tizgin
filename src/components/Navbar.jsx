import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  MapPin,
  Menu,
  Moon,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sun,
  UserCheck,
  X
} from 'lucide-react';
import { useTizgin } from '../context/TizginContext';

export default function Navbar() {
  const { theme, setTheme, activeTab, setActiveTab, state, resetAllDemoData } = useTizgin();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeEmergencies = state.reports.filter((r) => r.status !== 'Hal qilindi').length;

  const navItems = [
    { id: 'home', label: 'Bosh sahifa', icon: MapPin },
    { id: 'report', label: 'Murojaat & Bot', icon: PlusCircle },
    { id: 'dispatch', label: 'Dispetcher paneli', icon: Sliders, badge: activeEmergencies },
    { id: 'cabinet', label: 'Fuqaro kabineti', icon: UserCheck },
    { id: 'leaderboard', label: 'Shaffoflik & Reyting', icon: BarChart3 }
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo */}
          <button
            onClick={() => handleSelect('home')}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-gov-navy via-blue-700 to-emerald-600 flex items-center justify-center text-white shadow-md shadow-blue-900/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
                  TIZGIN
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                  GovTech
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-none hidden xl:block whitespace-nowrap">
                Kommunal nazorat platformasi
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-sm font-bold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-gov-navy text-white dark:bg-blue-600 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge > 0 && (
                    <span
                      className={`text-[11px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        isActive
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => handleSelect('cabinet')}
              title="Fuqaro ballar hamyoni"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-extrabold whitespace-nowrap hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition"
            >
              <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{state.points} ball</span>
            </button>

            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title={theme === 'dark' ? 'Yorugʻ rejim' : 'Tungi rejim'}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={resetAllDemoData}
              title="Demo ma'lumotlarini asl holatga qaytarish"
              className="hidden sm:flex p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive
                    ? 'bg-gov-navy text-white dark:bg-blue-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-500 text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
          <button
            onClick={() => {
              resetAllDemoData();
              setMobileOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-500 dark:text-slate-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Demo maʼlumotlarini tiklash
          </button>
        </div>
      )}
    </header>
  );
}
