import { getTranslations } from 'next-intl/server';
import { requirePlatformAdministrator } from '@/products/whatsapp-desk/authentication/clinic-access';
import { removeSharedAutoReply, saveSharedAutoReply } from '@/products/whatsapp-desk/auto-replies/auto-reply-actions';
import { getSharedAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/auto-reply-repository';
import { AutoReplyRuleList } from '@/products/whatsapp-desk/auto-replies/components/AutoReplyRuleList';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';

export default async function SharedAutoRepliesPage() {
  await requirePlatformAdministrator();
  const translate = await getTranslations('admin');

  return (
    <DeskPage
      title={translate('navigation.sharedAutoReplies')}
      description={translate('autoReplies.sharedDescription')}
    >
      <AutoReplyRuleList
        rules={await getSharedAutoReplyRules()}
        actions={{ save: saveSharedAutoReply, remove: removeSharedAutoReply }}
      />
    </DeskPage>
  );
}
