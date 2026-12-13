import { getMessages } from "@/i18n";
import { z } from "@/shared/validation";
import {
  EMAIL_MAX_LENGTH,
  MFA_DEVICE_NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  REAUTHENTICATION_CODE_PATTERN,
  TOTP_CODE_PATTERN,
} from "./constants";
import { isPasswordStrong } from "./password-rules";

const { auth: messages } = getMessages();

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(EMAIL_MAX_LENGTH, messages.invalidEmail)
  .pipe(z.email(messages.invalidEmail));

const passwordInputSchema = z
  .string()
  .max(PASSWORD_MAX_LENGTH, messages.passwordTooLong(PASSWORD_MAX_LENGTH));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, messages.passwordTooWeak).max(PASSWORD_MAX_LENGTH),
});

export const signupSchema = z
  .object({ email: emailSchema, password: passwordInputSchema, passwordConfirmation: z.string() })
  .refine((values) => isPasswordStrong(values.password, values.email), {
    message: messages.passwordTooWeak,
    path: ["password"],
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    message: messages.passwordsDoNotMatch,
    path: ["passwordConfirmation"],
  });

export function createNewPasswordSchema(email: string) {
  return z
    .object({ password: passwordInputSchema, passwordConfirmation: z.string() })
    .refine((values) => isPasswordStrong(values.password, email), {
      message: messages.passwordTooWeak,
      path: ["password"],
    })
    .refine((values) => values.password === values.passwordConfirmation, {
      message: messages.passwordsDoNotMatch,
      path: ["passwordConfirmation"],
    });
}

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const totpCodeSchema = z.object({
  code: z.string().trim().regex(TOTP_CODE_PATTERN, messages.invalidTotpCode),
});

export const reauthenticationCodeSchema = z
  .string()
  .trim()
  .regex(REAUTHENTICATION_CODE_PATTERN, messages.errors.reauthentication_not_valid);

export const mfaDeviceNameSchema = z.string().trim().min(1).max(MFA_DEVICE_NAME_MAX_LENGTH);
