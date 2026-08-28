import confetti from 'canvas-confetti';
import { MealInstruction, MedicationForm, Medication, DoseLog, DoseSchedule, UserProfile, MedicationCategory } from '../types';

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTime24(timeStr: string): string {
  if (!timeStr) return '';
  return timeStr.slice(0, 5);
}

export function formatIndonesianDate(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function getMealInstructionMeta(instruction: MealInstruction) {
  switch (instruction) {
    case 'sebelum_makan':
      return {
        label: 'Sebelum Makan',
        short: 'Sblm Makan',
        description: 'Konsumsi 30-60 menit sebelum menyantap makanan',
        badgeBg: 'bg-orange-50 text-orange-700 border-orange-200',
        dotColor: 'bg-orange-500',
        iconName: 'UtensilsCrossed',
      };
    case 'sesudah_makan':
      return {
        label: 'Sesudah Makan',
        short: 'Ssdh Makan',
        description: 'Konsumsi 15-30 menit setelah selesai makan',
        badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
        dotColor: 'bg-blue-600',
        iconName: 'Utensils',
      };
    case 'bersama_makan':
      return {
        label: 'Bersama Makanan',
        short: 'Saat Makan',
        description: 'Konsumsi di sela-sela suapan makanan',
        badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        dotColor: 'bg-indigo-600',
        iconName: 'Soup',
      };
    case 'perut_kosong':
      return {
        label: 'Perut Kosong',
        short: 'Perut Kosong',
        description: 'Konsumsi saat perut benar-benar kosong (2 jam setelah makan)',
        badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
        dotColor: 'bg-purple-600',
        iconName: 'Sparkles',
      };
    case 'bebas':
    default:
      return {
        label: 'Bebas / Fleksibel',
        short: 'Bebas',
        description: 'Bisa dikonsumsi kapan saja sebelum atau sesudah makan',
        badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
        dotColor: 'bg-slate-500',
        iconName: 'Clock',
      };
  }
}

export function getFormLabel(form: MedicationForm): string {
  const map: Record<MedicationForm, string> = {
    tablet: 'Tablet',
    kapsul: 'Kapsul',
    sirup: 'Sirup / Cair',
    tetes: 'Obat Tetes',
    salep: 'Salep / Krim',
    injeksi: 'Suntik / Injeksi',
    sachet: 'Sachet / Serbuk',
    inhaler: 'Inhaler / Semprot',
    lainnya: 'Lainnya',
  };
  return map[form] || form;
}

export function getPeriodFromTime(time: string): 'pagi' | 'siang' | 'sore' | 'malam' {
  const [hours] = time.split(':').map(Number);
  if (hours >= 5 && hours < 11) return 'pagi';
  if (hours >= 11 && hours < 15) return 'siang';
  if (hours >= 15 && hours < 19) return 'sore';
  return 'malam';
}

export function getPeriodLabel(period: 'pagi' | 'siang' | 'sore' | 'malam'): string {
  switch (period) {
    case 'pagi': return 'Pagi Hari (05:00 - 10:59)';
    case 'siang': return 'Siang Hari (11:00 - 14:59)';
    case 'sore': return 'Sore Hari (15:00 - 18:59)';
    case 'malam': return 'Malam Hari (19:00 - 04:59)';
  }
}

export function getColorTheme(color: string) {
  const themes: Record<string, { bg: string; text: string; border: string; badge: string; ring: string }> = {
    emerald: { bg: 'bg-emerald-500', text: 'text-emerald-700', border: 'border-emerald-200', badge: 'bg-emerald-50 text-emerald-700', ring: 'ring-emerald-500' },
    teal: { bg: 'bg-teal-500', text: 'text-teal-700', border: 'border-teal-200', badge: 'bg-teal-50 text-teal-700', ring: 'ring-teal-500' },
    blue: { bg: 'bg-blue-500', text: 'text-blue-700', border: 'border-blue-200', badge: 'bg-blue-50 text-blue-700', ring: 'ring-blue-500' },
    indigo: { bg: 'bg-indigo-500', text: 'text-indigo-700', border: 'border-indigo-200', badge: 'bg-indigo-50 text-indigo-700', ring: 'ring-indigo-500' },
    purple: { bg: 'bg-purple-500', text: 'text-purple-700', border: 'border-purple-200', badge: 'bg-purple-50 text-purple-700', ring: 'ring-purple-500' },
    rose: { bg: 'bg-rose-500', text: 'text-rose-700', border: 'border-rose-200', badge: 'bg-rose-50 text-rose-700', ring: 'ring-rose-500' },
    amber: { bg: 'bg-amber-500', text: 'text-amber-700', border: 'border-amber-200', badge: 'bg-amber-50 text-amber-700', ring: 'ring-amber-500' },
  };
  return themes[color] || themes.blue;
}

export function getProfileColorClasses(color: string) {
  switch (color) {
    case 'purple':
      return { bg: 'bg-purple-100 text-purple-700 border-purple-200', solidBg: 'bg-purple-600', ring: 'ring-purple-500' };
    case 'emerald':
      return { bg: 'bg-emerald-100 text-emerald-700 border-emerald-200', solidBg: 'bg-emerald-600', ring: 'ring-emerald-500' };
    case 'rose':
      return { bg: 'bg-rose-100 text-rose-700 border-rose-200', solidBg: 'bg-rose-600', ring: 'ring-rose-500' };
    case 'amber':
      return { bg: 'bg-amber-100 text-amber-700 border-amber-200', solidBg: 'bg-amber-600', ring: 'ring-amber-500' };
    case 'teal':
      return { bg: 'bg-teal-100 text-teal-700 border-teal-200', solidBg: 'bg-teal-600', ring: 'ring-teal-500' };
    case 'indigo':
      return { bg: 'bg-indigo-100 text-indigo-700 border-indigo-200', solidBg: 'bg-indigo-600', ring: 'ring-indigo-500' };
    case 'blue':
    default:
      return { bg: 'bg-blue-100 text-blue-700 border-blue-200', solidBg: 'bg-blue-600', ring: 'ring-blue-500' };
  }
}

export function getInitials(name: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function triggerConfetti() {
  try {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#2563eb', '#16a34a', '#f59e0b', '#8b5cf6'],
    });
  } catch {
    // Fallback
  }
}

export function calculateAdherence(logs: DoseLog[], schedules: DoseSchedule[], daysCount: number = 7) {
  let totalScheduled = 0;
  let totalTaken = 0;
  let totalSkipped = 0;
  let totalMissed = 0;

  const today = new Date();
  const dateStrings: string[] = [];
  for (let i = 0; i < daysCount; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    dateStrings.push(`${yyyy}-${mm}-${dd}`);
  }

  dateStrings.forEach((dateStr) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dayOfWeek = new Date(y, m - 1, d).getDay();
    
    // Find active schedules for this day
    const daySchedules = schedules.filter(
      s => s.daysOfWeek.length === 0 || s.daysOfWeek.includes(dayOfWeek)
    );

    totalScheduled += daySchedules.length;

    const dayLogs = logs.filter(l => l.scheduledDate === dateStr);
    dayLogs.forEach(log => {
      if (log.status === 'taken') totalTaken++;
      else if (log.status === 'skipped') totalSkipped++;
      else if (log.status === 'missed') totalMissed++;
    });
  });

  const percentage = totalScheduled > 0 ? Math.min(100, Math.round((totalTaken / totalScheduled) * 100)) : 100;

  return {
    totalScheduled,
    totalTaken,
    totalSkipped,
    totalMissed,
    percentage,
  };
}

export function getStockStatus(med: Medication): {
  status: 'safe' | 'low' | 'empty';
  label: string;
  badgeClass: string;
  progressClass: string;
  percent: number;
} {
  if (med.currentStock <= 0) {
    return {
      status: 'empty',
      label: 'Stok Habis!',
      badgeClass: 'bg-red-100 text-red-700 border-red-200',
      progressClass: 'bg-red-500',
      percent: 0,
    };
  }
  if (med.currentStock <= med.minStockThreshold) {
    const percent = Math.min(100, Math.round((med.currentStock / (med.minStockThreshold * 2)) * 100));
    return {
      status: 'low',
      label: `Stok Menipis (sisa ${med.currentStock})`,
      badgeClass: 'bg-orange-100 text-orange-800 border-orange-200',
      progressClass: 'bg-orange-500',
      percent,
    };
  }
  const percent = Math.min(100, Math.round((med.currentStock / (med.minStockThreshold * 3)) * 100));
  return {
    status: 'safe',
    label: `Stok Cukup (${med.currentStock} ${med.stockUnit})`,
    badgeClass: 'bg-green-50 text-green-700 border-green-200',
    progressClass: 'bg-green-500',
    percent,
  };
}
