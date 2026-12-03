'use client';

import React, { createContext, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import type { ShowroomSettings } from '@/types/showroom';
import { DEFAULT_SHOWROOM_SETTINGS } from '@/config/showroom';

export interface ShortlistItem {
  id: string;
  productCode: string;
  slug: string;
  name: string;
  imageUrl: string;
  selectedColor?: string;
  selectedFabric?: string;
}

interface ShowroomContextValue {
  settings: ShowroomSettings;
  shortlist: ShortlistItem[];
  isShortlistOpen: boolean;
  setIsShortlistOpen: (open: boolean) => void;
  toggleShortlistItem: (item: ShortlistItem) => void;
  removeShortlistItem: (id: string) => void;
  clearShortlist: () => void;
  isShortlisted: (id: string) => boolean;
}

const ShowroomContext = createContext<ShowroomContextValue | null>(null);

const SHORTLIST_STORAGE_KEY = 'shifa_stores_shortlist_v1';
const SHORTLIST_EVENT = 'shifa-shortlist-update';

function subscribeShortlist(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(SHORTLIST_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(SHORTLIST_EVENT, callback);
  };
}

function getShortlistSnapshot(): string {
  try {
    return window.localStorage.getItem(SHORTLIST_STORAGE_KEY) || '[]';
  } catch {
    return '[]';
  }
}

function getShortlistServerSnapshot(): string {
  return '[]';
}

export function ShowroomProvider({
  initialSettings,
  children,
}: {
  initialSettings?: ShowroomSettings;
  children: React.ReactNode;
}) {
  const settings = initialSettings ?? DEFAULT_SHOWROOM_SETTINGS;
  const [isShortlistOpen, setIsShortlistOpen] = useState(false);

  const rawShortlist = useSyncExternalStore(
    subscribeShortlist,
    getShortlistSnapshot,
    getShortlistServerSnapshot
  );

  const shortlist = useMemo<ShortlistItem[]>(() => {
    try {
      const parsed = JSON.parse(rawShortlist) as ShortlistItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawShortlist]);

  const persist = (next: ShortlistItem[]) => {
    try {
      window.localStorage.setItem(SHORTLIST_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(SHORTLIST_EVENT));
    } catch {
      // Ignore quota or private-mode errors.
    }
  };

  const toggleShortlistItem = (item: ShortlistItem) => {
    const exists = shortlist.some((x) => x.id === item.id);
    if (exists) {
      persist(shortlist.filter((x) => x.id !== item.id));
    } else {
      persist([...shortlist, item]);
    }
  };

  const removeShortlistItem = (id: string) => {
    persist(shortlist.filter((x) => x.id !== id));
  };

  const clearShortlist = () => persist([]);

  const isShortlisted = (id: string) => shortlist.some((x) => x.id === id);

  return (
    <ShowroomContext.Provider
      value={{
        settings,
        shortlist,
        isShortlistOpen,
        setIsShortlistOpen,
        toggleShortlistItem,
        removeShortlistItem,
        clearShortlist,
        isShortlisted,
      }}
    >
      {children}
    </ShowroomContext.Provider>
  );
}

export function useShowroom() {
  const ctx = useContext(ShowroomContext);
  if (!ctx) {
    throw new Error('useShowroom must be used inside ShowroomProvider');
  }
  return ctx;
}
