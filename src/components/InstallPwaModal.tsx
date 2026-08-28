import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share, PlusSquare, Check, Sparkles } from 'lucide-react';

interface InstallPwaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallPwaModal: React.FC<InstallPwaModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if already installed / running in standalone PWA mode
    const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    setIsStandalone(!!isStandaloneMode);

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Catch Chrome/Android beforeinstallprompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Install MedLog ke HP
              </h2>
              <p className="text-xs text-slate-500">
                Akses cepat langsung dari layar utama tanpa browser
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Benefits Cards */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Mode Offline</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Bisa dibuka kapan saja bahkan saat tanpa sinyal internet.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Layar Penuh</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Tampilan fullscreen seperti aplikasi native di Google Play / App Store.
            </p>
          </div>
        </div>

        {/* Already Running in Standalone */}
        {isStandalone || isInstalled ? (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center space-y-1">
            <Check className="w-6 h-6 text-emerald-600 mx-auto" />
            <p className="font-bold">Aplikasi MedLog Sudah Terpasang!</p>
            <p className="text-[11px] text-emerald-700 font-normal">
              Anda sedang menggunakan MedLog dalam mode aplikasi layar utama.
            </p>
          </div>
        ) : deferredPrompt ? (
          /* Android / Chrome One-Click Install Button */
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleInstallClick}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Install Sekarang ke HP</span>
            </button>
            <p className="text-center text-[11px] text-slate-400">
              Ukuran sangat ringan (kurang dari 2 MB) dan tidak memakan memori HP.
            </p>
          </div>
        ) : isIOS ? (
          /* iOS Safari Step-by-Step Guidance */
          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-3 text-xs">
            <p className="font-bold text-blue-900">
              Cara Install di iPhone / iPad (Safari):
            </p>
            <ol className="space-y-2 text-slate-700 text-[11px] list-decimal list-inside leading-relaxed">
              <li>
                Tekan tombol <strong>Bagikan / Share</strong> (<Share className="w-3.5 h-3.5 inline text-blue-600" /> di bilah navigasi bawah Safari).
              </li>
              <li>
                Gulir ke bawah dan pilih opsi <strong>'Tambahkan ke Layar Utama' (Add to Home Screen)</strong> (<PlusSquare className="w-3.5 h-3.5 inline text-blue-600" />).
              </li>
              <li>
                Tekan <strong>Tambah (Add)</strong> di pojok kanan atas.
              </li>
            </ol>
          </div>
        ) : (
          /* General Android Chrome / Desktop Browser guidance */
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <p className="font-bold text-slate-800">
              Cara Menambahkan ke Layar Utama:
            </p>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Buka menu browser Anda (titik tiga ⋮ di pojok kanan atas) lalu pilih <strong>"Instal aplikasi"</strong> atau <strong>"Tambahkan ke Layar Utama"</strong>.
            </p>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
