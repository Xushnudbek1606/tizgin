import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CATEGORY_META,
  INITIAL_AGENCY_METRICS,
  INITIAL_BRIGADES,
  INITIAL_REPORTS,
  PRIORITY_META
} from '../data/initialData';
import { getSceneImage } from '../utils/sceneImages';

const TizginContext = createContext(null);

const STORAGE_KEY = 'tizgin_navoiy_satellite_v1';

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getDefaultState() {
  return {
    citizenName: 'Ernazarov Xushnudbek',
    points: 320,
    yearlyEarned: 1980,
    totalCompensationsPaidUzs: 128500000,
    activeCitizensBase: 14820,
    reports: INITIAL_REPORTS,
    brigades: INITIAL_BRIGADES,
    agencyMetrics: INITIAL_AGENCY_METRICS,
    walletHistory: [
      { id: 'tx-1', title: '#TZ-2043 Gaz sizishi bartaraf etildi (Xavfli)', amount: +150, date: 'Kecha, 16:40' },
      { id: 'tx-2', title: '#TZ-2044 Suv quvuri avariyasi hal qilindi', amount: +100, date: 'Kecha, 11:15' },
      { id: 'tx-3', title: 'Boshlangʻich faol fuqaro bonusi', amount: +70, date: '01.12.2026' }
    ],
    redemptions: []
  };
}

export function TizginProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('tizgin_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const [activeTab, setActiveTab] = useState('home');
  const [reportEntryMode, setReportEntryMode] = useState('web'); // 'web' | 'bot'
  const [dispatchFilter, setDispatchFilter] = useState('all'); // 'all' | 'water' | 'gas' | 'electric'
  const [toast, setToast] = useState(null);

  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return getDefaultState();
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('tizgin_theme', theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const notify = (message, tone = 'info') => {
    setToast({ id: Date.now(), message, tone });
    clearTimeout(window.__tizginToast);
    window.__tizginToast = setTimeout(() => setToast(null), 4200);
  };

  const navigateToReport = (mode = 'web') => {
    setReportEntryMode(mode);
    setActiveTab('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Check if a report of the same category exists within 350m in the last 24 hours
  const findDuplicate24h = (lat, lng, category) => {
    const cutoff = Date.now() - 24 * 3600 * 1000;
    return state.reports.find((r) => {
      if (r.category !== category || r.status === 'Hal qilindi') return false;
      const t = new Date(r.createdAt).getTime();
      if (t < cutoff) return false;
      const dist = haversineMeters(lat, lng, r.lat, r.lng);
      return dist <= 350;
    });
  };

  const confirmDuplicateReport = (reportId) => {
    setState((prev) => ({
      ...prev,
      points: prev.points + 15,
      yearlyEarned: prev.yearlyEarned + 15,
      reports: prev.reports.map((r) =>
        r.id === reportId ? { ...r, confirmations: r.confirmations + 1 } : r
      ),
      walletHistory: [
        {
          id: 'tx-' + Date.now(),
          title: `#${reportId} murojaatini tasdiqlovchi ovoz (+1)`,
          amount: +15,
          date: 'Hozirgina'
        },
        ...prev.walletHistory
      ]
    }));
    notify(`Murojaat #${reportId} ga tasdiqlovchi ovozingiz qoʻshildi! (+15 ball)`, 'success');
  };

  const submitNewReport = ({
    category,
    title,
    description,
    priority,
    district,
    lat,
    lng,
    photoDataUrl,
    source = 'Veb-platforma'
  }) => {
    const nextNumber = 2042 + state.reports.length + 1;
    const newId = `TZ-${nextNumber}`;
    const finalPhoto =
      photoDataUrl || getSceneImage(category, 'before', `${district} • ${lat.toFixed(4)}, ${lng.toFixed(4)}`);

    const newItem = {
      id: newId,
      category,
      title,
      description,
      priority,
      status: 'Yangi',
      district,
      lat,
      lng,
      createdAt: new Date().toISOString(),
      source,
      reporterName: state.citizenName,
      isMine: true,
      confirmations: 1,
      brigadeId: null,
      brigadeName: null,
      beforeImage: finalPhoto,
      afterImage: null,
      afterNote: '',
      citizenVerified: null,
      pointsAwarded: 0
    };

    setState((prev) => ({
      ...prev,
      reports: [newItem, ...prev.reports]
    }));

    const agency = CATEGORY_META[category].agencyName;
    notify(`#${newId} murojaati qabul qilindi va «${agency}» paneliga yoʻnaltirildi!`, 'success');
    return newItem;
  };

  const assignBrigadeToReport = (reportId, brigadeId) => {
    const brigade = state.brigades.find((b) => b.id === brigadeId);
    if (!brigade) return;

    setState((prev) => ({
      ...prev,
      brigades: prev.brigades.map((b) => (b.id === brigadeId ? { ...b, status: 'busy' } : b)),
      reports: prev.reports.map((r) => {
        if (r.id !== reportId) return r;
        const nextSt = r.status === 'Yangi' || r.status === 'Qabul qilindi' ? 'Ishchi guruh yoʻlda' : r.status;
        return {
          ...r,
          brigadeId: brigade.id,
          brigadeName: brigade.name,
          status: nextSt
        };
      })
    }));
    notify(`${brigade.name} #${reportId} murojaatiga biriktirildi va yoʻlga chiqdi!`, 'info');
  };

  const createCustomBrigade = (category, name, spec) => {
    const newBrigade = {
      id: 'BR-' + Date.now(),
      category,
      name,
      spec: spec || 'Tezkor avariya tiklash guruhi',
      status: 'free'
    };
    setState((prev) => ({
      ...prev,
      brigades: [newBrigade, ...prev.brigades]
    }));
    notify(`Yangi ishchi guruh «${name}» shakllantirildi!`, 'success');
    return newBrigade;
  };

  const updateReportStatus = (reportId, nextStatus, { afterImage, afterNote } = {}) => {
    const target = state.reports.find((r) => r.id === reportId);
    if (!target) return;

    const rewardPts = PRIORITY_META[target.priority]?.points || 50;
    const isResolvingNow = nextStatus === 'Hal qilindi' && target.status !== 'Hal qilindi';
    const shouldCreditPoints = isResolvingNow && target.pointsAwarded === 0;

    setState((prev) => {
      const updatedBrigades = isResolvingNow && target.brigadeId
        ? prev.brigades.map((b) => (b.id === target.brigadeId ? { ...b, status: 'free' } : b))
        : prev.brigades;

      const updatedReports = prev.reports.map((r) => {
        if (r.id !== reportId) return r;
        return {
          ...r,
          status: nextStatus,
          afterImage: isResolvingNow
            ? afterImage || getSceneImage(r.category, 'after', `#${r.id} • Muammo toʻliq bartaraf etildi`)
            : r.afterImage,
          afterNote: isResolvingNow
            ? afterNote || 'Nosozlik texnik reglament asosida toʻliq bartaraf etildi.'
            : r.afterNote,
          citizenVerified: isResolvingNow ? null : r.citizenVerified,
          pointsAwarded: shouldCreditPoints ? rewardPts : r.pointsAwarded
        };
      });

      return {
        ...prev,
        points: shouldCreditPoints ? prev.points + rewardPts : prev.points,
        yearlyEarned: shouldCreditPoints ? prev.yearlyEarned + rewardPts : prev.yearlyEarned,
        brigades: updatedBrigades,
        reports: updatedReports,
        walletHistory: shouldCreditPoints
          ? [
              {
                id: 'tx-' + Date.now(),
                title: `#${reportId} hal qilindi (${target.priority} daraja mukofoti)`,
                amount: +rewardPts,
                date: 'Hozirgina'
              },
              ...prev.walletHistory
            ]
          : prev.walletHistory
      };
    });

    if (shouldCreditPoints) {
      notify(`#${reportId} «Hal qilindi»! Xabar bergan fuqaroga +${rewardPts} ball avtomatik hisoblandi!`, 'success');
    } else {
      notify(`#${reportId} holati «${nextStatus}» bosqichiga oʻzgartirildi.`, 'info');
    }
  };

  const verifyReportByCitizen = (reportId, isApproved) => {
    const target = state.reports.find((r) => r.id === reportId);
    if (!target) return;

    if (isApproved) {
      setState((prev) => {
        const m = prev.agencyMetrics[target.category];
        return {
          ...prev,
          points: prev.points + 10,
          yearlyEarned: prev.yearlyEarned + 10,
          agencyMetrics: {
            ...prev.agencyMetrics,
            [target.category]: {
              ...m,
              ratingSum: m.ratingSum + 5,
              ratingCount: m.ratingCount + 1
            }
          },
          reports: prev.reports.map((r) =>
            r.id === reportId ? { ...r, citizenVerified: 'approved' } : r
          ),
          walletHistory: [
            {
              id: 'tx-' + Date.now(),
              title: `#${reportId} sifatini tasdiqlash bonusi`,
              amount: +10,
              date: 'Hozirgina'
            },
            ...prev.walletHistory
          ]
        };
      });
      notify('Tasdiqlaganingiz uchun rahmat! Sifat nazorati uchun +10 ball berildi.', 'success');
    } else {
      setState((prev) => {
        const m = prev.agencyMetrics[target.category];
        return {
          ...prev,
          agencyMetrics: {
            ...prev.agencyMetrics,
            [target.category]: {
              ...m,
              ratingSum: m.ratingSum + 2,
              ratingCount: m.ratingCount + 1
            }
          },
          reports: prev.reports.map((r) =>
            r.id === reportId
              ? {
                  ...r,
                  status: 'Taʼmirlanmoqda',
                  citizenVerified: 'rejected',
                  afterNote: 'Fuqaro eʼtirozi: ish chala qolgan, qayta taʼmirlashga qaytarildi.'
                }
              : r
          )
        };
      });
      notify(`#${reportId} qayta koʻrib chiqish uchun «Taʼmirlanmoqda» holatiga qaytarildi!`, 'warning');
    }
  };

  const redeemStoreItem = (item, accountCode = '') => {
    if (state.points < item.cost) {
      notify('Hamyoningizda yetarli ball mavjud emas!', 'warning');
      return false;
    }
    const receiptCode = 'TZG-' + Math.floor(100000 + Math.random() * 900000);
    setState((prev) => ({
      ...prev,
      points: prev.points - item.cost,
      totalCompensationsPaidUzs: prev.totalCompensationsPaidUzs + (item.uzsValue || 0),
      walletHistory: [
        {
          id: 'tx-' + Date.now(),
          title: `Almashtirildi: ${item.title}`,
          amount: -item.cost,
          date: 'Hozirgina'
        },
        ...prev.walletHistory
      ],
      redemptions: [
        {
          id: receiptCode,
          title: item.title,
          cost: item.cost,
          accountCode: accountCode || 'Vaucher kodi',
          date: new Date().toLocaleDateString('uz-UZ')
        },
        ...prev.redemptions
      ]
    }));
    notify(`Muvaffaqiyatli! Kvitansiya/Vaucher kodi: ${receiptCode}`, 'success');
    return true;
  };

  const updateCitizenName = (name) => {
    setState((prev) => ({ ...prev, citizenName: name }));
  };

  const resetAllDemoData = () => {
    const fresh = getDefaultState();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {}
    notify('Barcha demo maʼlumotlar dastlabki holatga qaytarildi.', 'info');
  };

  return (
    <TizginContext.Provider
      value={{
        theme,
        setTheme,
        activeTab,
        setActiveTab,
        reportEntryMode,
        setReportEntryMode,
        navigateToReport,
        dispatchFilter,
        setDispatchFilter,
        toast,
        setToast,
        notify,
        state,
        findDuplicate24h,
        confirmDuplicateReport,
        submitNewReport,
        assignBrigadeToReport,
        createCustomBrigade,
        updateReportStatus,
        verifyReportByCitizen,
        redeemStoreItem,
        updateCitizenName,
        resetAllDemoData
      }}
    >
      {children}
    </TizginContext.Provider>
  );
}

export function useTizgin() {
  return useContext(TizginContext);
}
