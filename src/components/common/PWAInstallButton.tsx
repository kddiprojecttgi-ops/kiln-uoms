import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="Add to Home Screen"
        aria-label="Add to Home Screen"
        className="h-10 inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 sm:px-3.5 text-[13px] font-semibold text-indigo-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="Add to Home Screen"
          aria-label="Add to Home Screen"
          className="h-10 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="w-4 h-4 text-indigo-600 shrink-0" />
          <span className="hidden sm:inline">Add Icon</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 ops-fade-in"
            onClick={() => setShowIOSGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Add to Home Screen"
          >
            <div
              className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl ops-pop-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/apple-touch-icon.png"
                    alt="Operations App Icon"
                    className="w-12 h-12 rounded-2xl shadow-md shrink-0"
                  />
                  <div>
                    <h3 className="text-[15px] font-extrabold text-slate-900 leading-[1.35]">
                      Home Screen ပေါ် တင်ရန်
                    </h3>
                    <p className="text-[12px] text-slate-500 font-medium">iPhone / iPad (Safari)</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="mt-4 space-y-2.5 text-[13px] text-slate-700 leading-[1.6] list-decimal list-inside">
                <li>
                  Safari အောက်ခြေရှိ <strong className="text-slate-900">Share</strong> ခလုတ်ကို နှိပ်ပါ။
                </li>
                <li>
                  အောက်သို့ဆွဲပြီး <strong className="text-slate-900">Add to Home Screen</strong> ကို ရွေးပါ။
                </li>
                <li>
                  ညာဘက်အပေါ်ရှိ <strong className="text-slate-900">Add</strong> ကို နှိပ်ပါ။
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full h-10 rounded-xl bg-slate-900 text-white text-[13px] font-bold hover:bg-indigo-600 transition-colors cursor-pointer"
              >
                ပိတ်မည်
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
