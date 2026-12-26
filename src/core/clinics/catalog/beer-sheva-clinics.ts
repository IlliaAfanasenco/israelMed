import type { Clinic } from '../clinic.types';
import { createWeeklyHours } from '../opening-hours';

export const beerShevaClinics: Clinic[] = [
  {
    id: 'negev-dental-center',
    name: 'Negev Dental Center',
    cityId: 'beerSheva',
    address: {
      en: '52 Rager Blvd, Be’er Sheva',
      ru: 'бул. Рагер, 52, Беэр-Шева',
      he: 'שדרות רגר 52, באר שבע',
    },
    location: { latitude: 31.2561, longitude: 34.796 },
    rating: 4.8,
    reviewCount: 121,
    photoUrl: '/images/clinics/palm.jpg',
    treatments: ['implants', 'crowns', 'rootCanal'],
    healthFunds: ['clalit', 'maccabi'],
    languages: ['hebrew', 'russian', 'arabic'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '08:00', closesAt: '20:00' },
      friday: { opensAt: '09:00', closesAt: '13:00' },
    }),
  },
  {
    id: 'old-city-dental',
    name: 'Old City Dental',
    cityId: 'beerSheva',
    address: {
      en: '29 HaAtzmaut St, Be’er Sheva',
      ru: 'ул. ха-Ацмаут, 29, Беэр-Шева',
      he: 'העצמאות 29, באר שבע',
    },
    location: { latitude: 31.2389, longitude: 34.79 },
    rating: 4.6,
    reviewCount: 54,
    photoUrl: '/images/clinics/nordau.jpg',
    treatments: ['checkUp', 'fillings', 'cleaning'],
    healthFunds: ['clalit', 'leumit'],
    languages: ['hebrew', 'arabic', 'amharic'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '08:30', closesAt: '17:30' },
    }),
  },
  {
    id: 'campus-smile-clinic',
    name: 'Campus Smile Clinic',
    cityId: 'beerSheva',
    address: {
      en: '11 Ben Gurion Blvd, Be’er Sheva',
      ru: 'бул. Бен-Гурион, 11, Беэр-Шева',
      he: 'שדרות בן גוריון 11, באר שבע',
    },
    location: { latitude: 31.2593, longitude: 34.8021 },
    rating: 4.7,
    reviewCount: 83,
    photoUrl: '/images/clinics/cedar.jpg',
    treatments: ['whitening', 'orthodontics', 'veneers'],
    healthFunds: ['meuhedet', 'private'],
    languages: ['hebrew', 'english', 'russian'],
    weeklyHours: createWeeklyHours({
      sundayToThursday: { opensAt: '09:00', closesAt: '19:00' },
      friday: { opensAt: '09:00', closesAt: '13:00' },
    }),
  },
];
