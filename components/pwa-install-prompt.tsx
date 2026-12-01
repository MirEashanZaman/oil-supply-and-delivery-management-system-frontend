"use client";

import { useEffect, useState, useCallback } from "react";
import { Download, Smartphone, Share, PlusSquare, X, CheckCircle2 } from "lucide-react";

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

declare global {
  interface Window {
    __osdmsDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

const DISMISS_KEY = "osdms_pwa_prompt_dismissed_v1";

function detectIosSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return isIos;
}

function isRunningStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true
  );
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (isRunningStandalone()) {
      setIsInstalled(true);
      return;
    }

    setIsIos(detectIosSafari());

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {});
    }

    if (window.__osdmsDeferredPrompt) {
      setDeferredPrompt(window.__osdmsDeferredPrompt);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__osdmsDeferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
      window.dispatchEvent(new CustomEvent("osdms-pwa-ready"));
      if (!sessionStorage.getItem(DISMISS_KEY)) {
        setShowBanner(true);
      }
    };

    const handleAppInstalled = () => {
      window.__osdmsDeferredPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
      setShowBanner(false);
      setShowGuideModal(false);
      window.dispatchEvent(new CustomEvent("osdms-pwa-installed"));
    };

    const handleManualTrigger = () => {
      triggerInstall();
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("osdms-open-install", handleManualTrigger);

    // Show integrated install bar shortly after visitors enter the website
    const entryTimer = window.setTimeout(() => {
      if (!isRunningStandalone() && !sessionStorage.getItem(DISMISS_KEY)) {
        setShowBanner(true);
      }
    }, 900);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("osdms-open-install", handleManualTrigger);
      window.clearTimeout(entryTimer);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    const activePrompt = deferredPrompt || window.__osdmsDeferredPrompt;
    if (activePrompt) {
      setInstalling(true);
      try {
        await activePrompt.prompt();
        const choice = await activePrompt.userChoice;
        if (choice.outcome === "accepted") {
          window.__osdmsDeferredPrompt = null;
          setDeferredPrompt(null);
          setShowBanner(false);
          setIsInstalled(true);
        }
      } catch {
        setShowGuideModal(true);
      } finally {
        setInstalling(false);
      }
      return;
    }

    setShowGuideModal(true);
  }, [deferredPrompt]);

  const handleDismiss = () => {
    setShowBanner(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  };

  if (isInstalled) {
    return null;
  }

  return (
    <>
      {showBanner && (
        <aside
          aria-label="Install OSDMS App"
          className="fixed bottom-4 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[390px] z-[60] bg-[#0F2747] text-white border border-[#1E4A7D] rounded-xl p-3.5 sm:p-4"
        >
          <div className="flex items-start gap-3">
            <img
              src="/icon-192.png"
              alt="OSDMS App Icon"
              className="w-11 h-11 rounded-lg border border-[#1E4A7D] bg-white shrink-0 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white leading-tight truncate">
                  Install OSDMS App
                </p>
                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Dismiss install prompt"
                  className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-[#163860] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                Install the integrated web app on your phone or desktop for fast launch, GPS dispatch, and offline access.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={triggerInstall}
                  disabled={installing}
                  className="flex-1 h-9 px-3 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#111827] font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-70"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{installing ? "Installing..." : "Install App"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="h-9 px-3 rounded-lg bg-[#163860] hover:bg-[#1E4A7D] text-slate-200 font-medium text-xs transition-colors cursor-pointer"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-[#0F2747]/60 p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md bg-white text-[#111827] border border-[#E2E8F0] rounded-t-2xl sm:rounded-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#0F2747] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h2 id="pwa-install-guide-title" className="text-base font-semibold text-[#111827]">
                    Install OSDMS on Your Device
                  </h2>
                  <p className="text-xs text-[#6B7487]">
                    Standalone app mode · Zero app-store download needed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install instructions"
                className="p-1.5 rounded-lg text-[#4B5565] hover:bg-[#F5F7FA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIos ? (
              <ol className="mt-4 space-y-3 text-xs sm:text-sm text-[#4B5565]">
                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0]">
                  <Share className="w-4 h-4 text-[#0F2747] mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-[#111827]">Step 1:</strong> Tap the <strong className="text-[#111827]">Share</strong> button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0]">
                  <PlusSquare className="w-4 h-4 text-[#0F2747] mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-[#111827]">Step 2:</strong> Scroll down and tap <strong className="text-[#111827]">Add to Home Screen</strong>, then tap <strong className="text-[#111827]">Add</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-xs sm:text-sm text-[#4B5565]">
                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0]">
                  <Download className="w-4 h-4 text-[#0F2747] mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-[#111827]">Desktop (Chrome / Edge):</strong> Click the <strong className="text-[#111827]">Install icon</strong> on the right side of the address bar or open browser menu → <strong className="text-[#111827]">Cast, save, and share → Install OSDMS</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0]">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-[#111827]">Android (Chrome):</strong> Tap the <strong className="text-[#111827]">⋮ Menu</strong> in the top-right corner and select <strong className="text-[#111827]">Add to Home screen / Install app</strong>.
                  </span>
                </li>
              </ol>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-full sm:w-auto px-5 h-10 rounded-lg bg-[#0F2747] hover:bg-[#163860] text-white font-medium text-xs transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
