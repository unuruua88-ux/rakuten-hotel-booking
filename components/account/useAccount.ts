import { useEffect, useState } from 'react';

export interface Account {
  configured: boolean; // Google түлхүүрүүд тохируулагдсан эсэх
  user: { name: string } | null; // Нэвтэрсэн хэрэглэгч
}

// Нэвтрэлтийн төлөв. Ачаалж дуустал undefined
export function useAccount(): Account | undefined {
  const [account, setAccount] = useState<Account>();

  useEffect(() => {
    fetch('/api/account')
      .then(response => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then(setAccount)
      .catch(err => {
        console.error('Account:', err);
        setAccount({ configured: false, user: null });
      });
  }, []);

  return account;
}
