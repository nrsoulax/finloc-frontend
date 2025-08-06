import * as Yup from "yup";
import { VALIDATION_MESSAGES } from "./message";
import { EMAIL_REGEX, PASSWORD_REGEX } from "@/constants/validation";


// Login form validation schema
export const loginValidationSchema = Yup.object().shape({
  email: Yup.string()
    .matches(EMAIL_REGEX, VALIDATION_MESSAGES.EMAIL_INVALID)
    .required(VALIDATION_MESSAGES.EMAIL_REQUIRED),
  password: Yup.string()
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
});