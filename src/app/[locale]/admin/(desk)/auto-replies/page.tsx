import { getTranslations } from 'next-intl/server';
import { requirePlatformAdministrator } from '@/products/whatsapp-desk/authentication/clinic-access';
import { getAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/auto-reply-repository';
import { AutoReplyRuleCard } from '@/products/whatsapp-desk/auto-replies/components/AutoReplyRuleCard';
import { NewAutoReplyRule } from '@/products/whatsapp-desk/auto-replies/components/NewAutoReplyRule';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';

export default async function AutoRepliesPage() {
  await requirePlatformAdministrator();
  const translate = await getTranslations('admin');
  const rules = await getAutoReplyRules();

  return (
    <DeskPage title={translate('navigation.autoReplies')} description={translate('autoReplies.description')}>
      <NewAutoReplyRule />
      <ul className="flex flex-col gap-3">
        {rules.map((rule) => (
          <li key={rule.id}>
            <AutoReplyRuleCard rule={rule} />
          </li>
        ))}
      </ul>
    </DeskPage>
  );
}
