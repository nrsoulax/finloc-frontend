import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Drawer from '../common/Drawer/Drawer';
import { ChevronDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import { SOMETHING_WENT_WRONG, } from '@/constants/message';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { getStaffMemberValidationSchema } from './validation';
import { useDispatch } from 'react-redux';
import { AppThunkDispatch } from '@/store';
import actionsHandler from '@/store/actions/actionHandler';
import { handleApiResponse, setFormikFieldErrors } from '@/utils/apiErrorHandler';
import { useLanguage } from '@/contexts/useLanguage';
// Import interfaces from types.ts
import { StaffMember, AddMemberModalProps, Role } from './types';


const AddMemberModal: React.FC<AddMemberModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editData,
  onEditSuccess,
}) => {
  // ==================== STATE ====================
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<'english' | 'french'>('english');
  const [memberDetails, setMemberDetails] = useState<any>(null); // For fetched member details in edit mode
  const [loadingMember, setLoadingMember] = useState(false);
  const dispatch = useDispatch<AppThunkDispatch>();
  const { authenticatedCall: rolesData } = actionsHandler("fetchAllRoles");
  const { t } = useLanguage();

  const isEditMode = !!editData && !!editData.id;


  // ==================== FILTERED ROLES ====================
  const filteredRoles = useMemo(() =>
    roles.filter(role => role.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [roles, searchTerm]
  );

  // ==================== RESET & CLOSE ====================
  const resetForm = useCallback(() => {
    setIsSelectOpen(false);
    setIsSubmitting(false);
    setSearchTerm('');
    setSelectedRole(null);
    setSelectedLanguage('english');
    setMemberDetails(null);
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [resetForm, onClose]);

  // ==================== FETCH ROLES ====================
  const fetchRoles = useCallback(async () => {
    try {
      const response = await dispatch(rolesData({method: "get"}));
      if (response.ok) {
        setRoles(response.data);
      } else {
        handleClose();
      }
    } catch (error) {
      toast.error(t(SOMETHING_WENT_WRONG));
    }
  }, [dispatch, rolesData, handleClose]);

  // ==================== FORM INITIAL VALUES ====================
  const getInitialValues = useCallback(() => {
    if (isEditMode && memberDetails) {
      // Split the full name into first and last name
      const nameParts = `${memberDetails.first_name || ''} ${memberDetails.last_name || ''}`.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      // Find the role ID from roles array based on group_name
      const roleObj = roles.find(role => role.name === memberDetails.group_name);
      return {
        firstName: firstName,
        lastName: lastName,
        email: memberDetails.email,
        mobile: memberDetails.mobile,
        role: roleObj?.id?.toString() || '',
      };
    }
    return {
      firstName: '',
      lastName: '',
      email: '',
      mobile: '',
      role: '',
    };
  }, [isEditMode, memberDetails, roles]);

  // ==================== FORM SUBMIT ====================
  const handleSubmit = useCallback(async (values: any, { setSubmitting, setFieldError }: any) => {
    try {
      setIsSubmitting(true);
      setSubmitting(true);
      const fullName = `${values.firstName} ${values.lastName}`.trim();
      const formData = {
        name: fullName,
        email: values.email,
        mobile: values.mobile,
        role: parseInt(values.role),
        language: selectedLanguage === 'english' ? 'en' : 'fr'
      };
      if (isEditMode && memberDetails) {
        // Edit mode
        const payload = {
          first_name: values.firstName,
          last_name: values.lastName,
          email: values.email,
          mobile: values.mobile,
          language: selectedLanguage === 'english' ? 'en' : 'fr',
          groups: [parseInt(values.role)],
          is_active: memberDetails.is_active
        };
        const { authenticatedCall: updateStaffMember } = actionsHandler("updateStaff");
        const response = await dispatch(updateStaffMember({
          payload: payload,
          formattingParams: { id: memberDetails.id.toString() },
          method: "patch"
        }));
        const result = handleApiResponse(response);
        if (result.success) {
          toast.success(t('usermanagement.userUpdatedSuccessfully'));
          handleClose();
          onEditSuccess?.();
        } else {
          if (result.fieldErrors) {
            setFormikFieldErrors(setFieldError, result.fieldErrors);
          } else {
            toast.error(result.error);
          }
        }
      } else {
        // Add mode
        const result = await onSubmit(formData);
        if (result.success) {
          handleClose();
        } else {
          if (result.fieldErrors) {
            Object.keys(result.fieldErrors).forEach(fieldName => {
              const errorMessage = result.fieldErrors[fieldName];
              if (Array.isArray(errorMessage)) {
                setFieldError(fieldName, errorMessage[0]);
              } else if (typeof errorMessage === 'string') {
                setFieldError(fieldName, errorMessage);
              }
            });
          }
          if (result.error) {
            toast.error(result.error);
          }
        }
      }
    } catch (error: any) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  }, [dispatch, isEditMode, memberDetails, onEditSuccess, onSubmit, selectedLanguage, handleClose]);

  const fetchMemberDetails = useCallback(async () => {
    if (isOpen && isEditMode && editData?.id && roles.length > 0) {
      setLoadingMember(true);
      const { authenticatedCall: getStaffById } = actionsHandler("getStaffById");
      try {
        const response = await dispatch(getStaffById({ method: "get", formattingParams: { id: editData.id.toString() } }));
        if (response && response.ok && response.data) {
          setMemberDetails(response.data);
          // Set language
          let lang: 'english' | 'french' = 'english';
          if (response.data.language === 'english' || response.data.language === 'french') {
            lang = response.data.language;
          } else if (response.data.language === 'en') {
            lang = 'english';
          } else if (response.data.language === 'fr') {
            lang = 'french';
          }
          setSelectedLanguage(lang);
          // Set selectedRole based on fetched memberDetails and roles
          const roleObj = roles.find(role => role.name === response.data.group_name);
          setSelectedRole(roleObj || null);
        } else {
          setMemberDetails(null);
          setSelectedRole(null);
        }
      } finally {
        setLoadingMember(false);
      }
    } else if (!isEditMode) {
      setMemberDetails(null);
      setSelectedRole(null);
    }
  }, [isOpen, isEditMode, editData?.id, dispatch, roles]);

  // Sync selectedRole if memberDetails or roles change in edit mode
  useEffect(() => {
    if (isEditMode && memberDetails && roles.length > 0) {
      const roleObj = roles.find(role => role.name === memberDetails.group_name);
      setSelectedRole(roleObj || null);
    }
  }, [isEditMode, memberDetails, roles]);

  // ==================== RENDER ====================

  // Move useEffects here, just above return



  // Fetch roles on open
  useEffect(() => {
    if (isOpen) {
      fetchRoles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Fetch member details by id in edit mode after roles are loaded
  useEffect(() => {
    if (isOpen && isEditMode && editData?.id) {
      fetchMemberDetails();
    }
  }, [isOpen, isEditMode, editData?.id, fetchMemberDetails]);

  if (loadingMember) {
    return (
      <Drawer isOpen={isOpen} onClose={handleClose} title={t('role.editUser')} width="w-full sm:w-[90%] md:w-[450px] lg:w-[600px]">
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading user details...</p>
          </div>
        </div>
      </Drawer>
    );
  }

  const inputClasses = "w-full px-4 py-3 rounded-lg border focus:outline-none text-gray-600 text-sm placeholder:text-gray-400";
  const errorClasses = "text-red-600 text-sm mt-1";

  // Get initial values based on mode
  // const getInitialValues = () => {
  //   if (isEditMode && editData) {
  //     // Split the full name into first and last name
  //     const nameParts = editData.name.trim().split(' ');
  //     const firstName = nameParts[0] || '';
  //     const lastName = nameParts.slice(1).join(' ') || '';
      
  //     // Find the role ID from roles array based on role name
  //     const roleObj = roles.find(role => role.name === editData.role);
      
  //     console.log('Edit mode initial values:', {
  //       firstName,
  //       lastName,
  //       email: editData.email,
  //       mobile: editData.mobile,
  //       role: roleObj?.id?.toString() || '',
  //       editData
  //     });
      
  //     return {
  //       firstName: firstName,
  //       lastName: lastName,
  //       email: editData.email,
  //       mobile: editData.mobile,
  //       role: roleObj?.id?.toString() || '', // Convert role ID to string for select
  //     };
  //   }
  //   return {
  //     firstName: '',
  //     lastName: '',
  //     email: '',
  //     mobile: '',
  //     role: '',
  //   };
  // };

  const drawerFooter = (
    <div className="flex gap-3 pt-6">
      <button
        type="button"
        onClick={handleClose}
        className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        disabled={isSubmitting}
      >
        {t('role.close')}
      </button>
      <button
        type="submit"
        form="add-user-form"
        className="flex-1 rounded-lg bg-[#EC1415] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#D31314] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        disabled={isSubmitting}
      >
        {isSubmitting 
          ? (isEditMode ? t('role.updatingUser') : t('role.addingUser')) 
          : (isEditMode ? t('role.updateUserBtn') : t('role.addUserBtn'))
        }
      </button>
    </div>
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditMode ? t('role.editUser') : t('role.addUser')}
      width="w-full sm:w-[90%] md:w-[450px] lg:w-[600px]"
      footerContent={drawerFooter}
    >
      <Formik
        initialValues={getInitialValues()}
        validationSchema={getStaffMemberValidationSchema(t)}
        onSubmit={handleSubmit}
        enableReinitialize={true}
      >
        {({ values, errors, touched, handleChange, handleBlur, setFieldValue }) => (
          <Form id="add-user-form" className="space-y-6" noValidate>
            {/* First Row - Side by side fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="firstName" className="block text-sm text-gray-600">
                  {t('role.firstName')} <span className="text-red-500">*</span>
                </label>
                <Field
                  type="text"
                  name="firstName"
                  id="firstName"
                  placeholder={t('role.firstName')}
                  className={`${inputClasses} ${
                    errors.firstName && touched.firstName
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-gray-300"
                  }`}
                />
                <ErrorMessage name="firstName" component="div" className={errorClasses} />
              </div>

              <div className="space-y-2">
                <label htmlFor="lastName" className="block text-sm text-gray-600">
                  {t('role.lastName')} <span className="text-red-500">*</span>
                </label>
                <Field
                  type="text"
                  name="lastName"
                  id="lastName"
                  placeholder={t('role.lastName')}
                  className={`${inputClasses} ${
                    errors.lastName && touched.lastName
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-gray-300"
                  }`}
                />
                <ErrorMessage name="lastName" component="div" className={errorClasses} />
              </div>
            </div>

            {/* Email Address - Full width */}
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm text-gray-600">
                {t('role.email')} <span className="text-red-500">*</span>
              </label>
              <Field
                type="email"
                name="email"
                id="email"
                placeholder={t('role.email')}
                disabled={isEditMode}
                className={`${inputClasses} ${
                  errors.email && touched.email
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-200 focus:border-gray-300"
                } ${isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              />
              <ErrorMessage name="email" component="div" className={errorClasses} />
            </div>

            {/* Phone Number and Role - Side by side */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="mobile" className="block text-sm text-gray-600">
                  {t('role.phoneNumber')} <span className="text-red-500">*</span>
                </label>
                <Field
                  type="tel"
                  name="mobile"
                  id="mobile"
                  placeholder={t('role.phoneNumber')}
                  className={`${inputClasses} ${
                    errors.mobile && touched.mobile
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-gray-300"
                  }`}
                />
                <ErrorMessage name="mobile" component="div" className={errorClasses} />
              </div>

              <div className="space-y-2">
                <label htmlFor="role" className="block text-sm text-gray-600">
                  {t('role.role')} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  {/* Custom Dropdown Button */}
                  <button
                    type="button"
                    onClick={() => setIsSelectOpen(!isSelectOpen)}
                    className={`${inputClasses} text-left flex items-center justify-between ${
                      errors.role && touched.role
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-200 focus:border-gray-300"
                    }`}
                  >
                    <span className={selectedRole ? 'text-gray-600' : 'text-gray-400'}>
                        {selectedRole ? selectedRole.name : t('role.role')}
                    </span>
                    <ChevronDownIcon 
                      className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${isSelectOpen ? 'rotate-180' : ''}`} 
                    />
                  </button>

                  {/* Dropdown Menu */}
                  {isSelectOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-hidden">
                      {/* Search Input */}
                      <div className="p-3 border-b border-gray-100">
                        <div className="relative">
                          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <input
                            type="text"
                            placeholder={t('role.searchRoles')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-200"
                          />
                        </div>
                      </div>

                      {/* Role Options */}
                      <div className="max-h-40 overflow-y-auto">
                        {filteredRoles.length > 0 ? (
                          filteredRoles.map((role) => (
                            <button
                              key={role.id}
                              type="button"
                              onClick={() => {
                                setSelectedRole(role);
                                setFieldValue('role', role.id?.toString());
                                setIsSelectOpen(false);
                                setSearchTerm('');
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors duration-150 text-sm text-gray-600"
                            >
                              {role.name}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-center text-gray-500 text-sm">
                            {t('role.noDataMatching')}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Hidden field for Formik */}
                  <Field type="hidden" name="role" id="role" />
                </div>
                <ErrorMessage name="role" component="div" className={errorClasses} />
              </div>
            </div>
              
            {/* Horizontal Line Separator */}
            <div className="border-t-2 border-gray-300 my-6"></div>
              
            {/* Default Language Section */}
            <div>
              <h3 className="text-sm font-bold text-gray-900 mb-4">{t('role.defaultLanguage')}</h3>
              <div className="flex gap-4">
              <button
                type="button"
                  onClick={() => setSelectedLanguage('english')}
                  className={`flex-1 p-4 rounded-lg border-2 transition-colors ${
                    selectedLanguage === 'english'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedLanguage === 'english'
                        ? 'border-green-500'
                        : 'border-gray-300'
                    }`}>
                      <div className={`w-3 h-3 rounded-full ${
                        selectedLanguage === 'english' ? 'bg-green-500' : 'bg-gray-400'
                      }`}></div>
                    </div>
                    <span className="text-gray-900 font-medium">{t('role.english')}</span>
                  </div>
              </button>

              <button
                  type="button"
                  onClick={() => setSelectedLanguage('french')}
                  className={`flex-1 p-4 rounded-lg border-2 transition-colors ${
                    selectedLanguage === 'french'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedLanguage === 'french'
                        ? 'border-green-500'
                        : 'border-gray-300'
                    }`}>
                      <div className={`w-3 h-3 rounded-full ${
                        selectedLanguage === 'french' ? 'bg-green-500' : 'bg-gray-400'
                      }`}></div>
                    </div>
                    <span className="text-gray-900 font-medium">{t('role.french')}</span>
                  </div>
              </button>
              </div>
            </div>

          </Form>
        )}
      </Formik>

      {/* Click outside to close dropdown */}
      {isSelectOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsSelectOpen(false)}
        />
      )}
    </Drawer>
  );
};

export default AddMemberModal;