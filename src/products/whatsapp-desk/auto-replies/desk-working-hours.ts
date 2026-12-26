import { createWeeklyHours } from '@/core/clinics/opening-hours';

/** When operators answer in person. Outside these hours patients are told when to expect a reply. */
export const deskWorkingHours = createWeeklyHours({
  sundayToThursday: { opensAt: '08:00', closesAt: '20:00' },
  friday: { opensAt: '08:00', closesAt: '13:00' },
});
