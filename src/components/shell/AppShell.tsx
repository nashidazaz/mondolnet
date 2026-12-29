import React from 'react';
import { BottomVoiceBar } from './BottomVoiceBar';
import { TopCommandBar } from './TopCommandBar';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen w-full bg-[#e8ebe6] text-[#0e0f0c] transition-colors duration-150 dark:bg-[#010102] dark:text-[#f7f8f8]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#9fe870] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0e0f0c] dark:focus:bg-[#5e6ad2] dark:focus:text-white"
      >
        Skip to content
      </a>
      <TopCommandBar />
      <main
        id="main-content"
        className="mx-auto w-full px-4 pt-6 pb-28 sm:px-6"
      >
        {children}
      </main>
      <BottomVoiceBar />
    </div>
  );
}
