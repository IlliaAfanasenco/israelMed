import { useTranslations } from 'next-intl';
import { Badge, type BadgeTone } from '@/ui/Badge';
import type { ConversationStatus } from '../conversation.types';

const statusTones: Record<ConversationStatus, BadgeTone> = {
  automatic: 'neutral',
  waitingForOperator: 'warning',
  withOperator: 'success',
  closed: 'neutral',
};

export function ConversationStatusBadge({ status }: { status: ConversationStatus }) {
  const translate = useTranslations('admin.conversationStatuses');
  return <Badge tone={statusTones[status]}>{translate(status)}</Badge>;
}
