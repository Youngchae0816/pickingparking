import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getToken as loadToken,
  setToken as saveToken,
  clearToken
} from '../lib/authStorage';

type AuthContextType = {
  token: string | null;
  ready: boolean;
  signIn: (t: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthContextType>({
  token: null,
  ready: false,
  signIn: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const t = await loadToken();
        if (t) setTokenState(t);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const signIn = async (t: string) => {
    await saveToken(t);       // AsyncStorage에 저장
    setTokenState(t);         // 메모리 상태 반영
  };

  const signOut = async () => {
    await clearToken();       // AsyncStorage에서 삭제
    setTokenState(null);      // 메모리 상태 초기화
  };

  return (
    <Ctx.Provider value={{ token, ready, signIn, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  return useContext(Ctx);
}
