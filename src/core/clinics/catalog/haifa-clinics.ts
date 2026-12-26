import type { Clinic } from '../clinic.types';
import { createWeeklyHours } from '../opening-hours';

export const haifaClinics: Clinic[] = [
  {
    id: 'carmel-view-dental',
    name: 'Carmel View Dental',
    cityId: 'haifa',
    address: {
      en: '120 HaNassi Blvd, Haifa',
      ru: 'бул. ха-Наси, 120, Хайфа',
      he: 'שדרות הנשיא 120, חיפה',
    },
    location: { latitude: 32.8078, longitude: 34.9857 },
    rating: 4.9,
    reviewCount: 117,
    photoUrl: '/images/clinics/cedar.jpg',
    treatments: ['implants', 'veneers', 'whitening'],
    healthFunds: ['maccabi', 'private'],
    languages: ['hebrew', 'english', 'russian'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '09:00', closesAt: '19:00' },
      friday: { opensAt: '09:00', closesAt: '13:00' },
    }),
  },
  {
    id: 'german-colony-dental',
    name: 'German Colony Dental',
    cityId: 'haifa',
    address: {
      en: '38 Ben Gurion Blvd, Haifa',
      ru: 'бул. Бен-Гурион, 38, Хайфа',
      he: 'שדרות בן גוריון 38, חיפה',
    },
    location: { latitude: 32.8189, longitude: 34.9891 },
    rating: 4.8,
    reviewCount: 91,
    photoUrl: '/images/clinics/palm.jpg',
    treatments: ['crowns', 'rootCanal', 'fillings', 'checkUp'],
    healthFunds: ['clalit', 'leumit'],
    languages: ['hebrew', 'arabic', 'english'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '08:00', closesAt: '18:00' },
      saturday: { opensAt: '10:00', closesAt: '15:00' },
    }),
  },
  {
    id: 'hadar-family-dentistry',
    name: 'Hadar Family Dentistry',
    cityId: 'haifa',
    address: {
      en: '41 Herzl St, Haifa',
      ru: 'ул. Герцля, 41, Хайфа',
      he: 'הרצל 41, חיפה',
    },
    location: { latitude: 32.8094, longitude: 35.0009 },
    rating: 4.6,
    reviewCount: 139,
    photoUrl: '/images/clinics/olive.jpg',
    treatments: ['kidsDentistry', 'orthodontics', 'cleaning'],
    healthFunds: ['clalit', 'maccabi', 'meuhedet', 'leumit'],
    languages: ['hebrew', 'russian', 'arabic'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '08:00', closesAt: '19:00' },
      friday: { opensAt: '09:00', closesAt: '13:00' },
    }),
  },
  {
    id: 'bat-galim-dental',
    name: 'Bat Galim Dental',
    cityId: 'haifa',
    address: {
      en: '12 Bat Galim Ave, Haifa',
      ru: 'просп. Бат-Галим, 12, Хайфа',
      he: 'שדרות בת גלים 12, חיפה',
    },
    location: { latitude: 32.833, longitude: 34.978 },
    rating: 4.7,
    reviewCount: 48,
    photoUrl: '/images/clinics/coastline.jpg',
    treatments: ['checkUp', 'cleaning', 'whitening'],
    healthFunds: ['clalit', 'meuhedet'],
    languages: ['hebrew', 'russian'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '09:00', closesAt: '17:00' },
    }),
  },
];
