import type { Locale } from '@/i18n/routing';
import type { ClockTime, Weekday } from '@/core/time/israel-time';

export const cityIds = ['telAviv', 'jerusalem', 'haifa', 'netanya', 'beerSheva'] as const;
export type CityId = (typeof cityIds)[number];

export const treatmentIds = [
  'implants',
  'whitening',
  'cleaning',
  'crowns',
  'orthodontics',
  'kidsDentistry',
  'fillings',
  'rootCanal',
  'checkUp',
  'veneers',
] as const;
export type TreatmentId = (typeof treatmentIds)[number];

export const healthFundIds = ['clalit', 'maccabi', 'meuhedet', 'leumit', 'private'] as const;
export type HealthFundId = (typeof healthFundIds)[number];

export const spokenLanguageIds = ['hebrew', 'english', 'russian', 'arabic', 'french', 'amharic'] as const;
export type SpokenLanguageId = (typeof spokenLanguageIds)[number];

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface DayHours {
  opensAt: ClockTime;
  closesAt: ClockTime;
}

/** `null` means the clinic is closed on that day. */
export type WeeklyHours = Record<Weekday, DayHours | null>;

export interface Clinic {
  /** Also used in the page address: /clinics/cedar-dental-studio */
  id: string;
  name: string;
  cityId: CityId;
  address: Record<Locale, string>;
  location: GeoPoint;
  rating: number;
  reviewCount: number;
  photoUrl: string;
  /** The first two are shown on the clinic card, so put the main ones first. */
  treatments: TreatmentId[];
  healthFunds: HealthFundId[];
  languages: SpokenLanguageId[];
  weeklyHours: WeeklyHours;
  /** An unpublished clinic is hidden from patients. */
  isPublished: boolean;
}
