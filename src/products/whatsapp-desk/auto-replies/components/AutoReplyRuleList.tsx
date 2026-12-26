import type { AutoReplyRule } from '../../conversations/conversation.types';
import { AutoReplyRuleCard } from './AutoReplyRuleCard';
import type { RuleActions } from './AutoReplyRuleForm';
import { NewAutoReplyRule } from './NewAutoReplyRule';

export function AutoReplyRuleList({ rules, actions }: { rules: AutoReplyRule[]; actions: RuleActions }) {
  return (
    <>
      <NewAutoReplyRule actions={actions} />
      <ul className="flex flex-col gap-3">
        {rules.map((rule) => (
          // A replacement keeps the place of the shared rule, so its card stays open after saving
          <li key={rule.baseRuleId ?? rule.id}>
            <AutoReplyRuleCard rule={rule} actions={actions} />
          </li>
        ))}
      </ul>
    </>
  );
}
