import React, { useContext } from 'react';
import { LocalStoreProvider } from './localStore';
import { StoreCtx } from './storeTypes';
import { hasSupabase, SupabaseStoreProvider } from './supabaseStore';

// Uses the online database when it's configured, otherwise the on-phone demo.
export function StoreProvider({ children }: { children: React.ReactNode }) {
  return hasSupabase ? (
    <SupabaseStoreProvider>{children}</SupabaseStoreProvider>
  ) : (
    <LocalStoreProvider>{children}</LocalStoreProvider>
  );
}

export function useStore() {
  const s = useContext(StoreCtx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
