"use client";

import React, { createContext, useContext, useState, useMemo } from 'react';
import type { ReactNode } from 'react';

interface Breadcrumb {
  items: Array<{
    label: string;
    link?: string;
  }>;
}

interface HeaderControls {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onGenerateSummary: () => void;
}

interface HeaderContextType {
  breadcrumb: Breadcrumb | null;
  setBreadcrumb: (breadcrumb: Breadcrumb | null) => void;
  headerControls: HeaderControls | null;
  setHeaderControls: (controls: HeaderControls | null) => void;
}

const HeaderContext = createContext<HeaderContextType | undefined>(undefined);

export const HeaderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [breadcrumb, setBreadcrumb] = useState<Breadcrumb | null>(null);
  const [headerControls, setHeaderControls] = useState<HeaderControls | null>(null);

  const value = useMemo(() => ({
    breadcrumb,
    setBreadcrumb,
    headerControls,
    setHeaderControls
  }), [breadcrumb, headerControls]);

  return (
    <HeaderContext.Provider value={value}>
      {children}
    </HeaderContext.Provider>
  );
};

export const useHeader = () => {
  const context = useContext(HeaderContext);
  if (context === undefined) {
    throw new Error('useHeader must be used within a HeaderProvider');
  }
  return context;
};

export type { Breadcrumb, HeaderControls }; 