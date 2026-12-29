import type { Lang } from '../types/mondolnet';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

export function toBnDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatBdt(amount: number, lang: Lang): string {
  const formatted = Math.abs(amount).toLocaleString('en-US');
  if (lang === 'bn') {
    return `৳${toBnDigits(formatted)}`;
  }
  return `${formatted} BDT`;
}

export function formatSignedBdt(amount: number, type: 'income' | 'expense', lang: Lang): string {
  const prefix = type === 'income' ? '+' : '−';
  return `${prefix}${formatBdt(amount, lang)}`;
}

const VILLAGE_BN: Record<string, string> = {
  'Shapla Para': 'শাপলা পাড়া',
  'Banyan Bazar': 'বটতলা বাজার',
  'East Bridge': 'পূর্ব ব্রিজ',
  'Canal Road': 'খালপাড় রোড',
  'Padma Lane': 'পদ্মা লেন',
};

export function formatVillage(village: string, lang: Lang): string {
  if (lang === 'bn') {
    return VILLAGE_BN[village] ?? village;
  }
  return village;
}

export function formatPonOnu(ponPort: string, onuId: string): string {
  const pMatch = ponPort.match(/(\d+)$/);
  const oMatch = onuId.match(/(\d+)$/);
  const p = pMatch ? pMatch[1] : ponPort;
  const o = oMatch ? oMatch[1] : onuId;
  return `P${p}/${o}`;
}

const DICT = {
  'app.title': {
    en: 'MondolNet',
    bn: 'মন্ডলনেট',
  },
  'app.syntheticNote': {
    en: 'Interactive Demo · 100% Synthetic Data',
    bn: 'ইন্টারঅ্যাক্টিভ ডেমো · ১০০% সিন্থেটিক ডেটা',
  },
  'role.owner': {
    en: 'Owner',
    bn: 'মালিক',
  },
  'role.field': {
    en: 'Field',
    bn: 'ফিল্ড',
  },
  'role.admin': {
    en: 'Admin',
    bn: 'অ্যাডমিন',
  },
  'mode.aiOffPill': {
    en: 'AI Off · $0 Core',
    bn: 'AI বন্ধ · $0 কোর',
  },
  'theme.auto': {
    en: 'Auto',
    bn: 'অটো',
  },
  'theme.light': {
    en: 'Light',
    bn: 'হালকা',
  },
  'theme.dark': {
    en: 'Dark',
    bn: 'ডার্ক',
  },
  'ledger.business': {
    en: 'Business',
    bn: 'ব্যবসা',
  },
  'ledger.personal': {
    en: 'Personal',
    bn: 'বাসা',
  },
  'bucket.today': {
    en: 'Today',
    bn: 'আজ',
  },
  'bucket.tomorrow': {
    en: 'Tomorrow',
    bn: 'কাল',
  },
  'bucket.day2': {
    en: '2d',
    bn: '২ দিন',
  },
  'bucket.day3': {
    en: '3d',
    bn: '৩ দিন',
  },
  'bucket.day4plus': {
    en: '4+d',
    bn: '৪+ দিন',
  },
  'chat.placeholder': {
    en: 'Send a quick message…',
    bn: 'বার্তা লিখুন…',
  },
  'chat.send': {
    en: 'Send',
    bn: 'পাঠান',
  },
  'chat.zeroTokenFallback': {
    en: 'AI Quota = 0 (Offline Core active). Deterministic status: all dashboards, filters, approvals, and direct team messaging remain 100% operational.',
    bn: 'AI কোটা = ০ (অফলাইন কোর চালু)। সব হিসাব, তালিকা, অনুমোদন ও সরাসরি বার্তা সম্পূর্ণ সচল আছে।',
  },
  'action.resetDemo': {
    en: 'Reset Demo',
    bn: 'ডেমো রিসেট',
  },
} as const;

export type TranslationKey = keyof typeof DICT;

export function t(key: TranslationKey, lang: Lang): string {
  return DICT[key][lang];
}
