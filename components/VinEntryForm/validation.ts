import { VIN_VALIDATION_MESSAGES } from "./message";
import * as Yup from 'yup';

// Validation schema
export const validationSchema = Yup.object().shape({
  vin: Yup.string().test(
    'vin-validation',
    function(value) {
      const { vinDocument } = this.parent;
      
      // If no VIN and no file, show "VIN is required"
      if (!value && !vinDocument) {
        return this.createError({ message: VIN_VALIDATION_MESSAGES.VIN_REQUIRED });
      }
      
      // If VIN is provided but not 17 characters, show "VIN must be 17 characters"
      if (value && value.length > 0 && value.length !== 17) {
        return this.createError({ message: VIN_VALIDATION_MESSAGES.VIN_LENGTH });
      }
      
      
      return true;
    }
  ),
  vinDocument: Yup.mixed(),
  province: Yup.string().required('Province is required'),
  refOpportunity: Yup.string()
  .matches(/^\d+$/, 'Reference opportunity must be a number'),
  rdprmOption: Yup.string().oneOf(['manual', 'api'], 'Please select an option'),
  rdprmDocument: Yup.mixed().when('rdprmOption', {
    is: 'manual',
    then: (schema) => schema.nullable(),
    otherwise: (schema) => schema.nullable(),
  }),
});