/* Validation helpers shared by all login pages. */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MOBILE_REGEX = /^[6-9]\d{9}$/; // 10-digit Indian mobile number
export const OTP_REGEX = /^\d{6}$/;

export function validateEmail(value, errors) {
  if (!value.trim()) errors.email = "Email address is required.";
  else if (!EMAIL_REGEX.test(value.trim())) errors.email = "Enter a valid email address.";
}

export function validateNewPassword(password, confirm, passwordKey, confirmKey, errors) {
  if (!password) errors[passwordKey] = "Password is required.";
  else if (password.length < 8) errors[passwordKey] = "Password must be at least 8 characters.";

  if (!confirm) errors[confirmKey] = "Please confirm your password.";
  else if (password !== confirm) errors[confirmKey] = "Passwords do not match.";
}

