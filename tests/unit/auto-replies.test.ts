import { describe, expect, it } from 'vitest';
import { formatWeeklyHours } from '@/core/clinics/format-weekly-hours';
import { createWeeklyHours } from '@/core/clinics/opening-hours';
import type { Locale } from '@/i18n/routing';
import { chooseAutoReplies } from '@/products/whatsapp-desk/auto-replies/choose-auto-replies';
import { defaultAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/default-auto-reply-rules';
import { detectLanguage } from '@/products/whatsapp-desk/conversations/detect-language';
import { isReplyWindowOpen } from '@/products/whatsapp-desk/conversations/reply-window';

const weeklyHours = createWeeklyHours({
  sundayToThursday: { opensAt: '08:00', closesAt: '20:00' },
  friday: { opensAt: '08:00', closesAt: '13:00' },
});
const workingTime = new Date('2026-12-17T10:00:00Z');
const saturday = new Date('2026-12-19T10:00:00Z');

function answer(messageText: string, options: { isFirstMessage?: boolean; moment?: Date } = {}) {
  const language = detectLanguage(messageText) ?? 'he';
  const { replies, callsOperator } = chooseAutoReplies({
    weeklyHours,
    rules: defaultAutoReplyRules,
    messageText,
    language,
    isFirstMessage: options.isFirstMessage ?? false,
    moment: options.moment ?? workingTime,
  });
  const ruleIds = replies.map((reply) => defaultAutoReplyRules.find((rule) => rule.replyTexts[language] === reply)?.id);
  return { ruleIds, callsOperator, language };
}

describe('chooseAutoReplies', () => {
  it.each<[string, string, Locale]>([
    ['I want to book an appointment', 'appointment', 'en'],
    ['Можно записаться на приём?', 'appointment', 'ru'],
    ['אפשר לקבוע תור?', 'appointment', 'he'],
    ['What are the prices?', 'price', 'en'],
    ['מה המחיר של שתל?', 'price', 'he'],
    ['Вы работаете с Маккаби?', 'health-funds', 'ru'],
    ['Хочу отменить запись', 'change-visit', 'ru'],
    ['Сильно болит зуб, срочно запишите', 'urgent', 'ru'],
    ['אני רוצה לדבר עם נציג', 'operator', 'he'],
  ])('answers "%s" with the rule "%s"', (message, ruleId, language) => {
    expect(answer(message)).toMatchObject({ ruleIds: [ruleId], language });
  });

  it('greets on the first message only, and passes unknown questions to an operator', () => {
    expect(answer('Hello', { isFirstMessage: true })).toMatchObject({ ruleIds: ['greeting'], callsOperator: false });
    expect(answer('Hello')).toMatchObject({ ruleIds: ['no-match'], callsOperator: true });
  });

  it('explains the working hours only when an operator is needed', () => {
    expect(answer('operator', { moment: saturday }).ruleIds).toEqual(['operator', 'outside-hours']);
    expect(answer('appointment', { moment: saturday }).ruleIds).toEqual(['appointment']);
  });

  it('calls an operator when every rule is switched off', () => {
    const decision = chooseAutoReplies({
      weeklyHours,
      rules: defaultAutoReplyRules.map((rule) => ({ ...rule, isEnabled: false })),
      messageText: 'Hello',
      language: 'en',
      isFirstMessage: true,
      moment: workingTime,
    });
    expect(decision).toEqual({ replies: [], callsOperator: true });
  });
});

describe('isReplyWindowOpen', () => {
  it('closes 24 hours after the last patient message', () => {
    const dayLater = (hours: number) => new Date(workingTime.getTime() + hours * 3_600_000);
    expect(isReplyWindowOpen(workingTime, dayLater(23))).toBe(true);
    expect(isReplyWindowOpen(workingTime, dayLater(24))).toBe(false);
    expect(isReplyWindowOpen(null, workingTime)).toBe(false);
  });
});

describe('formatWeeklyHours', () => {
  it.each<[Locale, string]>([
    ['en', 'Sunday–Thursday 08:00–20:00, Friday 08:00–13:00'],
    ['ru', 'воскресенье–четверг 08:00–20:00, пятница 08:00–13:00'],
    ['he', 'יום ראשון–יום חמישי 08:00–20:00, יום שישי 08:00–13:00'],
  ])('joins equal days in %s', (locale, text) => {
    expect(formatWeeklyHours(weeklyHours, locale)).toBe(text);
  });

  it('does not join days around a day off', () => {
    const hours = { opensAt: '09:00', closesAt: '17:00' };
    const closed = { monday: null, wednesday: null, thursday: null, friday: null, saturday: null };
    expect(formatWeeklyHours({ sunday: hours, tuesday: hours, ...closed }, 'en')).toBe(
      'Sunday 09:00–17:00, Tuesday 09:00–17:00',
    );
  });
});
