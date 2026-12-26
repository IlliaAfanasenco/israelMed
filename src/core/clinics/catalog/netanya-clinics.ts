import type { Clinic } from '../clinic.types';
import { createWeeklyHours } from '../opening-hours';

export const netanyaClinics: Clinic[] = [
  {
    id: 'azure-coast-dental',
    name: 'Azure Coast Dental',
    cityId: 'netanya',
    address: {
      en: '18 Nitza Blvd, Netanya',
      ru: 'бул. Ница, 18, Нетания',
      he: 'שדרות ניצה 18, נתניה',
    },
    location: { latitude: 32.3239, longitude: 34.8501 },
    rating: 4.9,
    reviewCount: 109,
    photoUrl: '/images/clinics/coastline.jpg',
    treatments: ['implants', 'whitening', 'veneers'],
    healthFunds: ['maccabi', 'private'],
    languages: ['hebrew', 'french', 'english', 'russian'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '09:00', closesAt: '19:00' },
      friday: { opensAt: '09:00', closesAt: '13:00' },
    }),
  },
  {
    id: 'independence-dental',
    name: 'Independence Dental',
    cityId: 'netanya',
    address: {
      en: '7 Herzl St, Netanya',
      ru: 'ул. Герцля, 7, Нетания',
      he: 'הרצל 7, נתניה',
    },
    location: { latitude: 32.3292, longitude: 34.8551 },
    rating: 4.7,
    reviewCount: 73,
    photoUrl: '/images/clinics/nordau.jpg',
    treatments: ['crowns', 'fillings', 'rootCanal', 'checkUp'],
    healthFunds: ['clalit', 'leumit'],
    languages: ['hebrew', 'russian', 'french'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '08:00', closesAt: '18:00' },
      friday: { opensAt: '09:00', closesAt: '13:00' },
    }),
  },
  {
    id: 'poleg-kids-dental',
    name: 'Poleg Kids Dental',
    cityId: 'netanya',
    address: {
      en: '3 HaMelachim St, Netanya',
      ru: 'ул. ха-Мелахим, 3, Нетания',
      he: 'המלכים 3, נתניה',
    },
    location: { latitude: 32.3345, longitude: 34.864 },
    rating: 4.8,
    reviewCount: 66,
    photoUrl: '/images/clinics/olive.jpg',
    treatments: ['kidsDentistry', 'orthodontics', 'cleaning'],
    healthFunds: ['clalit', 'maccabi', 'meuhedet'],
    languages: ['hebrew', 'english', 'russian'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '09:00', closesAt: '18:00' },
    }),
  },
];
