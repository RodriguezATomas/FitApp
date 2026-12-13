export const PASSWORD_MIN_LENGTH = 10;
// Supabase Auth (bcrypt) ignora los bytes posteriores a 72.
export const PASSWORD_MAX_LENGTH = 72;
export const EMAIL_MAX_LENGTH = 254;
export const TOTP_CODE_LENGTH = 6;
export const TOTP_CODE_PATTERN = /^\d{6}$/;
export const REAUTHENTICATION_CODE_PATTERN = /^\d{6,10}$/;
export const MFA_DEVICE_NAME_MAX_LENGTH = 40;
export const MFA_FACTOR_TYPE_TOTP = "totp";
export const MFA_FACTOR_STATUS_VERIFIED = "verified";
export const ASSURANCE_LEVEL_MFA = "aal2";

export const LOGIN_PATH = "/login";
export const SIGNUP_PATH = "/signup";
export const FORGOT_PASSWORD_PATH = "/forgot-password";
export const RESET_PASSWORD_PATH = "/reset-password";
export const MFA_CHALLENGE_PATH = "/login/mfa";
export const EMAIL_CONFIRMATION_PATH = "/auth/confirm";
export const DEFAULT_AUTHENTICATED_PATH = "/dashboard";
export const ACCOUNT_SECURITY_PATH = "/account/security";
export const NEXT_PATH_PARAM = "next";

export const GUEST_ONLY_PATHS: readonly string[] = [LOGIN_PATH, SIGNUP_PATH, FORGOT_PASSWORD_PATH];

// Prefijos propios de la cuenta que requieren sesión; el proxy suma los de cada módulo.
export const PROTECTED_PATH_PREFIXES: readonly string[] = [
  DEFAULT_AUTHENTICATED_PATH,
  "/account",
  MFA_CHALLENGE_PATH,
  RESET_PASSWORD_PATH,
];

export const EMAIL_OTP_TYPES = ["email", "recovery", "email_change"] as const;
export const EMAIL_OTP_TYPE_RECOVERY = "recovery";

export const COMMON_PASSWORDS: readonly string[] = [
  "1234567890",
  "12345678910",
  "0123456789",
  "qwertyuiop",
  "password12",
  "password123",
  "contraseña1",
  "contrasena1",
  "contrasena123",
  "abc1234567",
  "aaaaaaaaa1",
  "fitapp1234",
  "iloveyou12",
  "1q2w3e4r5t",
  "qwerty1234",
];

export const TURNSTILE_SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
export const TURNSTILE_FRAME_ORIGIN = "https://challenges.cloudflare.com";
