import { getMessages } from "@/i18n";
import { PASSWORD_MIN_LENGTH } from "../constants";
import type { PasswordRuleId } from "../auth.types";
import { evaluatePasswordRules } from "../password-rules";

export function PasswordRulesList({
  id,
  password,
  email,
}: {
  id: string;
  password: string;
  email?: string;
}) {
  const { auth } = getMessages();
  const ruleLabels: Record<PasswordRuleId, string> = {
    length: auth.passwordRuleLength(PASSWORD_MIN_LENGTH),
    lettersAndDigits: auth.passwordRuleLettersAndDigits,
    notCommon: auth.passwordRuleNotCommon,
    notEmail: auth.passwordRuleNotEmail,
  };
  return (
    <div id={id} className="text-sm">
      <p className="font-medium">{auth.passwordRulesTitle}</p>
      <ul className="mt-1 space-y-0.5">
        {evaluatePasswordRules(password, email).map((rule) => (
          <li key={rule.id} className={rule.passed ? "text-primary" : "text-muted"}>
            <span aria-hidden="true">{rule.passed ? "✓ " : "• "}</span>
            {ruleLabels[rule.id]}
            <span className="sr-only">
              : {rule.passed ? auth.passwordRuleMet : auth.passwordRuleNotMet}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
