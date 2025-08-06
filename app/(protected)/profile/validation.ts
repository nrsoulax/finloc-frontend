import { CHANGE_PASSWORD_MESSAGES, PROFILE_MESSAGES, VALIDATION_MESSAGES } from "./message";
import { PASSWORD_REGEX } from "@/constants/validation";
import * as Yup from "yup";

// Export functions that accept t and return the schema
type TFunction = (key: string) => string;

export const getChangePasswordValidationSchema = (t: TFunction) => Yup.object().shape({
  old_password: Yup.string()
    .required(t(VALIDATION_MESSAGES.PASSWORD_REQUIRED)),
  newPassword: Yup.string()
    .required(t(VALIDATION_MESSAGES.PASSWORD_REQUIRED))
    .test("password-requirements", t(VALIDATION_MESSAGES.PASSWORD_REQUIREMENTS), (value) => {
      if (!value) return false;
      const hasMinLength = PASSWORD_REGEX.MIN_LENGTH.test(value);
      const hasUppercase = PASSWORD_REGEX.UPPERCASE.test(value);
      const hasLowercase = PASSWORD_REGEX.LOWERCASE.test(value);
      const hasNumber = PASSWORD_REGEX.NUMBER.test(value);
      const hasSpecialChar = PASSWORD_REGEX.SPECIAL_CHAR.test(value);
      return hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
    })
    .test("password-not-same", t(CHANGE_PASSWORD_MESSAGES.NEW_PASSWORD_SAME_AS_CURRENT), function(value) {
      return value !== this.parent.old_password;
    }),
  confirmPassword: Yup.string()
    .required(t(VALIDATION_MESSAGES.CONFIRM_PASSWORD_REQUIRED))
    .oneOf([Yup.ref('newPassword')], t(CHANGE_PASSWORD_MESSAGES.PASSWORDS_MISMATCH)),
});

export const getProfileValidationSchema = (t: TFunction) => Yup.object().shape({
  name: Yup.string().required(t(PROFILE_MESSAGES.ORGANIZATION_NAME_REQUIRED)).max(50, t(PROFILE_MESSAGES.ORGANIZATION_NAME_MAX_LENGTH)),
  url: Yup.string()
    .url(t(PROFILE_MESSAGES.ORGANIZATION_URL_INVALID))
    .matches(/^https?:\/\//, t(PROFILE_MESSAGES.ORGANIZATION_URL_FORMAT)),
  address: Yup.string().required(t(PROFILE_MESSAGES.ADDRESS_REQUIRED)).max(30, t(PROFILE_MESSAGES.ADDRESS_MAX_LENGTH)),
  city: Yup.string().required(t(PROFILE_MESSAGES.CITY_REQUIRED)).max(30, t(PROFILE_MESSAGES.CITY_MAX_LENGTH)),
  state: Yup.string().required(t(PROFILE_MESSAGES.STATE_REQUIRED)).max(30, t(PROFILE_MESSAGES.STATE_MAX_LENGTH)),
  country: Yup.string().required(t(PROFILE_MESSAGES.COUNTRY_REQUIRED)).max(30, t(PROFILE_MESSAGES.COUNTRY_MAX_LENGTH)),
  pincode: Yup.string().required(t(PROFILE_MESSAGES.PINCODE_REQUIRED)).max(10, t(PROFILE_MESSAGES.PINCODE_MAX_LENGTH)),
});
  