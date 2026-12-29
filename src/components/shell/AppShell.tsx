import React from 'react';
import { BottomVoiceBar } from './BottomVoiceBar';
import { TopCommandBar } from './TopCommandBar';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 transition-colors duration-150 dark:bg-[#0B0B10] dark:text-slate-100">
      <TopCommandBar />
      <main className="mx-auto w-full max-w-[1440px] px-3 pt-4 pb-36 sm:px-6 sm:pt-5 sm:pb-32">
        {children}
      </main>
      <BottomVoiceBar />
    </div>
  );
}
