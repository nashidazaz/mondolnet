import type { Lang } from '../types/mondolnet';

const DICT = {
  'app.title': {
    en: 'MondolNet',
    bn: 'মন্ডলনেট',
  },
  'app.subtitle': {
    en: 'ISP & Fiber Operations Command Center',
    bn: 'আইএসপি ও ফাইবার অপারেশনস কমান্ড সেন্টার',
  },
  'app.syntheticBadge': {
    en: '100% Synthetic Demo',
    bn: '১০০% সিন্থেটিক ডেমো',
  },
  'role.owner': {
    en: 'Owner (Karim)',
    bn: 'মালিক (করিম)',
  },
  'role.field': {
    en: 'Field Tech (Rafiq)',
    bn: 'ফিল্ড টেক (রফিক)',
  },
  'role.admin': {
    en: 'Admin NOC (Nabil)',
    bn: 'অ্যাডমিন এনওসি (নাবিল)',
  },
  'mode.online': {
    en: 'AI Online (10% Assist)',
    bn: 'এআই সক্রিয় (১০% সহায়তা)',
  },
  'mode.zeroToken': {
    en: 'AI Quota = 0 (Offline Core)',
    bn: 'এআই কোটা = ০ (অফলাইন কোর)',
  },
  'theme.auto': {
    en: 'Auto',
    bn: 'অটো',
  },
  'theme.light': {
    en: 'Daylight',
    bn: 'হালকা',
  },
  'theme.dark': {
    en: 'NOC Dark',
    bn: 'ডার্ক',
  },
  'module.ledger': {
    en: 'Ledger & Cash',
    bn: 'হিসাব ও নগদ',
  },
  'module.billing': {
    en: 'Billing & Expiry',
    bn: 'বিলিং ও মেয়াদ',
  },
  'module.olt': {
    en: 'OLT Telemetry',
    bn: 'ওএলটি টেলিমেট্রি',
  },
  'module.hotspot': {
    en: 'Hotspot (300 BDT)',
    bn: 'হটস্পট (৩০০ টাকা)',
  },
  'module.dish': {
    en: 'Analog Dish',
    bn: 'অ্যানালগ ডিশ',
  },
  'bucket.today': {
    en: 'Due Today',
    bn: 'আজ মেয়াদ শেষ',
  },
  'bucket.tomorrow': {
    en: 'Tomorrow',
    bn: 'আগামীকাল',
  },
  'bucket.day2': {
    en: 'In 2 Days',
    bn: '২ দিন পর',
  },
  'bucket.day3': {
    en: 'In 3 Days',
    bn: '৩ দিন পর',
  },
  'bucket.day4plus': {
    en: '4+ Days Safe',
    bn: '৪+ দিন নিরাপদ',
  },
  'approval.inbox': {
    en: 'Admin Approval Inbox',
    bn: 'অ্যাডমিন অ্যাপ্রুভাল ইনবক্স',
  },
  'approval.approve': {
    en: 'Approve',
    bn: 'অনুমোদন করুন',
  },
  'approval.reject': {
    en: 'Reject',
    bn: 'বাতিল করুন',
  },
  'approval.pending': {
    en: 'Pending Admin Approval',
    bn: 'অ্যাডমিনের অনুমোদনের অপেক্ষায়',
  },
  'field.collectRenewal': {
    en: 'Collected / Request Renewal',
    bn: 'টাকা নিয়েছি / নবায়নের অনুরোধ',
  },
  'field.readOnlyBanner': {
    en: 'OLT Hardware Read-Only — Main OLT (FD1304E-B1) writes blocked by Warranty Wall',
    bn: 'ওএলটি রিড-অনলি — মেইন ওএলটি (FD1304E-B1)-এ অটো-রাইট ওয়ারেন্টি ওয়ালে বন্ধ',
  },
  'owner.logVoiceEntry': {
    en: 'Record Voice / Cash Entry',
    bn: 'ভয়েস / নগদ হিসাব লিখুন',
  },
  'ledger.business': {
    en: 'Business',
    bn: 'ব্যবসা',
  },
  'ledger.personal': {
    en: 'Personal',
    bn: 'ব্যক্তিগত',
  },
  'chat.placeholder': {
    en: 'Message AI, Admin, Owner, or Field Tech…',
    bn: 'এআই, অ্যাডমিন, মালিক বা ফিল্ড টেককে বার্তা লিখুন…',
  },
  'chat.send': {
    en: 'Send',
    bn: 'পাঠান',
  },
  'chat.zeroTokenFallback': {
    en: 'AI Quota = 0 (Offline Core active). Deterministic status: all dashboards, filters, approvals, and direct team messaging remain 100% operational.',
    bn: 'এআই কোটা = ০ (অফলাইন কোর চালু)। ড্যাশবোর্ড, ফিল্টার, অনুমোদন ও সরাসরি টিম মেসেজিং শতভাগ সচল রয়েছে।',
  },
  'action.resetDemo': {
    en: 'Reset Demo',
    bn: 'ডেমো রিসেট',
  },
  'currency.bdt': {
    en: 'BDT',
    bn: 'টাকা',
  },
} as const;

export type TranslationKey = keyof typeof DICT;

export function t(key: TranslationKey, lang: Lang): string {
  return DICT[key][lang];
}

export function formatBdt(amount: number, lang: Lang): string {
  const formatted = amount.toLocaleString('en-US');
  return lang === 'bn' ? `৳${formatted}` : `${formatted} BDT`;
}
