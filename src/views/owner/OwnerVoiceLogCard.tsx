import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Home,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
} from 'lucide-react';
import { formatBdt, t } from '../../i18n/translations';
import type { AiMode, Lang, LedgerBucket } from '../../types/mondolnet';
import type { OwnerEntryPayload } from '../../store/AppStore';

interface VoicePreset {
  id: string;
  labelEn: string;
  labelBn: string;
  transcriptEn: string;
  transcriptBn: string;
  bucket: LedgerBucket;
  entryType: 'income' | 'expense';
  amountBdt: number;
  category: string;
  noteEn: string;
  noteBn: string;
}

const VOICE_PRESETS: VoicePreset[] = [
  {
    id: 'preset-biz-cash',
    labelEn: 'Business Cash · 3,200 BDT',
    labelBn: 'ব্যবসার নগদ আয় · ৳৩,২০০',
    transcriptEn: 'Collected 3,200 BDT broadband cash from 5 Shapla Para subscribers.',
    transcriptBn: 'শাপলা পাড়ার ৫ জন গ্রাহকের কাছ থেকে ৩,২০০ টাকা ব্রডব্যান্ড বিল পেলাম।',
    bucket: 'business',
    entryType: 'income',
    amountBdt: 3200,
    category: 'Broadband Collection',
    noteEn: 'Cash broadband collection — Shapla Para (5 subscribers)',
    noteBn: 'শাপলা পাড়ার ৫ জন গ্রাহকের নগদ ব্রডব্যান্ড বিল সংগ্রহ',
  },
  {
    id: 'preset-personal-home',
    labelEn: 'Home Expense · 1,500 BDT',
    labelBn: 'বাসার খরচ · ৳১,৫০০',
    transcriptEn: 'Took 1,500 BDT for home groceries and family utility bills.',
    transcriptBn: 'বাসার বাজার ও পরিবারের খরচের জন্য ১,৫০০ টাকা নিলাম।',
    bucket: 'personal',
    entryType: 'expense',
    amountBdt: 1500,
    category: 'Household Expense',
    noteEn: 'Personal home groceries and family utility draw',
    noteBn: 'বাসার বাজার ও পরিবারের ব্যক্তিগত খরচ',
  },
  {
    id: 'preset-wholesale',
    labelEn: 'Wholesale Deposit · 12,000 BDT',
    labelBn: 'আপস্ট্রিম বিল জমা · ৳১২,০০০',
    transcriptEn: 'Deposited 12,000 BDT for Upstream-A wholesale bandwidth invoice.',
    transcriptBn: 'আপস্ট্রিম-এ ব্যান্ডউইথ বিলের জন্য ১২,০০০ টাকা জমা দিলাম।',
    bucket: 'business',
    entryType: 'expense',
    amountBdt: 12000,
    category: 'Wholesale Bandwidth',
    noteEn: 'Upstream-A monthly wholesale bandwidth deposit',
    noteBn: 'আপস্ট্রিম-এ মাসিক ব্যান্ডউইথ হোলসেল বিল জমা',
  },
];

interface OwnerVoiceLogCardProps {
  lang: Lang;
  aiMode: AiMode;
  onSubmit: (payload: OwnerEntryPayload) => void;
}

export function OwnerVoiceLogCard({ lang, aiMode, onSubmit }: OwnerVoiceLogCardProps) {
  const isBn = lang === 'bn';
  const isZeroToken = aiMode === 'zero_token';

  const [isListening, setIsListening] = useState(false);
  const [activeTranscript, setActiveTranscript] = useState<string | null>(null);
  const [bucket, setBucket] = useState<LedgerBucket>('business');
  const [entryType, setEntryType] = useState<'income' | 'expense'>('income');
  const [amountInput, setAmountInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [noteBnPair, setNoteBnPair] = useState<string | undefined>(undefined);
  const [category, setCategory] = useState('Owner Cash Entry');
  const [errors, setErrors] = useState<{ amount?: string; note?: string }>({});
  const [justSubmitted, setJustSubmitted] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isZeroToken && isListening) {
      setIsListening(false);
    }
  }, [isZeroToken, isListening]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleToggleListening = () => {
    if (isZeroToken) return;
    setJustSubmitted(null);
    setIsListening((prev) => !prev);
  };

  const applyPreset = (preset: VoicePreset) => {
    if (isZeroToken) return;
    setIsListening(false);
    setBucket(preset.bucket);
    setEntryType(preset.entryType);
    setAmountInput(String(preset.amountBdt));
    setNoteInput(isBn ? preset.noteBn : preset.noteEn);
    setNoteBnPair(preset.noteBn);
    setCategory(preset.category);
    setActiveTranscript(isBn ? preset.transcriptBn : preset.transcriptEn);
    setErrors({});
    setJustSubmitted(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedAmount = amountInput
      .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
      .replace(/,/g, '')
      .trim();
    const numericAmount = Number(normalizedAmount);
    const trimmedNote = noteInput.trim();
    const nextErrors: { amount?: string; note?: string } = {};

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = isBn
        ? 'সঠিক টাকার পরিমাণ লিখুন (০-এর বেশি)।'
        : 'Enter a valid amount greater than 0 BDT.';
    }

    if (!trimmedNote) {
      nextErrors.note = isBn
        ? 'হিসাবের সংক্ষিপ্ত বিবরণ লিখুন।'
        : 'Enter a short note describing this entry.';
    }

    if (nextErrors.amount || nextErrors.note) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      bucket,
      entryType,
      amountBdt: Math.round(numericAmount),
      category:
        category ||
        (bucket === 'business'
          ? entryType === 'income'
            ? 'Business Income'
            : 'Business Expense'
          : entryType === 'income'
            ? 'Personal Income'
            : 'Personal Expense'),
      note: trimmedNote,
      noteBn: noteBnPair ?? trimmedNote,
    });

    const formatted = formatBdt(Math.round(numericAmount), lang);
    setJustSubmitted(
      isBn
        ? `${formatted} অ্যাডমিনের অনুমোদনের তালিকায় পাঠানো হয়েছে।`
        : `${formatted} sent to the Admin Approval queue.`
    );
    setAmountInput('');
    setNoteInput('');
    setNoteBnPair(undefined);
    setCategory('Owner Cash Entry');
    setActiveTranscript(null);
    setErrors({});

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setJustSubmitted(null), 5000);
  };

  return (
    <section
      aria-labelledby="owner-voice-heading"
      className="rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="owner-voice-heading" className="text-lg font-bold tracking-tight sm:text-xl">
            {t('owner.logVoiceEntry', lang)}
          </h2>
          <p className="mt-1 text-sm text-[var(--mn-fg-muted)]">
            {isBn
              ? 'মুখে বলে বা নিচে লিখে প্রতিদিনের আয়-ব্যয় দিন। অ্যাডমিন অনুমোদন করলে মূল হিসাবে যোগ হবে।'
              : 'Speak or type your daily cash entry. It updates live totals only after Admin approval.'}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
            isZeroToken
              ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-200'
          }`}
        >
          {isZeroToken ? <MicOff className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
          {isZeroToken
            ? isBn
              ? 'ভয়েস এআই বিরত · ম্যানুয়াল চালু'
              : 'Voice AI Paused · Manual Ready'
            : isBn
              ? 'ভয়েস এআই প্রস্তুত'
              : 'Voice AI Ready'}
        </span>
      </div>

      {/* Hero Voice Capture Trigger or Offline Core Notice */}
      {isZeroToken ? (
        <div
          role="status"
          className="mt-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-sm text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <MicOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
          <div>
            <p className="font-semibold">
              {isBn
                ? 'এআই কোটা = ০ — ভয়েস পার্সিং সাময়িকভাবে বন্ধ'
                : 'AI Quota = 0 — Voice AI parsing is paused'}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
              {isBn
                ? 'নিচের সহজ ম্যানুয়াল ফর্ম এবং আপনার সব হিসাব ও অনুমোদন ১০০% সচল রয়েছে।'
                : 'The manual quick-entry form below and all financial summaries remain 100% usable offline.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-bg)] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleToggleListening}
              className={`inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-xl px-5 py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-primary)] sm:w-auto ${
                isListening
                  ? 'bg-[var(--mn-danger)] text-white hover:opacity-95'
                  : 'bg-[var(--mn-primary)] text-white hover:opacity-95'
              }`}
            >
              {isListening ? (
                <>
                  <Square className="h-5 w-5 fill-current motion-safe:animate-pulse" />
                  <span>{isBn ? 'শুনছি… থামাতে চাপুন' : 'Listening… Tap to Stop'}</span>
                </>
              ) : (
                <>
                  <Mic className="h-5 w-5" />
                  <span>{isBn ? 'ভয়েস দিয়ে হিসাব বলুন' : 'Tap to Speak Entry'}</span>
                </>
              )}
            </button>

            <p className="text-xs text-[var(--mn-fg-muted)] sm:max-w-xs sm:text-right">
              {isListening
                ? isBn
                  ? 'ডেমো সিমুলেশন: নিচের যেকোনো একটি নমুনা কথায় ট্যাপ করুন।'
                  : 'Demo simulation: tap any realistic voice preset below to auto-fill.'
                : isBn
                  ? 'অথবা এক ট্যাপে নমুনা ভয়েস দিয়ে পরীক্ষা করুন:'
                  : 'Or test with a one-tap voice sample:'}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {VOICE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[var(--mn-border)] bg-[var(--mn-surface)] px-3.5 py-2 text-left text-xs font-medium text-[var(--mn-fg)] transition-colors hover:border-[var(--mn-primary)] hover:bg-[var(--mn-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-primary)] sm:text-sm"
              >
                {preset.bucket === 'business' ? (
                  <Briefcase className="h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
                ) : (
                  <Home className="h-4 w-4 shrink-0 text-[var(--mn-secondary)]" />
                )}
                <span>{isBn ? preset.labelBn : preset.labelEn}</span>
              </button>
            ))}
          </div>

          {activeTranscript && (
            <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50/80 px-3.5 py-2.5 text-sm text-blue-950 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-100">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-blue-900 dark:text-blue-200">
                  {isBn
                    ? 'ভয়েস থেকে পাওয়া কথা (নিচে যাচাই করে পাঠান):'
                    : 'Parsed from voice (review below & confirm):'}
                </p>
                <p className="mt-0.5 text-sm italic">“{activeTranscript}”</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Manual Quick-Entry & Confirmation Form */}
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Bucket Toggle: Business vs Personal */}
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-[var(--mn-fg)]">
              {isBn ? 'হিসাবের খাত (আলাদা রাখুন)' : 'Ledger Bucket (Keep Separate)'}
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={bucket === 'business'}
                onClick={() => setBucket('business')}
                className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-primary)] ${
                  bucket === 'business'
                    ? 'border-[var(--mn-primary)] bg-[var(--mn-primary)] text-white'
                    : 'border-[var(--mn-border)] bg-[var(--mn-bg)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
                }`}
              >
                <Briefcase className="h-4 w-4 shrink-0" />
                <span>{isBn ? 'ব্যবসা (ISP)' : 'Business (ISP)'}</span>
              </button>

              <button
                type="button"
                aria-pressed={bucket === 'personal'}
                onClick={() => setBucket('personal')}
                className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-secondary)] ${
                  bucket === 'personal'
                    ? 'border-[var(--mn-secondary)] bg-[var(--mn-secondary)] text-white'
                    : 'border-[var(--mn-border)] bg-[var(--mn-bg)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
                }`}
              >
                <Home className="h-4 w-4 shrink-0" />
                <span>{isBn ? 'ব্যক্তিগত / বাসা' : 'Personal / Home'}</span>
              </button>
            </div>
          </fieldset>

          {/* Type Toggle: Income vs Expense */}
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-[var(--mn-fg)]">
              {isBn ? 'লেনদেনের ধরন' : 'Entry Type'}
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={entryType === 'income'}
                onClick={() => setEntryType('income')}
                className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-accent)] ${
                  entryType === 'income'
                    ? 'border-[var(--mn-accent)] bg-[var(--mn-accent)] text-white'
                    : 'border-[var(--mn-border)] bg-[var(--mn-bg)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
                }`}
              >
                <ArrowDownLeft className="h-4 w-4 shrink-0" />
                <span>{isBn ? 'আয় (জমা)' : 'Income'}</span>
              </button>

              <button
                type="button"
                aria-pressed={entryType === 'expense'}
                onClick={() => setEntryType('expense')}
                className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-warning)] ${
                  entryType === 'expense'
                    ? 'border-[var(--mn-warning)] bg-[var(--mn-warning)] text-white'
                    : 'border-[var(--mn-border)] bg-[var(--mn-bg)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
                }`}
              >
                <ArrowUpRight className="h-4 w-4 shrink-0" />
                <span>{isBn ? 'ব্যয় (খরচ)' : 'Expense'}</span>
              </button>
            </div>
          </fieldset>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Amount Input */}
          <div>
            <label
              htmlFor="owner-entry-amount"
              className="mb-1.5 block text-sm font-semibold text-[var(--mn-fg)]"
            >
              {isBn ? 'টাকার পরিমাণ (৳)' : 'Amount (BDT)'}
            </label>
            <input
              id="owner-entry-amount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={isBn ? 'যেমন: ১৫০০' : 'e.g. 1500'}
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
              }}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'owner-amount-error' : undefined}
              className={`font-mono-tabular min-h-12 w-full rounded-xl border bg-[var(--mn-bg)] px-4 py-2.5 text-base text-[var(--mn-fg)] placeholder:text-[var(--mn-fg-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--mn-primary)] ${
                errors.amount ? 'border-[var(--mn-danger)]' : 'border-[var(--mn-border)]'
              }`}
            />
            {errors.amount && (
              <p
                id="owner-amount-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[var(--mn-danger)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.amount}</span>
              </p>
            )}
          </div>

          {/* Note Input */}
          <div className="sm:col-span-2">
            <label
              htmlFor="owner-entry-note"
              className="mb-1.5 block text-sm font-semibold text-[var(--mn-fg)]"
            >
              {isBn ? 'কীসের হিসাব (সংক্ষিপ্ত বিবরণ)' : 'Note / Description'}
            </label>
            <input
              id="owner-entry-note"
              type="text"
              inputMode="text"
              placeholder={
                isBn
                  ? 'যেমন: শাপলা পাড়া বিল সংগ্রহ বা বাসার বাজার'
                  : 'e.g. Shapla Para cash collection or home groceries'
              }
              value={noteInput}
              onChange={(e) => {
                setNoteInput(e.target.value);
                setNoteBnPair(undefined);
                if (errors.note) setErrors((prev) => ({ ...prev, note: undefined }));
              }}
              aria-invalid={Boolean(errors.note)}
              aria-describedby={errors.note ? 'owner-note-error' : undefined}
              className={`min-h-12 w-full rounded-xl border bg-[var(--mn-bg)] px-4 py-2.5 text-base text-[var(--mn-fg)] placeholder:text-[var(--mn-fg-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--mn-primary)] ${
                errors.note ? 'border-[var(--mn-danger)]' : 'border-[var(--mn-border)]'
              }`}
            />
            {errors.note && (
              <p
                id="owner-note-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[var(--mn-danger)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.note}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--mn-accent)] px-6 py-3 text-base font-semibold text-white transition-colors hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-accent)] sm:w-auto"
          >
            <Send className="h-4 w-4" />
            <span>
              {isBn ? 'অ্যাডমিনের অনুমোদনের জন্য পাঠান' : 'Send for Admin Approval'}
            </span>
          </button>

          {justSubmitted && (
            <p
              role="status"
              className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{justSubmitted}</span>
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
