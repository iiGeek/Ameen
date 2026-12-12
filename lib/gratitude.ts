export const gratitude = {
  reward: { ar: "جزاكم الله خيرًا", en: "May Allah reward you with goodness." },
  bless: { ar: "بارك الله فيكم", en: "May Allah bless you." },
  remember: { ar: "أحسن الله إليكم كما أحسنتم إليّ", en: "May Allah be good to you as you have been to me." },
} as const;

export type Gratitude = keyof typeof gratitude;
