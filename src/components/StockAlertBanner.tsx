import React from 'react';
import { Package, PlusCircle, ArrowRight, AlertTriangle } from 'lucide-react';
import { Medication } from '../types';

interface StockAlertBannerProps {
  lowStockMeds: Medication[];
  onQuickRefill: (medicationId: string, amount: number) => void;
  onNavigateToStock: () => void;
}

export const StockAlertBanner: React.FC<StockAlertBannerProps> = ({
  lowStockMeds,
  onQuickRefill,
  onNavigateToStock,
}) => {
  if (lowStockMeds.length === 0) return null;

  const emptyMeds = lowStockMeds.filter(m => m.currentStock <= 0);
  const runningLowMeds = lowStockMeds.filter(m => m.currentStock > 0);

  return (
    <div className="bg-orange-50/95 border-b border-orange-200 px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        <div className="flex items-start sm:items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0 mt-0.5 sm:mt-0">
            {emptyMeds.length > 0 ? (
              <AlertTriangle className="w-4 h-4 text-red-600 animate-pulse" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-orange-600" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-xs sm:text-sm text-orange-950 uppercase tracking-wider">
                Peringatan Stok Obat
              </span>
              {emptyMeds.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[11px] font-bold border border-red-200">
                  {emptyMeds.length} Habis
                </span>
              )}
              {runningLowMeds.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[11px] font-bold border border-orange-200">
                  {runningLowMeds.length} Menipis
                </span>
              )}
            </div>
            <p className="text-xs text-orange-800/90 mt-0.5">
              {lowStockMeds.map(m => `${m.name} (sisa ${m.currentStock} ${m.stockUnit})`).join(' • ')}
            </p>
          </div>
        </div>

        {/* Action Shortcuts */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {lowStockMeds.slice(0, 2).map(med => (
            <button
              key={med.id}
              type="button"
              onClick={() => onQuickRefill(med.id, med.refillAmountDefault || 20)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-orange-100/70 text-slate-700 border border-orange-200 text-xs font-semibold shadow-2xs transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5 text-blue-600" />
              <span>Isi Ulang {med.name.split(' ')[0]} (+{med.refillAmountDefault || 20})</span>
            </button>
          ))}
          <button
            type="button"
            onClick={onNavigateToStock}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <span>Kelola Semua Stok</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

      </div>
    </div>
  );
};
