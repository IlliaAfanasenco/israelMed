'use client';

import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/ui/Badge';
import type { AutoReplyRule } from '../../conversations/conversation.types';
import { AutoReplyRuleForm } from './AutoReplyRuleForm';

export function AutoReplyRuleCard({ rule }: { rule: AutoReplyRule }) {
  const translate = useTranslations('admin.autoReplies');

  return (
    <details className="group rounded-xl border border-line">
      <summary className="flex min-h-14 list-none flex-wrap items-center gap-2 px-4 py-3">
        <strong className="me-auto">
          <bdi>{rule.title}</bdi>
        </strong>
        {rule.callsOperator && <Badge tone="warning">{translate('callsOperator')}</Badge>}
        <Badge tone={rule.isEnabled ? 'success' : 'neutral'}>{translate(rule.isEnabled ? 'enabled' : 'disabled')}</Badge>
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-line p-4">
        <AutoReplyRuleForm rule={rule} />
      </div>
    </details>
  );
}
