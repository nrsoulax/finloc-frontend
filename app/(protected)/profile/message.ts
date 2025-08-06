// Instead of exporting hardcoded messages, export translation keys for use with i18n

export const VALIDATION_MESSAGES = {
  EMAIL_REQUIRED: 'profile.emailRequired',
  EMAIL_INVALID: 'profile.emailInvalid',
  PASSWORD_REQUIRED: 'profile.newPasswordRequired',
  PASSWORD_REQUIREMENTS: 'profile.passwordRequirements',
  CONFIRM_PASSWORD_REQUIRED: 'profile.confirmPasswordRequired',
  PASSWORDS_MUST_MATCH: 'profile:passwordsMustMatch',
};

export const CHANGE_PASSWORD_MESSAGES = {
  PASSWORD_CHANGED_SUCCESS: 'profile.passwordChangedSuccess',
  CURRENT_PASSWORD_INCORRECT: 'profile.currentPasswordIncorrect',
  NEW_PASSWORD_SAME_AS_CURRENT: 'profile.newPasswordSameAsCurrent',
  PASSWORD_REQUIREMENTS: 'profile.passwordRequirements',
  PASSWORDS_MISMATCH: 'profile.passwordsMismatch',
};

export const PROFILE_MESSAGES = {
  FILE_SIZE_EXCEEDED: 'profile.fileSizeExceeded',
  FILE_TYPE_NOT_ALLOWED: 'profile.fileTypeNotAllowed',
  ORGANIZATION_NAME_REQUIRED: 'profile.organizationNameRequired',
  ORGANIZATION_URL_INVALID: 'profile.organizationUrlInvalid',
  ORGANIZATION_URL_FORMAT: 'profile.organizationUrlFormat',
  ADDRESS_REQUIRED: 'profile.addressRequired',
  CITY_REQUIRED: 'profile.cityRequired',
  STATE_REQUIRED: 'profile.stateRequired',
  COUNTRY_REQUIRED: 'profile.countryRequired',
  PINCODE_REQUIRED: 'profile.zipCodeRequired',
  ORGANIZATION_NAME_MAX_LENGTH: 'profile.organizationNameMaxLength',
  ADDRESS_MAX_LENGTH: 'profile.addressMaxLength',
  CITY_MAX_LENGTH: 'profile.cityMaxLength',
  STATE_MAX_LENGTH: 'profile.stateMaxLength',
  COUNTRY_MAX_LENGTH: 'profile.countryMaxLength',
  PINCODE_MAX_LENGTH: 'profile.pincodeMaxLength',
};