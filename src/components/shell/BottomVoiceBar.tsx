import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Mic,
  Send,
  ShieldCheck,
  User,
  Wrench,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { ChatTarget, Lang, Role } from '../../types/mondolnet';

const TARGETS: Array<{
  id: ChatTarget;
  labelEn: string;
  labelBn: string;
  icon: typeof Bot;
}> = [
  { id: 'ai', labelEn: 'AI', labelBn: 'এআই', icon: Bot },
  { id: 'admin', labelEn: 'Admin', labelBn: 'অ্যাডমিন', icon: ShieldCheck },
  { id: 'owner', labelEn: 'Owner', labelBn: 'মালিক', icon: User },
  { id: 'field', labelEn: 'Field Tech', labelBn: 'ফিল্ড টেক', icon: Wrench },
];

const SIMULATED_VOICE_SCRIPTS: Record<Role, Record<Lang, string[]>> = {
  admin: {
    en: [
      'Check OLT laser alerts on PON-0/1 and PON-0/2.',
      'Rafiq, please inspect the East Bridge drop splice for ONU-03.',
      'Summarize pending approvals and today due renewals.',
    ],
    bn: [
      'PON-0/1 এবং PON-0/2 এর ওএলটি লেজার অ্যালার্ট চেক করো।',
      'রফিক, ইস্ট ব্রিজে ONU-03 এর ড্রপ স্প্লাইসটা একটু দেখে আসো।',
      'অপেক্ষমাণ অনুমোদন আর আজকের মেয়াদ শেষ গ্রাহকদের সারাংশ দাও।',
    ],
  },
  owner: {
    en: [
      'Nabil, I paid 1,200 BDT for fiber patch cords — keep it under Business.',
      'How much approved business cash do we have today?',
      'Rafiq, collect the pending Banyan Bazar renewals before evening.',
    ],
    bn: [
      'নাবিল, ফাইবার প্যাচ কর্ডের জন্য ১,২০০ টাকা দিয়েছি — ব্যবসার হিসাবে রেখো।',
      'আজ আমাদের অনুমোদিত ব্যবসায়িক নগদ হিসাব কত?',
      'রফিক, সন্ধ্যার আগে বটতলা বাজারের বাকি বিলগুলো তুলে আনো।',
    ],
  },
  field: {
    en: [
      'Nabil, ONU-06 at Banyan Bazar reads -29.6 dBm; cleaning connector now.',
      'Collected 600 BDT renewal from Tariqul in Shapla Para.',
      'Check OLT status for East Bridge before I climb the pole.',
    ],
    bn: [
      'নাবিল, বটতলা বাজারে ONU-06 এখন -২৯.৬ dBm দেখাচ্ছে; কানেক্টর পরিষ্কার করছি।',
      'শাপলা পাড়ায় তারিকুলের ৬০০ টাকা নবায়ন বিল সংগ্রহ করেছি।',
      'পোলে ওঠার আগে ইস্ট ব্রিজের ওএলটি স্ট্যাটাস জানাও।',
    ],
  },
};

function defaultTargetForRole(role: Role): ChatTarget {
  if (role === 'admin') return 'ai';
  return 'admin';
}

export function BottomVoiceBar() {
  const { state, sendChat } = useAppStore();
  const { lang, role, aiMode, chatMessages } = state;

  const [target, setTarget] = useState<ChatTarget>(() => defaultTargetForRole(role));
  const [draft, setDraft] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const voiceIdxRef = useRef(0);
  const voiceTimerRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTarget(defaultTargetForRole(role));
  }, [role]);

  useEffect(() => {
    if (drawerOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages.length, drawerOpen]);

  useEffect(() => {
    return () => {
      if (voiceTimerRef.current !== null) {
        window.clearTimeout(voiceTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    sendChat(target, text);
    setDraft('');
    setDrawerOpen(true);
  };

  const handleSimulatedVoice = () => {
    if (listening) return;
    setListening(true);
    const scripts = SIMULATED_VOICE_SCRIPTS[role][lang];
    const spoken = scripts[voiceIdxRef.current % scripts.length];
    voiceIdxRef.current += 1;

    voiceTimerRef.current = window.setTimeout(() => {
      sendChat(target, spoken);
      setListening(false);
      setDrawerOpen(true);
      voiceTimerRef.current = null;
    }, 450);
  };

  const recentMessages = chatMessages.slice(-12);
  const latestMessage = chatMessages[chatMessages.length - 1];

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur-md transition-colors duration-150 dark:border-[#27272F] dark:bg-[#0B0B10]/95 dark:shadow-[0_-6px_24px_rgba(0,0,0,0.45)]">
      <div className="mx-auto max-w-[1440px]">
        {/* Expandable Cross-Role Thread Drawer */}
        {drawerOpen && (
          <div
            id="mn-message-drawer"
            className="border-b border-slate-200 bg-slate-50/95 px-3 py-3 sm:px-6 dark:border-[#27272F] dark:bg-[#121218]"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {lang === 'bn' ? 'ক্রস-রোল বার্তা ও ভয়েস থ্রেড' : 'Cross-Role Message & Voice Thread'}
                </span>
                <span className="font-mono-tabular rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-[#1E1E23] dark:text-slate-300">
                  {chatMessages.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#1E1E23] dark:hover:text-slate-100"
              >
                <span>{lang === 'bn' ? 'বন্ধ করুন' : 'Collapse'}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {recentMessages.map((msg) => {
                const isAi = msg.from === 'ai';
                const isZeroToken = msg.isFallback || msg.mode === 'zero_token';
                const body = lang === 'bn' && msg.textBn ? msg.textBn : msg.text;
                const targetMeta = TARGETS.find((item) => item.id === msg.target);

                return (
                  <div
                    key={msg.id}
                    className={`rounded-lg border px-3 py-2 text-xs ${
                      msg.isFallback
                        ? 'border-amber-500/40 bg-amber-50 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-100'
                        : isAi
                          ? 'border-emerald-500/30 bg-emerald-50/70 text-slate-800 dark:border-emerald-500/25 dark:bg-emerald-950/20 dark:text-slate-100'
                          : 'border-slate-200 bg-white text-slate-800 dark:border-[#27272F] dark:bg-[#1A1A22] dark:text-slate-100'
                    }`}
                  >
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">{msg.fromName}</span>
                        <span className="text-slate-400 dark:text-slate-500">→</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-[#262630] dark:text-slate-300">
                          {targetMeta ? (lang === 'bn' ? targetMeta.labelBn : targetMeta.labelEn) : msg.target}
                        </span>
                        {isZeroToken && (
                          <span className="font-mono-tabular rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                            0-Token
                          </span>
                        )}
                      </div>
                      <span className="font-mono-tabular text-[10px] text-slate-500 dark:text-slate-400">
                        {msg.timestamp}
                      </span>
                    </div>
                    <p className="leading-relaxed break-words">{body}</p>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        {/* Docked Composer Bar */}
        <div className="px-3 py-2 sm:px-6">
          {/* Top Micro-Row: Target Chips + Drawer Toggle */}
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label={lang === 'bn' ? 'প্রাপক নির্বাচন' : 'Message target'}>
              {TARGETS.map((item) => {
                const Icon = item.icon;
                const active = target === item.id;
                const isAiZero = item.id === 'ai' && aiMode === 'zero_token';

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTarget(item.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 ${
                      active
                        ? isAiZero
                          ? 'border-amber-500 bg-amber-500/15 text-amber-900 dark:border-amber-500/60 dark:bg-amber-500/20 dark:text-amber-200'
                          : 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:border-[#27272F] dark:bg-[#18181F] dark:text-slate-400 dark:hover:bg-[#23232C] dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span>{lang === 'bn' ? item.labelBn : item.labelEn}</span>
                    {isAiZero && <span className="font-mono-tabular text-[9px] opacity-80">(0)</span>}
                  </button>
                );
              })}

              {aiMode === 'zero_token' && target === 'ai' && (
                <span className="hidden text-[11px] text-amber-700 md:inline dark:text-amber-300">
                  {lang === 'bn'
                    ? '· অফলাইন কোর: ০-টোকেন ডিটারমিনিস্টিক উত্তর দেবে'
                    : '· Offline Core: deterministic $0 reply'}
                </span>
              )}
              {aiMode === 'zero_token' && target !== 'ai' && (
                <span className="hidden text-[11px] text-emerald-700 md:inline dark:text-emerald-400">
                  {lang === 'bn'
                    ? '· সরাসরি টিম মেসেজ তাৎক্ষণিক ডেলিভারি চালু'
                    : '· Direct team delivery live at $0 token cost'}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-controls="mn-message-drawer"
              className="inline-flex max-w-[220px] cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:max-w-xs dark:border-[#27272F] dark:bg-[#18181F] dark:text-slate-300 dark:hover:bg-[#23232C]"
            >
              <MessageSquare className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="truncate">
                {latestMessage
                  ? `${latestMessage.fromName}: ${
                      lang === 'bn' && latestMessage.textBn ? latestMessage.textBn : latestMessage.text
                    }`
                  : lang === 'bn'
                    ? 'থ্রেড দেখুন'
                    : 'Open thread'}
              </span>
              {drawerOpen ? (
                <ChevronDown className="h-3 w-3 shrink-0" />
              ) : (
                <ChevronUp className="h-3 w-3 shrink-0" />
              )}
            </button>
          </div>

          {/* Input + Voice + Send Row */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSimulatedVoice}
              disabled={listening}
              title={
                lang === 'bn'
                  ? 'সিমুলেটেড ভয়েস কমান্ড পাঠান'
                  : 'Simulate role-aware voice command'
              }
              aria-label={
                lang === 'bn'
                  ? 'সিমুলেটেড ভয়েস কমান্ড পাঠান'
                  : 'Simulate role-aware voice command'
              }
              className={`inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                listening
                  ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:border-rose-500/60 dark:bg-rose-500/20 dark:text-rose-300'
                  : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-[#2E2E38] dark:bg-[#1E1E23] dark:text-slate-200 dark:hover:bg-[#2A2A34]'
              }`}
            >
              <Mic className={`h-4 w-4 ${listening ? 'animate-pulse' : ''}`} />
              <span className="hidden sm:inline">
                {listening
                  ? lang === 'bn'
                    ? 'শুনছি…'
                    : 'Listening…'
                  : lang === 'bn'
                    ? 'ভয়েস'
                    : 'Voice'}
              </span>
            </button>

            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                aiMode === 'zero_token' && target === 'ai'
                  ? lang === 'bn'
                    ? 'এআই অফলাইন (০-টোকেন স্ট্যাটাস পেতে লিখুন)…'
                    : 'AI offline — type for deterministic $0 status…'
                  : t('chat.placeholder', lang)
              }
              className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-emerald-500 focus:bg-white focus:outline-none sm:text-sm dark:border-[#2E2E38] dark:bg-[#14141A] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-emerald-500/70 dark:focus:bg-[#181820]"
            />

            <button
              type="submit"
              disabled={!draft.trim()}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('chat.send', lang)}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
