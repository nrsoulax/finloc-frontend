  import { VALIDATION_MESSAGES } from "./message";
import * as Yup from 'yup';

// Role form validation schema
export const roleValidationSchema = Yup.object().shape({
    name: Yup.string()
      .required(VALIDATION_MESSAGES.ROLE_NAME_REQUIRED)
      .min(2, VALIDATION_MESSAGES.ROLE_NAME_MIN_LENGTH)
      .max(50, VALIDATION_MESSAGES.ROLE_NAME_MAX_LENGTH)
      .trim(),
    permissions: Yup.array()
      .of(Yup.number())
      .min(1, VALIDATION_MESSAGES.PERMISSIONS_REQUIRED),
  });