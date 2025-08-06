// Email regex pattern for validation
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Password complexity regex patterns
export const PASSWORD_REGEX = {
  MIN_LENGTH: /.{8,}/,
  UPPERCASE: /[A-Z]/,
  LOWERCASE: /[a-z]/,
  NUMBER: /\d/,
  SPECIAL_CHAR: /[!@#$%^&*(),.?":{}|<>]/,
};
