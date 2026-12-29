import { useEffect, useState } from 'react';
import { Check, Mic, Plus, X } from 'lucide-react';
import { formatBdt } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { LedgerBucket } from '../../types/mondolnet';

interface VoicePreset {
  id: string;
  spokenBn: string;
  spokenEn: string;
  bucket: LedgerBucket;
  entryType: 'income' | 'expense';
  amountBdt: number;
  noteBn: string;
  noteEn: string;
  category: string;
}

const VOICE_PRESETS: VoicePreset[] = [
  {
    id: 'cable',
    spokenBn: '“দোকানের তার আর ক্লিপ কিনলাম ১,২০০ টাকা”',
    spokenEn: '“Bought drop cable and clips for 1,200 BDT”',
    bucket: 'business',
    entryType: 'expense',
    amountBdt: 1200,
    noteBn: 'তার ও ক্লিপ কেনা',
    noteEn: 'Drop cable and clips',
    category: 'Line Supplies',
  },
  {
    id: 'home',
    spokenBn: '“বাজার থেকে বাসার সদাই করলাম ৮৫০ টাকা”',
    spokenEn: '“Household groceries from bazaar 850 BDT”',
    bucket: 'personal',
    entryType: 'expense',
    amountBdt: 850,
    noteBn: 'বাসার বাজার খরচ',
    noteEn: 'Household groceries',
    category: 'Household',
  },
  {
    id: 'cash',
    spokenBn: '“আজ নগদ ইন্টারনেট বিল পেলাম ৩,২০০ টাকা”',
    spokenEn: '“Received 3,200 BDT cash broadband bills”',
    bucket: 'business',
    entryType: 'income',
    amountBdt: 3200,
    noteBn: 'নগদ ইন্টারনেট বিল আদায়',
    noteEn: 'Cash broadband bills',
    category: 'Cash Collection',
  },
];

export function OwnerVoiceLogCard() {
  const { state, submitOwnerEntry } = useAppStore();
  const [sheetMode, setSheetMode] = useState<'closed' | 'voice' | 'manual'>('closed');
  const [bucket, setBucket] = useState<LedgerBucket>('business');
  const [entryType, setEntryType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [noteEn, setNoteEn] = useState('');
  const [category, setCategory] = useState('Owner Entry');
  const [justSent, setJustSent] = useState(false);

  const isBn = state.lang === 'bn';
  const aiOff = state.aiMode === 'zero_token';

  useEffect(() => {
    if (sheetMode === 'closed') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetMode('closed');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sheetMode]);

  function openSheet(mode: 'voice' | 'manual') {
    setJustSent(false);
    setSheetMode(mode);
  }

  function applyPreset(preset: VoicePreset) {
    setBucket(preset.bucket);
    setEntryType(preset.entryType);
    setAmount(String(preset.amountBdt));
    setNote(isBn ? preset.noteBn : preset.noteEn);
    setNoteEn(preset.noteEn);
    setCategory(preset.category);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount.replace(/[^\d.]/g, ''));
    const cleanNote = note.trim();
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || !cleanNote) return;

    submitOwnerEntry({
      bucket,
      entryType,
      amountBdt: Math.round(numericAmount),
      category,
      note: noteEn.trim() || cleanNote,
      noteBn: cleanNote,
    });

    setAmount('');
    setNote('');
    setNoteEn('');
    setCategory('Owner Entry');
    setSheetMode('closed');
    setJustSent(true);
    window.setTimeout(() => setJustSent(false), 3000);
  }

  return (
    <section aria-label={isBn ? 'নতুন হিসাব যোগ করুন' : 'Add entry'} className="space-y-2">
      {/* Primary Hero Button */}
      {aiOff ? (
        <button
          type="button"
          onClick={() => openSheet('manual')}
          className="flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-full bg-[#9fe870] px-6 text-base font-semibold text-[#0e0f0c] transition-colors duration-150 hover:bg-[#8de05b] active:bg-[#cdffad] dark:bg-[#5e6ad2] dark:text-white dark:hover:bg-[#828fff]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>{isBn ? 'হাতে হিসাব লিখুন (AI বন্ধ)' : 'Type Entry (AI Off)'}</span>
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={() => openSheet('voice')}
            className="flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-full bg-[#9fe870] px-6 text-base font-semibold text-[#0e0f0c] transition-colors duration-150 hover:bg-[#8de05b] active:bg-[#cdffad] dark:bg-[#5e6ad2] dark:text-white dark:hover:bg-[#828fff]"
          >
            <Mic className="h-5 w-5" aria-hidden="true" />
            <span>{isBn ? 'মাইক চেপে হিসাব বলুন' : 'Tap & Speak Entry'}</span>
          </button>

          <p className="text-center text-xs text-[#5d605c] dark:text-[#8a8f98]">
            {isBn
              ? 'যেমন: “দোকানের তার কিনলাম ১,২০০ টাকা”'
              : 'e.g. “Bought drop cable for 1,200 BDT”'}
          </p>

          <button
            type="button"
            onClick={() => openSheet('manual')}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#d5d9d2] bg-[#ffffff] px-5 text-sm font-semibold text-[#0e0f0c] transition-colors duration-150 hover:bg-[#f4f6f2] dark:border-[#23252a] dark:bg-[#0f1011] dark:text-[#f7f8f8] dark:hover:bg-[#18191a]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{isBn ? 'হাতে লিখুন' : 'Type manually'}</span>
          </button>
        </>
      )}

      {/* Polite confirmation feedback */}
      {justSent && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-center gap-1.5 rounded-full bg-[#e2f6d5] px-4 py-2 text-xs font-semibold text-[#054d28] dark:bg-[#1b1e36] dark:text-[#d0d6e0]"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>
            {isBn
              ? 'পাঠানো হয়েছে — নাবিল দেখার পর হিসাবে যোগ হবে'
              : 'Sent — totals update once Nabil approves'}
          </span>
        </div>
      )}

      {/* Clean Modal / Bottom Sheet */}
      {sheetMode !== 'closed' && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onClick={() => setSheetMode('closed')}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              sheetMode === 'voice'
                ? isBn
                  ? 'মাইক চেপে হিসাব বলুন'
                  : 'Tap & Speak Entry'
                : isBn
                ? 'হাতে হিসাব লিখুন'
                : 'Type Entry'
            }
            onClick={(e) => e.stopPropagation()}
            className="overscroll-contain max-h-[90vh] w-full max-w-[430px] overflow-y-auto rounded-t-[24px] bg-[#ffffff] p-6 shadow-2xl sm:rounded-[24px] dark:border dark:border-[#23252a] dark:bg-[#0f1011]"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                {sheetMode === 'voice'
                  ? isBn
                    ? 'হিসাব বলুন বা বাছাই করুন'
                    : 'Tap a spoken example'
                  : isBn
                  ? 'হাতে হিসাব লিখুন'
                  : 'Type entry'}
              </h2>
              <button
                type="button"
                onClick={() => setSheetMode('closed')}
                aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#454745] hover:bg-[#e8ebe6] dark:text-[#8a8f98] dark:hover:bg-[#18191a]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {sheetMode === 'voice' && (
              <div className="mb-6 space-y-2">
                {VOICE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-[#d5d9d2] bg-[#f4f6f2] px-4 py-3 text-left text-sm font-medium text-[#0e0f0c] transition-colors duration-150 hover:bg-[#e2f6d5] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#f7f8f8] dark:hover:bg-[#18191a]"
                  >
                    <span className="min-w-0 flex-1 leading-snug">
                      {isBn ? preset.spokenBn : preset.spokenEn}
                    </span>
                    <span className="font-mono-tabular shrink-0 text-xs font-semibold text-[#054d28] dark:text-[#828fff]">
                      {formatBdt(preset.amountBdt, state.lang)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Bucket toggle: Business / Personal */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={bucket === 'business'}
                  onClick={() => setBucket('business')}
                  className={`min-h-12 rounded-xl border text-sm font-semibold transition-colors duration-150 ${
                    bucket === 'business'
                      ? 'border-[#163300] bg-[#e2f6d5] text-[#163300] dark:border-[#5e6ad2] dark:bg-[#1b1e36] dark:text-[#f7f8f8]'
                      : 'border-[#d5d9d2] bg-[#ffffff] text-[#454745] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#8a8f98]'
                  }`}
                >
                  {isBn ? 'ব্যবসা' : 'Business'}
                </button>
                <button
                  type="button"
                  aria-pressed={bucket === 'personal'}
                  onClick={() => setBucket('personal')}
                  className={`min-h-12 rounded-xl border text-sm font-semibold transition-colors duration-150 ${
                    bucket === 'personal'
                      ? 'border-[#163300] bg-[#e2f6d5] text-[#163300] dark:border-[#5e6ad2] dark:bg-[#1b1e36] dark:text-[#f7f8f8]'
                      : 'border-[#d5d9d2] bg-[#ffffff] text-[#454745] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#8a8f98]'
                  }`}
                >
                  {isBn ? 'বাসা' : 'Personal'}
                </button>
              </div>

              {/* Type toggle: Expense / Income */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={entryType === 'expense'}
                  onClick={() => setEntryType('expense')}
                  className={`min-h-10 rounded-xl border text-xs font-semibold transition-colors duration-150 ${
                    entryType === 'expense'
                      ? 'border-[#0e0f0c] bg-[#0e0f0c] text-white dark:border-[#34343a] dark:bg-[#23252a] dark:text-[#f7f8f8]'
                      : 'border-[#d5d9d2] bg-[#ffffff] text-[#454745] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#8a8f98]'
                  }`}
                >
                  {isBn ? 'খরচ' : 'Expense'}
                </button>
                <button
                  type="button"
                  aria-pressed={entryType === 'income'}
                  onClick={() => setEntryType('income')}
                  className={`min-h-10 rounded-xl border text-xs font-semibold transition-colors duration-150 ${
                    entryType === 'income'
                      ? 'border-[#0e0f0c] bg-[#0e0f0c] text-white dark:border-[#34343a] dark:bg-[#23252a] dark:text-[#f7f8f8]'
                      : 'border-[#d5d9d2] bg-[#ffffff] text-[#454745] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#8a8f98]'
                  }`}
                >
                  {isBn ? 'আয়' : 'Income'}
                </button>
              </div>

              {/* Amount */}
              <div>
                <label
                  htmlFor="owner-amount"
                  className="mb-1.5 block text-sm font-medium text-[#454745] dark:text-[#d0d6e0]"
                >
                  {isBn ? 'টাকার পরিমাণ' : 'Amount (BDT)'}
                </label>
                <input
                  id="owner-amount"
                  name="amount"
                  type="text"
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={isBn ? 'যেমন: ১২০০…' : 'e.g. 1200…'}
                  required
                  className="font-mono-tabular min-h-12 w-full rounded-xl border border-[#d5d9d2] bg-[#ffffff] px-4 text-base font-semibold text-[#0e0f0c] placeholder-[#5d605c] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#f7f8f8] dark:placeholder-[#8a8f98]"
                />
              </div>

              {/* Short note */}
              <div>
                <label
                  htmlFor="owner-note"
                  className="mb-1.5 block text-sm font-medium text-[#454745] dark:text-[#d0d6e0]"
                >
                  {isBn ? 'কীসের হিসাব' : 'Short note'}
                </label>
                <input
                  id="owner-note"
                  name="note"
                  type="text"
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setNoteEn(e.target.value);
                  }}
                  placeholder={isBn ? 'যেমন: তার কেনা, বাসার বাজার…' : 'e.g. Drop cable, groceries…'}
                  required
                  className="min-h-12 w-full rounded-xl border border-[#d5d9d2] bg-[#ffffff] px-4 text-base text-[#0e0f0c] placeholder-[#5d605c] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#f7f8f8] dark:placeholder-[#8a8f98]"
                />
              </div>

              <button
                type="submit"
                disabled={!amount.trim() || !note.trim()}
                className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#9fe870] px-6 text-base font-semibold text-[#0e0f0c] transition-colors duration-150 hover:bg-[#8de05b] disabled:bg-[#dce1d9] disabled:text-[#454745] dark:bg-[#5e6ad2] dark:text-white dark:hover:bg-[#828fff] dark:disabled:bg-[#18191a] dark:disabled:text-[#62666d]"
              >
                {isBn ? 'পাঠান' : 'Submit'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
