import { describe, expect, it } from 'vitest';
import type { Locale } from '@/i18n/routing';
import { chooseAutoReplies } from '@/products/whatsapp-desk/auto-replies/choose-auto-replies';
import { defaultAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/default-auto-reply-rules';
import { detectLanguage } from '@/products/whatsapp-desk/conversations/detect-language';
import { isReplyWindowOpen } from '@/products/whatsapp-desk/conversations/reply-window';

const workingTime = new Date('2026-12-17T10:00:00Z');
const saturday = new Date('2026-12-19T10:00:00Z');

function answer(messageText: string, options: { isFirstMessage?: boolean; moment?: Date } = {}) {
  const language = detectLanguage(messageText) ?? 'he';
  const { replies, callsOperator } = chooseAutoReplies({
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
