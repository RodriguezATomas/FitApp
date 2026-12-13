import type { EMAIL_OTP_TYPES } from "./constants";

export type EmailOtpType = (typeof EMAIL_OTP_TYPES)[number];

export interface CurrentUser {
  id: string;
  email: string;
}

export type PasswordRuleId = "length" | "lettersAndDigits" | "notCommon" | "notEmail";

export interface PasswordRuleResult {
  id: PasswordRuleId;
  passed: boolean;
}
