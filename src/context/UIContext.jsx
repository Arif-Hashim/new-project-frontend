import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const UIContext = createContext(null);
export const useUI = () => useContext(UIContext);

export function UIProvider({ children }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [composer, setComposer] = useState({ open: false, type: 'update' });

  const openComposer = useCallback((type = 'update') => { setCreateOpen(false); setComposer({ open: true, type }); }, []);
  const closeComposer = useCallback(() => setComposer((c) => ({ ...c, open: false })), []);

  const value = useMemo(() => ({
    createOpen, setCreateOpen, composer, openComposer, closeComposer,
  }), [createOpen, composer, openComposer, closeComposer]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
