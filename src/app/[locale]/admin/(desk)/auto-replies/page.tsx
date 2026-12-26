import { getTranslations } from 'next-intl/server';
import { requireClinicManager } from '@/products/whatsapp-desk/authentication/clinic-access';
import {
  removeClinicAutoReply,
  restoreSharedAutoReply,
  saveClinicAutoReply,
} from '@/products/whatsapp-desk/auto-replies/auto-reply-actions';
import { getClinicAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/auto-reply-repository';
import { AutoReplyRuleList } from '@/products/whatsapp-desk/auto-replies/components/AutoReplyRuleList';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';

export default async function AutoRepliesPage() {
  const { clinic } = await requireClinicManager();
  const translate = await getTranslations('admin');

  return (
    <DeskPage title={translate('navigation.autoReplies')} description={translate('autoReplies.description')}>
      {/* The key: another clinic must never get the text typed for this one */}
      <AutoReplyRuleList
        key={clinic.id}
        rules={await getClinicAutoReplyRules(clinic.id)}
        actions={{
          save: saveClinicAutoReply.bind(null, clinic.id),
          remove: removeClinicAutoReply.bind(null, clinic.id),
          restore: restoreSharedAutoReply.bind(null, clinic.id),
        }}
      />
    </DeskPage>
  );
}
