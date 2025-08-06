// Types for API error handling
export interface ApiErrorResponse {
  status: number;
  message: string;
  data?: any;
  ok: boolean;
}

export interface FieldErrors {
  [fieldName: string]: string;
}

export interface ApiErrorResult {
  success: boolean;
  fieldErrors?: FieldErrors;
  error?: string;
}

/**
 * Generalized function to handle API responses and extract field errors
 * @param response - The API response object
 * @returns ApiErrorResult with success status and field errors
 */
export const handleApiResponse = (response: ApiErrorResponse): ApiErrorResult => {
  // If response is successful
  if (response && response.ok) {
    return { success: true };
  }

  // Handle field-specific errors
  if (response?.data && typeof response.data === 'object') {
    const fieldErrors: FieldErrors = {};
    let hasFieldErrors = false;

    // Check for common field error patterns
    Object.keys(response.data).forEach(fieldName => {
      const errorValue = response.data[fieldName];
      
      // Handle different error formats
      if (typeof errorValue === 'string') {
        fieldErrors[fieldName] = errorValue;
        hasFieldErrors = true;
      } else if (Array.isArray(errorValue)) {
        // Handle array of errors (take first one)
        fieldErrors[fieldName] = errorValue[0];
        hasFieldErrors = true;
      } else if (typeof errorValue === 'object' && errorValue !== null) {
        // Handle nested error objects
        const firstError = Object.values(errorValue)[0];
        if (typeof firstError === 'string') {
          fieldErrors[fieldName] = firstError;
          hasFieldErrors = true;
        }
      }
    });

    if (hasFieldErrors) {
      return {
        success: false,
        fieldErrors
      };
    }
  }

  // Handle general error
  return {
    success: false,
    error: response?.message || 'An error occurred'
  };
};

/**
 * Helper function to set field errors in Formik
 * @param setFieldError - Formik's setFieldError function
 * @param fieldErrors - Object containing field errors
 */
export const setFormikFieldErrors = (
  setFieldError: (field: string, message: string) => void,
  fieldErrors: FieldErrors
): void => {
  Object.keys(fieldErrors).forEach(fieldName => {
    setFieldError(fieldName, fieldErrors[fieldName]);
  });
};

/**
 * Generalized API call wrapper with error handling
 * @param apiCall - The API function to call
 * @param setFieldError - Formik's setFieldError function (optional)
 * @returns Promise with success status and errors
 */
export const handleApiCall = async <T>(
  apiCall: () => Promise<ApiErrorResponse>,
  setFieldError?: (field: string, message: string) => void
): Promise<ApiErrorResult> => {
  try {
    const response = await apiCall();
    const result = handleApiResponse(response);

    // If we have field errors and setFieldError function, set them
    if (!result.success && result.fieldErrors && setFieldError) {
      setFormikFieldErrors(setFieldError, result.fieldErrors);
    }

    return result;
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Something went wrong'
    };
  }
};

/*
USAGE EXAMPLES:

1. Basic usage in a component:
```typescript
const handleSubmit = async (values: any, { setFieldError }: any) => {
  const response = await dispatch(apiCall({ payload: values }));
  const result = handleApiResponse(response);
  
  if (result.success) {
    // Handle success
    toast.success('Success!');
  } else {
    // Handle field errors
    if (result.fieldErrors) {
      setFormikFieldErrors(setFieldError, result.fieldErrors);
    } else {
      toast.error(result.error);
    }
  }
};
```

2. Using the wrapper function:
```typescript
const handleSubmit = async (values: any, { setFieldError }: any) => {
  const result = await handleApiCall(
    () => dispatch(apiCall({ payload: values })),
    setFieldError
  );
  
  if (result.success) {
    toast.success('Success!');
  } else if (result.error) {
    toast.error(result.error);
  }
};
```

3. Handling different error formats:
- String errors: { "email": "Email already exists" }
- Array errors: { "email": ["Email already exists", "Invalid format"] }
- Nested errors: { "email": { "unique": "Email already exists" } }
*/ 