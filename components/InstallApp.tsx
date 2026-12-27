'use client';

import { useEffect, useState } from 'react';
import { Language, useTranslation } from '@/lib/i18n';

// Chrome/Edge/Android-ийн суулгах цонхны event (TypeScript-д бэлэн төрөл байхгүй)
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

// "Апп болгож суулгах" товч. Аль хэдийн суулгасан эсвэл дэмждэггүй бол харагдахгүй
export default function InstallApp({ language }: { language: Language }) {
  const t = useTranslation(language);
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent>();
  const [isIos, setIsIos] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(err => console.error('Service worker:', err));
    }

    const installed =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    // iPad нь өөрийгөө Mac гэж танилцуулдаг тул мэдрэгч дэлгэцээр нь ялгана
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    setIsIos(ios && !installed);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => setPromptEvent(undefined);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (!promptEvent && !isIos) return null;

  const handleClick = async () => {
    if (promptEvent) {
      await promptEvent.prompt();
      setPromptEvent(undefined); // Нэг event-ийг нэг л удаа ашиглаж болно
    } else {
      setShowIosHelp(show => !show);
    }
  };

  return (
    <div className="mb-6 text-center">
      <button
        onClick={handleClick}
        className="min-h-[44px] px-5 py-2.5 rounded-lg border border-blue-700 text-blue-800 font-semibold bg-white"
      >
        📲 {t.installApp}
      </button>
      {showIosHelp && <p className="mt-3 text-base text-gray-800">{t.installIos}</p>}
    </div>
  );
}
