import { VALIDATION_MESSAGES } from "./message";
import { PASSWORD_REGEX } from "@/constants/validation";
import * as Yup from "yup";


// Reset Password form validation schema
export const resetPasswordValidationSchema = Yup.object().shape({
    newPassword: Yup.string()
      .required(VALIDATION_MESSAGES.PASSWORD_REQUIRED)
      .test("password-requirements", VALIDATION_MESSAGES.PASSWORD_REQUIREMENTS, (value) => {
        if (!value) return false;
        const hasMinLength = PASSWORD_REGEX.MIN_LENGTH.test(value);
        const hasUppercase = PASSWORD_REGEX.UPPERCASE.test(value);
        const hasLowercase = PASSWORD_REGEX.LOWERCASE.test(value);
        const hasNumber = PASSWORD_REGEX.NUMBER.test(value);
        const hasSpecialChar = PASSWORD_REGEX.SPECIAL_CHAR.test(value);
        
        return hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
      }),
    confirmPassword: Yup.string()
      .required(VALIDATION_MESSAGES.CONFIRM_PASSWORD_REQUIRED)
      .oneOf([Yup.ref('newPassword')], VALIDATION_MESSAGES.PASSWORDS_MUST_MATCH),
  });