import { COMMON_PASSWORDS, PASSWORD_MIN_LENGTH } from "./constants";
import type { PasswordRuleResult } from "./auth.types";

const LETTER_PATTERN = /\p{L}/u;
const DIGIT_PATTERN = /\d/;
const MIN_EMAIL_FRAGMENT_LENGTH = 3;

export function evaluatePasswordRules(password: string, email = ""): PasswordRuleResult[] {
  const normalizedPassword = password.toLowerCase();
  const emailLocalPart = email.split("@")[0]?.toLowerCase() ?? "";
  const containsEmail =
    emailLocalPart.length >= MIN_EMAIL_FRAGMENT_LENGTH &&
    normalizedPassword.includes(emailLocalPart);

  return [
    { id: "length", passed: password.length >= PASSWORD_MIN_LENGTH },
    {
      id: "lettersAndDigits",
      passed: LETTER_PATTERN.test(password) && DIGIT_PATTERN.test(password),
    },
    { id: "notCommon", passed: password !== "" && !COMMON_PASSWORDS.includes(normalizedPassword) },
    { id: "notEmail", passed: password !== "" && !containsEmail },
  ];
}

export function isPasswordStrong(password: string, email = ""): boolean {
  return evaluatePasswordRules(password, email).every((rule) => rule.passed);
}
