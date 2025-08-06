  
import { EMAIL_REGEX } from "@/constants/validation";
import * as Yup from "yup";
import { VALIDATION_MESSAGES } from "./message";

export const forgotPasswordValidationSchema = Yup.object().shape({
    email: Yup.string()
      .matches(EMAIL_REGEX, VALIDATION_MESSAGES.EMAIL_INVALID)
      .required(VALIDATION_MESSAGES.EMAIL_REQUIRED),
  });