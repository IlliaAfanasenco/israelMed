import type { Clinic } from '../clinic.types';
import { createWeeklyHours } from '../opening-hours';

export const jerusalemClinics: Clinic[] = [
  {
    id: 'jaffa-gate-dental',
    name: 'Jaffa Gate Dental',
    cityId: 'jerusalem',
    address: {
      en: '97 Jaffa Rd, Jerusalem',
      ru: 'ул. Яффо, 97, Иерусалим',
      he: 'יפו 97, ירושלים',
    },
    location: { latitude: 31.7853, longitude: 35.2127 },
    rating: 4.8,
    reviewCount: 134,
    photoUrl: '/images/clinics/nordau.jpg',
    treatments: ['implants', 'crowns', 'rootCanal', 'fillings'],
    healthFunds: ['clalit', 'meuhedet'],
    languages: ['hebrew', 'english', 'arabic'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '08:00', closesAt: '19:00' },
      friday: { opensAt: '09:00', closesAt: '13:00' },
    }),
  },
  {
    id: 'rehavia-dental-studio',
    name: 'Rehavia Dental Studio',
    cityId: 'jerusalem',
    address: {
      en: '24 Keren Kayemet St, Jerusalem',
      ru: 'ул. Керен-Каемет, 24, Иерусалим',
      he: 'קרן קיימת 24, ירושלים',
    },
    location: { latitude: 31.7756, longitude: 35.2136 },
    rating: 4.9,
    reviewCount: 88,
    photoUrl: '/images/clinics/cedar.jpg',
    treatments: ['veneers', 'whitening', 'cleaning'],
    healthFunds: ['private', 'maccabi'],
    languages: ['hebrew', 'english', 'french'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '09:00', closesAt: '18:00' },
    }),
  },
  {
    id: 'talpiot-family-dental',
    name: 'Talpiot Family Dental',
    cityId: 'jerusalem',
    address: {
      en: '15 Hebron Rd, Jerusalem',
      ru: 'Хевронское шоссе, 15, Иерусалим',
      he: 'דרך חברון 15, ירושלים',
    },
    location: { latitude: 31.7588, longitude: 35.2217 },
    rating: 4.6,
    reviewCount: 102,
    photoUrl: '/images/clinics/olive.jpg',
    treatments: ['kidsDentistry', 'orthodontics', 'checkUp'],
    healthFunds: ['clalit', 'maccabi', 'leumit'],
    languages: ['hebrew', 'russian', 'amharic'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '08:30', closesAt: '18:30' },
      friday: { opensAt: '09:00', closesAt: '13:00' },
    }),
  },
  {
    id: 'beit-hakerem-smiles',
    name: 'Beit HaKerem Smiles',
    cityId: 'jerusalem',
    address: {
      en: '30 HeHalutz St, Jerusalem',
      ru: 'ул. хе-Халуц, 30, Иерусалим',
      he: 'החלוץ 30, ירושלים',
    },
    location: { latitude: 31.7787, longitude: 35.1896 },
    rating: 4.7,
    reviewCount: 57,
    photoUrl: '/images/clinics/palm.jpg',
    treatments: ['checkUp', 'cleaning', 'fillings'],
    healthFunds: ['meuhedet', 'leumit'],
    languages: ['hebrew', 'english', 'russian'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '09:00', closesAt: '17:00' },
    }),
  },
];
