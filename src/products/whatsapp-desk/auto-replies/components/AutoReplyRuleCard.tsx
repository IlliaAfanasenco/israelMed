'use client';

import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/ui/Badge';
import type { AutoReplyRule } from '../../conversations/conversation.types';
import { AutoReplyRuleForm, type RuleActions } from './AutoReplyRuleForm';

interface AutoReplyRuleCardProps {
  rule: AutoReplyRule;
  actions: RuleActions;
}

export function AutoReplyRuleCard({ rule, actions }: AutoReplyRuleCardProps) {
  const translate = useTranslations('admin.autoReplies');

  return (
    <details className="group rounded-xl border border-line">
      <summary className="flex min-h-14 list-none flex-wrap items-center gap-2 px-4 py-3">
        <strong className="me-auto">
          <bdi>{rule.title}</bdi>
        </strong>
        {rule.clinicId && <Badge tone="brand">{translate(rule.baseRuleId ? 'changedByClinic' : 'ownRule')}</Badge>}
        {rule.callsOperator && <Badge tone="warning">{translate('callsOperator')}</Badge>}
        <Badge tone={rule.isEnabled ? 'success' : 'neutral'}>{translate(rule.isEnabled ? 'enabled' : 'disabled')}</Badge>
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-line p-4">
        {/* After "Restore the shared one" the fields must show the shared text again */}
        <AutoReplyRuleForm key={rule.clinicId ?? 'shared'} rule={rule} actions={actions} />
      </div>
    </details>
  );
}
