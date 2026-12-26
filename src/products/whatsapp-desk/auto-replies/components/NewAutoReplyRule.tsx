'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/ui/Button';
import { AutoReplyRuleForm, type RuleActions } from './AutoReplyRuleForm';

export function NewAutoReplyRule({ actions }: { actions: RuleActions }) {
  const translate = useTranslations('admin.autoReplies');
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <Button className="self-start" onClick={() => setIsOpen(true)}>
        <Plus className="size-5" aria-hidden="true" />
        {translate('add')}
      </Button>
    );
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-brand p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{translate('add')}</h2>
        <Button variant="outline" onClick={() => setIsOpen(false)}>
          {translate('cancel')}
        </Button>
      </div>
      <AutoReplyRuleForm actions={actions} onSaved={() => setIsOpen(false)} />
    </section>
  );
}
