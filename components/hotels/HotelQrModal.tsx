'use client';

import { useEffect, useState } from 'react';
import { signIn } from 'next-auth/react';
import { Account } from '@/components/account/useAccount';
import { Language, useTranslation } from '@/lib/i18n';

// Хэрэглэгчийн нээх гэсэн зүйл
export interface HotelTarget {
  action: 'qr' | 'details';
  id: string;
  name: string;
}

const PENDING_KEY = 'pending-hotel'; // Нэвтэрч ирсний дараа үргэлжлүүлж нээхэд

// Нэвтрэхээс өмнө дарсан буудлыг нэг удаа буцааж авах
export function takePendingTarget(): HotelTarget | undefined {
  const saved = sessionStorage.getItem(PENDING_KEY);
  sessionStorage.removeItem(PENDING_KEY);
  return saved ? JSON.parse(saved) : undefined;
}

interface HotelQrModalProps {
  target: HotelTarget;
  account?: Account;
  language: Language;
  onClose: () => void;
}

// Нэвтрэхийг хүсэх цонх, нэвтэрсэн бол QR код
export default function HotelQrModal({ target, account, language, onClose }: HotelQrModalProps) {
  const t = useTranslation(language);
  const [qr, setQr] = useState<{ url: string; svg: string }>();
  const [failed, setFailed] = useState(false);
  const signedIn = Boolean(account?.user);

  useEffect(() => {
    if (!signedIn || target.action !== 'qr') return;
    let active = true;
    setQr(undefined);
    setFailed(false);
    fetch(`/api/qr?${new URLSearchParams({ hotel: target.id, lang: language })}`)
      .then(response => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then(data => active && setQr(data))
      .catch(err => {
        console.error('QR:', err);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [signedIn, target.action, target.id, language]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSignIn = () => {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(target));
    signIn('google', { redirectTo: '/' });
  };

  let content;
  if (!account) {
    content = <p>{t.loading}</p>;
  } else if (!account.configured) {
    content = <p>{t.signInNotReady}</p>;
  } else if (!signedIn) {
    content = (
      <>
        <p className="mb-5">{target.action === 'qr' ? t.signInForQr : t.signInForDetails}</p>
        <button onClick={handleSignIn} className="w-full min-h-[48px] px-4 rounded-lg bg-blue-700 text-white font-bold">
          {t.signIn}
        </button>
      </>
    );
  } else if (failed) {
    content = <p className="text-red-700">{t.qrFailed}</p>;
  } else if (!qr) {
    content = <p>{t.loading}</p>;
  } else {
    content = (
      <>
        <img
          src={`data:image/svg+xml;utf8,${encodeURIComponent(qr.svg)}`}
          alt={`QR: ${target.name}`}
          className="mx-auto w-64 max-w-full"
        />
        <p className="my-4">{t.qrHelp}</p>
        <a
          href={qr.url}
          target="_blank"
          rel="noopener"
          className="flex items-center justify-center w-full min-h-[48px] px-4 rounded-lg border border-blue-700 text-blue-800 font-bold"
        >
          {t.openHere}
        </a>
      </>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={target.name}
        className="relative w-full max-w-sm max-h-full overflow-y-auto bg-white rounded-2xl shadow-2xl p-6 text-center text-base text-gray-800"
        onClick={event => event.stopPropagation()}
      >
        <button onClick={onClose} aria-label={t.close} className="absolute top-2 right-2 w-11 h-11 text-3xl leading-none text-gray-700">
          ×
        </button>
        <h2 className="px-8 mb-4 text-xl font-bold text-gray-900">{target.name}</h2>
        {content}
      </div>
    </div>
  );
}
