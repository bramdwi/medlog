import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Package, 
  Clock, 
  Edit, 
  Trash2, 
  History, 
  Tag,
  Users,
  Layers,
  LayoutGrid,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { Medication, DoseSchedule, StockTransaction, UserProfile, MedicationCategory } from '../types';
import { 
  getMealInstructionMeta, 
  getFormLabel, 
  getColorTheme, 
  getStockStatus,
  getProfileColorClasses
} from '../utils/helpers';

interface MedicationListProps {
  medications: Medication[];
  schedules: DoseSchedule[];
  stockTransactions: StockTransaction[];
  profiles: UserProfile[];
  categories: MedicationCategory[];
  activeProfileId: string;
  onOpenAddModal: () => void;
  onEditMedication: (medication: Medication) => void;
  onDeleteMedication: (medicationId: string) => void;
  onRefillStock: (medicationId: string, amount: number, note?: string) => void;
  onOpenCategoryModal: () => void;
  onSelectProfile?: (profileId: string) => void;
}

export const MedicationList: React.FC<MedicationListProps> = ({
  medications,
  schedules,
  stockTransactions,
  profiles,
  categories,
  activeProfileId,
  onOpenAddModal,
  onEditMedication,
  onDeleteMedication,
  onRefillStock,
  onOpenCategoryModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [selectedProfileFilter, setSelectedProfileFilter] = useState<string>('active');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'empty' | 'safe'>('all');
  const [viewMode, setViewMode] = useState<'grouped' | 'grid'>('grouped');
  
  // Collapse state for category groups
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  const [selectedMedForHistory, setSelectedMedForHistory] = useState<Medication | null>(null);
  const [customRefillMed, setCustomRefillMed] = useState<Medication | null>(null);
  const [customRefillAmount, setCustomRefillAmount] = useState<number>(30);
  const [customRefillNote, setCustomRefillNote] = useState<string>('');

  const toggleCategoryCollapse = (catId: string) => {
    setCollapsedCategories(prev => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  // Determine effective profile filter
  const targetProfileId = selectedProfileFilter === 'active' 
    ? activeProfileId 
    : selectedProfileFilter === 'all' 
      ? null 
      : selectedProfileFilter;

  // Filtered meds
  const filteredMeds = medications.filter(med => {
    // 1. Profile filter
    if (targetProfileId && med.profileId !== targetProfileId) {
      return false;
    }

    // 2. Category filter
    if (selectedCategoryFilter !== 'all') {
      if (selectedCategoryFilter === 'uncategorized') {
        if (med.categoryId) return false;
      } else {
        if (med.categoryId !== selectedCategoryFilter) return false;
      }
    }

    // 3. Search query
    const matchesSearch = 
      med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (med.genericName && med.genericName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (med.indication && med.indication.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    // 4. Stock filter
    const stockInfo = getStockStatus(med);
    if (stockFilter === 'empty') return stockInfo.status === 'empty';
    if (stockFilter === 'low') return stockInfo.status === 'low' || stockInfo.status === 'empty';
    if (stockFilter === 'safe') return stockInfo.status === 'safe';

    return true;
  });

  const handleConfirmCustomRefill = (e: React.FormEvent) => {
    e.preventDefault();
    if (customRefillMed && customRefillAmount > 0) {
      onRefillStock(customRefillMed.id, customRefillAmount, customRefillNote || 'Isi ulang stok mandiri');
      setCustomRefillMed(null);
      setCustomRefillAmount(30);
      setCustomRefillNote('');
    }
  };

  const getSchedulesForMed = (medId: string) => {
    return schedules.filter(s => s.medicationId === medId);
  };

  const getHistoryForMed = (medId: string) => {
    return stockTransactions
      .filter(t => t.medicationId === medId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getProfileForMed = (profileId: string): UserProfile | undefined => {
    return profiles.find(p => p.id === profileId);
  };

  const getCategoryForMed = (categoryId?: string): MedicationCategory | undefined => {
    if (!categoryId) return undefined;
    return categories.find(c => c.id === categoryId);
  };

  // Group medications by category
  const groupedMedications = useMemo(() => {
    const map = new Map<string, Medication[]>();
    
    // Initialize groups for all categories
    categories.forEach(c => {
      map.set(c.id, []);
    });
    map.set('uncategorized', []);

    // Distribute filtered meds
    filteredMeds.forEach(med => {
      const catKey = med.categoryId && categories.some(c => c.id === med.categoryId) 
        ? med.categoryId 
        : 'uncategorized';
      const list = map.get(catKey) || [];
      list.push(med);
      map.set(catKey, list);
    });

    return map;
  }, [filteredMeds, categories]);

  // Render a single medication card component
  const renderMedicationCard = (med: Medication) => {
    const mealMeta = getMealInstructionMeta(med.mealInstruction);
    const stockInfo = getStockStatus(med);
    const medSchedules = getSchedulesForMed(med.id);
    const isLowStock = stockInfo.status === 'low' || stockInfo.status === 'empty';
    const profile = getProfileForMed(med.profileId);
    const category = getCategoryForMed(med.categoryId);
    const profileColor = profile ? getProfileColorClasses(profile.avatarColor) : null;

    return (
      <div
        key={med.id}
        className={`bg-white rounded-2xl border transition-all flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-sm ${
          isLowStock ? 'border-orange-300 ring-2 ring-orange-100' : 'border-slate-200 hover:border-blue-300'
        }`}
      >
        {/* Top Section */}
        <div className="p-5 space-y-3">
          
          {/* Profile & Category Header Badge */}
          <div className="flex items-center justify-between gap-1 text-[11px] pb-1 border-b border-slate-100">
            {profile && (
              <span className={`flex items-center gap-1 font-bold px-2 py-0.5 rounded-md border ${profileColor?.bg}`}>
                <span>{profile.avatarEmoji || 'U'}</span>
                <span>{profile.name}</span>
              </span>
            )}
            {category && (
              <span className="text-slate-500 font-semibold truncate max-w-[140px] flex items-center gap-1">
                <span>{category.iconEmoji || 'Tag'}</span>
                <span className="truncate">{category.name}</span>
              </span>
            )}
          </div>

          {/* Header Row: Name & Actions */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-base font-bold text-slate-800 truncate leading-tight">
                {med.name}
              </h4>
              {med.genericName && (
                <p className="text-xs text-slate-500 italic truncate">
                  {med.genericName}
                </p>
              )}
            </div>

            <div className="flex items-center space-x-1 shrink-0">
              <button
                type="button"
                onClick={() => onEditMedication(med)}
                title="Edit data obat & jadwal"
                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Hapus obat "${med.name}" beserta seluruh jadwalnya?`)) {
                    onDeleteMedication(med.id);
                  }
                }}
                title="Hapus obat ini"
                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Form & Meal Badges */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
              {getFormLabel(med.form)}
            </span>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${mealMeta.badgeBg}`}>
              {mealMeta.label}
            </span>
          </div>

          {/* Indication & Dosage */}
          <div className="text-xs space-y-1 text-slate-600">
            <div>
              <span className="text-slate-400">Dosis: </span>
              <strong className="text-slate-800">{med.dosage}</strong>
            </div>
            {med.indication && (
              <div className="text-blue-700 font-medium truncate">
                {med.indication}
              </div>
            )}
          </div>

          {/* Daily Schedule Times List */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1 font-semibold">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                Jadwal Harian ({medSchedules.length}x):
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {medSchedules.length === 0 ? (
                <span className="text-[11px] text-slate-400 italic">Hanya saat dibutuhkan (PRN)</span>
              ) : (
                medSchedules.map(sch => (
                  <span
                    key={sch.id}
                    className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-xs font-bold font-mono"
                  >
                    {sch.time} WIB
                  </span>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Stock Health & Management Panel (Bottom of card) */}
        <div className="bg-slate-50 p-4 border-t border-slate-200/80 space-y-3">
          
          {/* Stock progress header */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-slate-500" />
                Sisa Stok:
              </span>
              <span className={`font-bold tabular-nums ${isLowStock ? 'text-orange-600' : 'text-slate-900'}`}>
                {med.currentStock} {med.stockUnit}
              </span>
            </div>

            {/* Visual Progress Meter */}
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${stockInfo.progressClass}`}
                style={{ width: `${Math.max(5, Math.min(100, (med.currentStock / (med.minStockThreshold * 2.5)) * 100))}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Batas Aman: ≥{med.minStockThreshold} {med.stockUnit}</span>
              <span className={`font-bold ${isLowStock ? 'text-orange-700' : 'text-green-700'}`}>
                {stockInfo.label}
              </span>
            </div>
          </div>

          {/* Refill Action Bar */}
          <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-1">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onRefillStock(med.id, 10, 'Isi ulang cepat 10 unit')}
                title="Tambah +10 stok seketika"
                className="px-2 py-1 bg-white hover:bg-blue-50 text-blue-700 border border-slate-200 hover:border-blue-300 rounded-lg text-xs font-bold transition-colors shadow-2xs"
              >
                +10
              </button>
              <button
                type="button"
                onClick={() => onRefillStock(med.id, med.refillAmountDefault || 30, `Isi ulang 1 kemasan (+${med.refillAmountDefault || 30})`)}
                title={`Tambah +${med.refillAmountDefault || 30} stok`}
                className="px-2 py-1 bg-white hover:bg-blue-50 text-blue-700 border border-slate-200 hover:border-blue-300 rounded-lg text-xs font-bold transition-colors shadow-2xs"
              >
                +{med.refillAmountDefault || 30}
              </button>
              <button
                type="button"
                onClick={() => setCustomRefillMed(med)}
                title="Isi ulang dengan jumlah kustom"
                className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition-colors shadow-2xs"
              >
                Kustom...
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSelectedMedForHistory(med)}
              title="Lihat riwayat pergerakan stok obat ini"
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
            >
              <History className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Top Filter and Search Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        
        {/* Row 1: Search and Primary Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama obat, kandungan generik, atau indikasi..."
              className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-slate-50/50"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                X
              </button>
            )}
          </div>

          {/* Quick Actions: Manage Categories, View Mode & Add Medication */}
          <div className="flex items-center gap-2 flex-wrap">
            
            {/* View Mode Toggle: Grouped vs Grid */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
              <button
                type="button"
                onClick={() => setViewMode('grouped')}
                title="Kelompokkan per Kategori"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'grouped'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Per Kategori</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                title="Tampilan Grid Datar"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Semua Grid</span>
              </button>
            </div>

            {/* Manage Categories Button */}
            <button
              type="button"
              onClick={onOpenCategoryModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold transition-colors shadow-2xs"
            >
              <Tag className="w-3.5 h-3.5 text-blue-600" />
              <span>Kelola Kategori</span>
            </button>

            {/* Add Medication Button */}
            <button
              type="button"
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Obat</span>
            </button>
          </div>
        </div>

        {/* Row 2: Profile Filter and Stock Filter Chips */}
        <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Family Member Scope Filter */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1 shrink-0">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              Profil:
            </span>
            <button
              type="button"
              onClick={() => setSelectedProfileFilter('active')}
              className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 transition-all ${
                selectedProfileFilter === 'active'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Profil Aktif ({profiles.find(p => p.id === activeProfileId)?.name || 'Aktif'})
            </button>
            <button
              type="button"
              onClick={() => setSelectedProfileFilter('all')}
              className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 transition-all ${
                selectedProfileFilter === 'all'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Keluarga ({medications.length})
            </button>
            {profiles.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProfileFilter(p.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                  selectedProfileFilter === p.id
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{p.avatarEmoji || 'U'}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>

          {/* Stock Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 shrink-0">
            {[
              { id: 'all', label: 'Semua Stok' },
              { id: 'low', label: 'Stok Menipis' },
              { id: 'safe', label: 'Stok Aman' },
            ].map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setStockFilter(id as any)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  stockFilter === id
                    ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

        </div>

        {/* Row 3: Category Filter Horizontal Bar */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1 shrink-0 mr-1">
            <Tag className="w-3.5 h-3.5 text-slate-400" />
            Kategori:
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategoryFilter('all')}
            className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 transition-all ${
              selectedCategoryFilter === 'all'
                ? 'bg-slate-800 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Semua Kategori ({filteredMeds.length})
          </button>
          {categories.map(c => {
            const count = medications.filter(m => {
              if (targetProfileId && m.profileId !== targetProfileId) return false;
              return m.categoryId === c.id;
            }).length;

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategoryFilter(c.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                  selectedCategoryFilter === c.id
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>{c.iconEmoji || 'Tag'}</span>
                <span>{c.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  selectedCategoryFilter === c.id ? 'bg-white/30 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Main Medication Display */}
      {filteredMeds.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200 shadow-xs text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto text-xl font-bold">
            Obat
          </div>
          <h3 className="text-base font-bold text-slate-800">
            Tidak Ditemukan Obat yang Sesuai
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Coba ubah kata kunci pencarian atau bersihkan filter kategori/stok untuk melihat daftar obat.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategoryFilter('all');
              setStockFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            Reset Filter
          </button>
        </div>
      ) : viewMode === 'grouped' ? (
        /* ================= GROUPED BY CATEGORY VIEW ================= */
        <div className="space-y-6">
          {/* Render category sections */}
          {categories.map(category => {
            const medsInCat = groupedMedications.get(category.id) || [];
            if (medsInCat.length === 0 && selectedCategoryFilter !== 'all') return null;
            if (medsInCat.length === 0 && selectedCategoryFilter === 'all') return null;

            const isCollapsed = !!collapsedCategories[category.id];
            const theme = getColorTheme(category.color || 'blue');

            return (
              <div
                key={category.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
              >
                {/* Category Header Bar */}
                <div
                  onClick={() => toggleCategoryCollapse(category.id)}
                  className="p-4 bg-slate-50/80 hover:bg-slate-100/70 cursor-pointer border-b border-slate-200 flex items-center justify-between transition-colors select-none"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-lg shadow-2xs">
                      {category.iconEmoji || 'Tag'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900">
                          {category.name}
                        </h3>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${theme.badge}`}>
                          {medsInCat.length} Obat
                        </span>
                        {category.isCustom && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                            Kustom
                          </span>
                        )}
                      </div>
                      {category.description && (
                        <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">
                          {category.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-slate-400 font-semibold hidden sm:inline">
                      {isCollapsed ? 'Tampilkan' : 'Sembunyikan'}
                    </span>
                    {isCollapsed ? (
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Medications Cards in this Category */}
                {!isCollapsed && (
                  <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 bg-slate-50/30">
                    {medsInCat.map(med => renderMedicationCard(med))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Uncategorized Medications Group */}
          {(() => {
            const uncategorizedMeds = groupedMedications.get('uncategorized') || [];
            if (uncategorizedMeds.length === 0) return null;
            const isCollapsed = !!collapsedCategories['uncategorized'];

            return (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div
                  onClick={() => toggleCategoryCollapse('uncategorized')}
                  className="p-4 bg-slate-50 hover:bg-slate-100/70 cursor-pointer border-b border-slate-200 flex items-center justify-between transition-colors select-none"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-lg shadow-2xs">
                      Folder
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900">
                          Obat Tanpa Kategori Khusus
                        </h3>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {uncategorizedMeds.length} Obat
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Obat yang belum ditetapkan ke kategori tertentu
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {isCollapsed ? (
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 bg-slate-50/30">
                    {uncategorizedMeds.map(med => renderMedicationCard(med))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      ) : (
        /* ================= FLAT GRID VIEW ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMeds.map(med => renderMedicationCard(med))}
        </div>
      )}

      {/* Custom Refill Dialog Modal */}
      {customRefillMed && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleConfirmCustomRefill} className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Isi Ulang Stok: {customRefillMed.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Stok saat ini: <strong>{customRefillMed.currentStock} {customRefillMed.stockUnit}</strong>
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Jumlah Penambahan ({customRefillMed.stockUnit}):
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={customRefillAmount}
                  onChange={(e) => setCustomRefillAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan / Pembelian (Opsional):
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Beli di Apotek Kimia Farma..."
                  value={customRefillNote}
                  onChange={(e) => setCustomRefillNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCustomRefillMed(null)}
                className="px-4 py-2 text-xs text-slate-600 hover:text-slate-800 font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
              >
                Tambah ke Stok
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stock Movement History Modal */}
      {selectedMedForHistory && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Riwayat Stok: {selectedMedForHistory.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Total stok sekarang: <strong>{selectedMedForHistory.currentStock} {selectedMedForHistory.stockUnit}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMedForHistory(null)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1"
              >
                X
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {getHistoryForMed(selectedMedForHistory.id).length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  Belum ada log pergerakan stok yang tercatat untuk obat ini.
                </div>
              ) : (
                getHistoryForMed(selectedMedForHistory.id).map(tx => (
                  <div
                    key={tx.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${tx.amount > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="font-semibold text-slate-800">
                          {tx.type === 'refill' ? 'Isi Ulang' : tx.type === 'consumed' ? 'Konsumsi Dosis' : 'Penyesuaian'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {tx.note || new Date(tx.date).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`font-bold font-mono text-sm ${tx.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        Sisa: {tx.remainingStock}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedMedForHistory(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
