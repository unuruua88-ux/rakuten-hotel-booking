'use client';

import { signIn, signOut } from 'next-auth/react';
import { Language, useTranslation } from '@/lib/i18n';
import { Account } from './useAccount';

// Нэвтрэх/гарах мөр. Google тохируулаагүй бол харагдахгүй
export default function AccountBar({ account, language }: { account?: Account; language: Language }) {
  const t = useTranslation(language);
  if (!account?.configured) return null;

  const buttonClass = 'min-h-[44px] px-4 rounded-lg border border-gray-300 bg-white font-medium text-gray-800';
  return (
    <div className="mb-6 flex flex-wrap items-center justify-end gap-3 text-base text-gray-800">
      {account.user ? (
        <>
          <span>👤 {account.user.name}</span>
          <button onClick={() => signOut({ redirectTo: '/' })} className={buttonClass}>{t.signOut}</button>
        </>
      ) : (
        <button onClick={() => signIn('google', { redirectTo: '/' })} className={buttonClass}>{t.signIn}</button>
      )}
    </div>
  );
}
