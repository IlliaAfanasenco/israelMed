'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition, type FormEvent } from 'react';
import { getTextDirection, routing, type Locale } from '@/i18n/routing';
import { Button } from '@/ui/Button';
import { TextField } from '@/ui/TextField';
import { ToggleSwitch } from '@/ui/ToggleSwitch';
import type { AutoReplyRule } from '../../conversations/conversation.types';
import type { RuleFieldsInput } from '../auto-reply-actions';

/** Server actions: either for the shared rules or for the rules of one clinic. */
export interface RuleActions {
  save: (ruleId: string | null, fields: RuleFieldsInput) => Promise<boolean>;
  remove: (ruleId: string) => Promise<void>;
  /** Only for a clinic: brings the shared rule back. */
  restore?: (ruleId: string) => Promise<void>;
}

interface AutoReplyRuleFormProps {
  /** Without a rule the form creates a new one. */
  rule?: AutoReplyRule;
  actions: RuleActions;
  onSaved?: () => void;
}

const emptyReplyTexts: Record<Locale, string> = { en: '', ru: '', he: '' };

export function AutoReplyRuleForm({ rule, actions, onSaved }: AutoReplyRuleFormProps) {
  const translate = useTranslations('admin.autoReplies');
  const [title, setTitle] = useState(rule?.title ?? '');
  const [keywordsText, setKeywordsText] = useState(rule?.keywords.join(', ') ?? '');
  const [replyTexts, setReplyTexts] = useState(rule?.replyTexts ?? emptyReplyTexts);
  const [callsOperator, setCallsOperator] = useState(rule?.callsOperator ?? false);
  const [isEnabled, setIsEnabled] = useState(rule?.isEnabled ?? true);
  const [message, setMessage] = useState<'saved' | 'invalid' | null>(null);
  const [isPending, startSaving] = useTransition();

  const usesKeywords = !rule || rule.trigger === 'keywords';

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const keywords = keywordsText.split(/[,\n]/).map((keyword) => keyword.trim()).filter(Boolean);
    startSaving(async () => {
      const isSaved = await actions.save(rule?.id ?? null, {
        title,
        keywords,
        replyTexts,
        callsOperator,
        isEnabled,
      });
      setMessage(isSaved ? 'saved' : 'invalid');
      if (isSaved) onSaved?.();
    });
  }

  function handleDelete() {
    if (!rule || !window.confirm(translate('deleteQuestion', { title: rule.title }))) return;
    startSaving(() => actions.remove(rule.id));
  }

  function handleRestore() {
    if (!rule || !window.confirm(translate('restoreQuestion', { title: rule.title }))) return;
    startSaving(() => actions.restore?.(rule.id));
  }

  // On the page of a clinic a shared rule can only be replaced, and a replacement can only be taken back
  const isDeletable = rule?.trigger === 'keywords' && !rule.baseRuleId && (rule.clinicId !== null || !actions.restore);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextField
        label={translate('ruleTitle')}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={80}
        required
      />
      {usesKeywords ? (
        <label className="flex flex-col gap-1.5 font-semibold">
          {translate('keywords')}
          <textarea
            dir="auto"
            rows={3}
            value={keywordsText}
            onChange={(event) => setKeywordsText(event.target.value)}
            required
            className="rounded-lg border border-field px-3 py-2 font-normal"
          />
          <span className="text-sm font-normal text-muted">{translate('keywordsHint')}</span>
        </label>
      ) : (
        <p className="text-muted">{translate(`triggers.${rule.trigger}`)}</p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {routing.locales.map((locale) => (
          <label key={locale} className="flex flex-col gap-1.5 font-semibold">
            {translate(`replyIn.${locale}`)}
            <textarea
              dir={getTextDirection(locale)}
              lang={locale}
              rows={7}
              value={replyTexts[locale]}
              onChange={(event) => setReplyTexts({ ...replyTexts, [locale]: event.target.value })}
              maxLength={2000}
              required
              className="rounded-lg border border-field px-3 py-2 font-normal"
            />
          </label>
        ))}
      </div>
      <p className="text-sm text-muted">
        {translate('placeholdersHint')} <code dir="ltr">{'{searchLink}'}</code>, <code dir="ltr">{'{visitsLink}'}</code>,{' '}
        <code dir="ltr">{'{workingHours}'}</code>
      </p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <ToggleSwitch label={translate('enabled')} isOn={isEnabled} onChange={setIsEnabled} />
        <ToggleSwitch label={translate('callsOperator')} isOn={callsOperator} onChange={setCallsOperator} />
        <div className="ms-auto flex flex-wrap items-center justify-end gap-2">
          <span role="status" className={message === 'invalid' ? 'text-danger' : 'text-success'}>
            {message && translate(message)}
          </span>
          {actions.restore && rule?.baseRuleId && (
            <Button variant="outline" onClick={handleRestore} disabled={isPending}>
              {translate('restore')}
            </Button>
          )}
          {isDeletable && (
            <Button variant="danger" onClick={handleDelete} disabled={isPending}>
              {translate('delete')}
            </Button>
          )}
          <Button type="submit" disabled={isPending}>
            {translate('save')}
          </Button>
        </div>
      </div>
    </form>
  );
}
