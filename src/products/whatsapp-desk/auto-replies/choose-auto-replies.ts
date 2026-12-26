import type { WeeklyHours } from '@/core/clinics/clinic.types';
import { getOpeningStatus } from '@/core/clinics/opening-hours';
import type { Locale } from '@/i18n/routing';
import type { AutoReplyRuleContent } from '../conversations/conversation.types';
import { containsKeyword } from './contains-keyword';

interface AutoReplyInput {
  rules: AutoReplyRuleContent[];
  messageText: string;
  language: Locale;
  isFirstMessage: boolean;
  moment: Date;
  /** The opening hours of the clinic: outside them nobody answers in person. */
  weeklyHours: WeeklyHours;
}

interface AutoReplyDecision {
  replies: string[];
  /** The conversation is handed over to a person. */
  callsOperator: boolean;
}

/**
 * Decides how to answer, in this order:
 * 1. the first enabled rule whose keyword is found in the message;
 * 2. the greeting, if this is the first message;
 * 3. the "no match" reply.
 * If an operator is called outside working hours, one more reply explains when they will answer.
 */
export function chooseAutoReplies(input: AutoReplyInput): AutoReplyDecision {
  const enabledRules = input.rules
    .filter((rule) => rule.isEnabled)
    .sort((first, second) => first.priority - second.priority);

  const matchedRule =
    enabledRules.find((rule) => rule.trigger === 'keywords' && containsKeyword(input.messageText, rule.keywords)) ??
    (input.isFirstMessage ? enabledRules.find((rule) => rule.trigger === 'firstMessage') : undefined) ??
    enabledRules.find((rule) => rule.trigger === 'noMatch');

  // Without a suitable rule the message must not be lost, so a person takes over
  if (!matchedRule) return { replies: [], callsOperator: true };

  const replies = [matchedRule.replyTexts[input.language]];
  const isClinicOpen = getOpeningStatus(input.weeklyHours, input.moment).isOpen;
  if (matchedRule.callsOperator && !isClinicOpen) {
    const outsideHoursRule = enabledRules.find((rule) => rule.trigger === 'outsideWorkingHours');
    if (outsideHoursRule) replies.push(outsideHoursRule.replyTexts[input.language]);
  }

  return { replies: replies.filter(Boolean), callsOperator: matchedRule.callsOperator };
}
