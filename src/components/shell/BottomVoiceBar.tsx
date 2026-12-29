import { useEffect, useState } from 'react';
import { MessageSquare, Mic, Send, X } from 'lucide-react';
import { toBnDigits, t } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { ChatTarget } from '../../types/mondolnet';

const TARGETS: ChatTarget[] = ['ai', 'admin', 'owner', 'field'];

const SAMPLE_VOICE_TEXT: Record<ChatTarget, { en: string; bn: string }> = {
  ai: {
    en: 'Give me a quick status on pending approvals and high laser ONUs.',
    bn: 'কতগুলো হিসাব বাকি আছে আর কোন লাইনে সমস্যা আছে বলো।',
  },
  admin: {
    en: 'Nabil, please check the latest collection entry in your queue.',
    bn: 'নাবিল, নতুন হিসাবটা একটু দেখে অনুমোদন করে দিও।',
  },
  owner: {
    en: 'Karim, today’s business ledger is synced and up to date.',
    bn: 'করিম, আজকের ব্যবসার হিসাব হালনাগাদ করা হয়েছে।',
  },
  field: {
    en: 'Rafiq, please inspect East Bridge splice box for ONU-03.',
    bn: 'রফিক, পূর্ব ব্রিজের তারের বক্সটা একটু দেখে এসো।',
  },
};

export function BottomVoiceBar() {
  const { state, sendChat } = useAppStore();
  const [target, setTarget] = useState<ChatTarget>('ai');
  const [draft, setDraft] = useState('');
  const [threadOpen, setThreadOpen] = useState(false);

  const isBn = state.lang === 'bn';
  const isWide = state.role === 'admin';
  const maxWidthClass = isWide ? 'max-w-[680px]' : 'max-w-[430px]';

  useEffect(() => {
    if (!threadOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setThreadOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [threadOpen]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    sendChat(target, cleaned);
    setDraft('');
    setThreadOpen(true);
  }

  function handleSimMic() {
    const sample = SAMPLE_VOICE_TEXT[target][state.lang];
    setDraft(sample);
  }

  function targetLabel(tk: ChatTarget): string {
    if (tk === 'ai') return 'AI';
    if (tk === 'admin') return isBn ? 'নাবিল' : 'Admin';
    if (tk === 'owner') return isBn ? 'করিম' : 'Owner';
    return isBn ? 'রফিক' : 'Field';
  }

  const msgCount = state.chatMessages.length;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-3 sm:px-4 sm:pb-4">
      <div className={`pointer-events-auto mx-auto w-full ${maxWidthClass}`}>
        {/* Thread history drawer (opens ONLY when clicked) */}
        {threadOpen && (
          <div
            role="dialog"
            aria-label={isBn ? 'বার্তার তালিকা' : 'Message thread'}
            className="overscroll-contain mb-2 max-h-72 overflow-y-auto rounded-2xl border border-[#d5d9d2] bg-[#ffffff] p-4 shadow-xl dark:border-[#23252a] dark:bg-[#0f1011]"
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#ecefe9] pb-2 dark:border-[#23252a]">
              <span className="text-sm font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                {isBn ? 'বার্তা' : 'Messages'}
              </span>
              <button
                type="button"
                onClick={() => setThreadOpen(false)}
                aria-label={isBn ? 'বন্ধ করুন' : 'Close messages'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#454745] hover:bg-[#e8ebe6] dark:text-[#8a8f98] dark:hover:bg-[#18191a]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2" aria-live="polite">
              {state.chatMessages.map((msg) => {
                const body = isBn && msg.textBn ? msg.textBn : msg.text;
                const isAi = msg.from === 'ai';
                return (
                  <div
                    key={msg.id}
                    className={`rounded-xl px-3 py-2 text-sm ${
                      isAi
                        ? 'bg-[#e8ebe6] text-[#0e0f0c] dark:bg-[#141516] dark:text-[#d0d6e0]'
                        : 'bg-[#f4f6f2] text-[#0e0f0c] dark:bg-[#18191a] dark:text-[#f7f8f8]'
                    }`}
                  >
                    <div className="mb-0.5 flex items-center justify-between gap-2 text-xs text-[#5d605c] dark:text-[#8a8f98]">
                      <span className="font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                        {msg.fromName} → {targetLabel(msg.target)}
                      </span>
                      <span className="font-mono-tabular">{msg.timestamp}</span>
                    </div>
                    <p className="leading-snug">{body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Compact floating single-row bar with :focus-within ring */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-1.5 rounded-full border border-[#d5d9d2] bg-[#ffffff]/95 p-1.5 shadow-lg backdrop-blur-sm focus-within:ring-2 focus-within:ring-[#163300] dark:border-[#23252a] dark:bg-[#0f1011]/95 dark:focus-within:ring-[#828fff]"
        >
          {/* Target chips */}
          <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-[#e8ebe6] p-0.5 dark:bg-[#141516]">
            {TARGETS.map((tk) => {
              const active = target === tk;
              return (
                <button
                  key={tk}
                  type="button"
                  onClick={() => setTarget(tk)}
                  aria-pressed={active}
                  className={`min-h-8 rounded-full px-2 text-xs font-semibold transition-colors duration-150 ${
                    active
                      ? 'bg-[#163300] text-[#9fe870] dark:bg-[#5e6ad2] dark:text-white'
                      : 'text-[#454745] hover:text-[#0e0f0c] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
                  }`}
                >
                  {targetLabel(tk)}
                </button>
              );
            })}
          </div>

          {/* Input */}
          <input
            type="text"
            name="quick-message"
            autoComplete="off"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('chat.placeholder', state.lang)}
            aria-label={t('chat.placeholder', state.lang)}
            className="min-w-0 flex-1 bg-transparent px-2 text-base text-[#0e0f0c] placeholder-[#5d605c] focus:outline-none sm:text-sm dark:text-[#f7f8f8] dark:placeholder-[#8a8f98]"
          />

          {/* Simulated Mic button */}
          <button
            type="button"
            onClick={handleSimMic}
            aria-label={isBn ? 'ভয়েস নমুনা দিন' : 'Insert voice sample'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#454745] transition-colors duration-150 hover:bg-[#e8ebe6] hover:text-[#0e0f0c] dark:text-[#8a8f98] dark:hover:bg-[#18191a] dark:hover:text-[#f7f8f8]"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Send button */}
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label={t('chat.send', state.lang)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#9fe870] text-[#0e0f0c] transition-colors duration-150 hover:bg-[#8de05b] disabled:bg-[#dce1d9] disabled:text-[#454745] dark:bg-[#5e6ad2] dark:text-white dark:hover:bg-[#828fff] dark:disabled:bg-[#18191a] dark:disabled:text-[#62666d]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Compact thread toggle pill */}
          <button
            type="button"
            onClick={() => setThreadOpen((prev) => !prev)}
            aria-expanded={threadOpen}
            aria-label={isBn ? 'বার্তা দেখুন' : 'Toggle message history'}
            className="flex h-9 shrink-0 items-center gap-1 rounded-full border border-[#d5d9d2] bg-[#f4f6f2] px-2.5 text-xs font-semibold text-[#0e0f0c] transition-colors duration-150 hover:bg-[#e8ebe6] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#d0d6e0] dark:hover:bg-[#18191a]"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono-tabular">
              {isBn ? toBnDigits(msgCount) : msgCount}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
