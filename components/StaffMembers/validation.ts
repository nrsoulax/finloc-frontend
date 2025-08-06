import { ROLE_VALIDATION_MESSAGES, STAFF_VALIDATION_MESSAGES } from "./message";
import { EMAIL_REGEX } from "@/constants/validation";
import * as Yup from "yup";

// Type for translation function
type TFunction = (key: string) => string;

// Staff Member form validation schema - function that accepts translation function
export const getStaffMemberValidationSchema = (t: TFunction) => Yup.object().shape({
    firstName: Yup.string()
      .required(t(STAFF_VALIDATION_MESSAGES.STAFF_FIRST_NAME_REQUIRED))
      .min(2, t(STAFF_VALIDATION_MESSAGES.STAFF_NAME_MIN_LENGTH))
      .max(25, t(STAFF_VALIDATION_MESSAGES.STAFF_NAME_MAX_LENGTH))
      .trim(),
    lastName: Yup.string()
      .required(t(STAFF_VALIDATION_MESSAGES.STAFF_LAST_NAME_REQUIRED))
      .min(2, t(STAFF_VALIDATION_MESSAGES.STAFF_NAME_MIN_LENGTH))
      .max(25, t(STAFF_VALIDATION_MESSAGES.STAFF_NAME_MAX_LENGTH))
      .trim(),
    email: Yup.string()
      .matches(EMAIL_REGEX, t(STAFF_VALIDATION_MESSAGES.STAFF_EMAIL_INVALID))
      .required(t(STAFF_VALIDATION_MESSAGES.STAFF_EMAIL_REQUIRED))
      .max(100, t(STAFF_VALIDATION_MESSAGES.STAFF_EMAIL_MAX_LENGTH)),
    mobile: Yup.string()
      .matches(/^[0-9]+$/, t(STAFF_VALIDATION_MESSAGES.STAFF_CONTACT_NUMERIC))
      .min(10, t(STAFF_VALIDATION_MESSAGES.STAFF_CONTACT_LENGTH))
      .max(12, t(STAFF_VALIDATION_MESSAGES.STAFF_CONTACT_MAX_LENGTH))
      .required(t(STAFF_VALIDATION_MESSAGES.STAFF_CONTACT_REQUIRED)),
    role: Yup.string()
      .required(t(STAFF_VALIDATION_MESSAGES.STAFF_ROLE_REQUIRED)),
  });
  

// Role validation schema - function that accepts translation function
export const getRoleValidationSchema = (t: TFunction) => Yup.object().shape({
    roleName: Yup.string()
      .required(t(ROLE_VALIDATION_MESSAGES.ROLE_NAME_REQUIRED))
      .min(2, t(ROLE_VALIDATION_MESSAGES.ROLE_NAME_MIN_LENGTH))
      .max(50, t(ROLE_VALIDATION_MESSAGES.ROLE_NAME_MAX_LENGTH)),
    status: Yup.string()
      .oneOf(['Active', 'Inactive'], t(ROLE_VALIDATION_MESSAGES.ROLE_STATUS_REQUIRED))
      .required(t(ROLE_VALIDATION_MESSAGES.ROLE_STATUS_REQUIRED)),
    permissions: Yup.array()
      .of(Yup.number())
      .min(1, t(ROLE_VALIDATION_MESSAGES.ROLE_PERMISSION_REQUIRED))
      .required(t(ROLE_VALIDATION_MESSAGES.ROLE_PERMISSION_REQUIRED)),
  });