'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import EyeIcon from '@/components/common/EyeIcon';
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from 'react-toastify';
import Image from 'next/image';
import uploadIcon from '@/assets/images/icons/upload.png';
import defaultLogo from '@/assets/logo.png';
import downloadRedIcon from '@/assets/images/icons/download-red.png';
import { useAuth } from '@/hooks/useAuth';
import { getChangePasswordValidationSchema, getProfileValidationSchema } from './validation';
import { useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated, selectUserRole } from '@/store/selectors';
import { SOMETHING_WENT_WRONG } from '@/constants/message';
import { useDispatch } from 'react-redux';
import { AppThunkDispatch } from '@/store';
import actionsHandler from '@/store/actions/actionHandler';
import { handleApiResponse, setFormikFieldErrors } from '@/utils/apiErrorHandler';
import { PROFILE_MESSAGES } from './message';
import { useLanguage } from '@/contexts/useLanguage';
import { BASE_API_URL } from '@/src/constants/api/config';
import { ProfileData } from './types';



export default function ProfilePage() {
  const [organizationLogo, setOrganizationLogo] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'edit' | 'password'>('edit');
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [profileInitialValues, setProfileInitialValues] = useState({
    name: '',
    url: '',
    address: '',
    city: '',
    state: '',
    country: '',
    pincode: '',
  });
  const router = useRouter();
  const dispatch = useDispatch<AppThunkDispatch>();
  const { authenticatedCall : profile } = actionsHandler("profile"); 
  const { authenticatedCall: changePassword} = actionsHandler("changeprofilepassword");
  const { authenticatedCall: updateProfile } = actionsHandler("updateProfile");
  const { authenticatedCall: logoutMethod } = actionsHandler("logout");
  const { issuperUser } = useAuth();
  const { t } = useLanguage();
  const prelogoURL = BASE_API_URL?.replace("/api/v1/", "") || "";
  
  // Redux selectors
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
      const maxSize = 5 * 1024 * 1024; // 5MB
      
      if (!allowedTypes.includes(file.type)) {
        toast.error(t(PROFILE_MESSAGES.FILE_TYPE_NOT_ALLOWED));
        event.target.value = ''; // Clear the input
        return; 
      }
      
      if (file.size > maxSize) {
        toast.error(t(PROFILE_MESSAGES.FILE_SIZE_EXCEEDED));
        event.target.value = ''; // Clear the input
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setOrganizationLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Fetch profile data from API
  const fetchProfileData = async () => {
    try {
        const response = await dispatch(profile({
          payload: {},
          method: "get"
        }))
      if (response.ok) {
        const profileData: ProfileData = response.data;
        
        let logo = prelogoURL+profileData.logo || "";
        // Update logo state
        if (profileData.logo) setOrganizationLogo(logo);

        // Update profile initial values for Formik
        setProfileInitialValues({
          name: profileData.name || '',
          url: profileData.url || '',
          address: profileData.address || '',
          city: profileData.city || '',
          state: profileData.state || '',
          country: profileData.country || '',
          pincode: profileData.pincode || '',
        });
        
      }
    } catch (error) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle profile form submission with Formik
  const handleProfileSubmit = async (values: typeof profileInitialValues, { setSubmitting, setFieldError }: { setSubmitting: (isSubmitting: boolean) => void; setFieldError: (field: string, message: string) => void }) => {
    try {
      setIsUpdating(true);
      
      // Create FormData object
      const formData = new FormData();
      // Add text fields to FormData
      formData.append('name', values.name);
      formData.append('url', values.url);
      formData.append('address', values.address);
      formData.append('city', values.city);
      formData.append('state', values.state);
      formData.append('country', values.country);
      formData.append('pincode', values.pincode);
      
      // Add logo file if it's a new file (not a URL)
      if (organizationLogo && organizationLogo.startsWith('data:')) {
        // Convert base64 to blob
        const response = await fetch(organizationLogo);
        const blob = await response.blob();
        formData.append('logo', blob, 'logo.png');
      }

      const response = await dispatch(updateProfile({
        customHeader: { "Content-Type": "multipart/form-data" },
        payload: formData,
        method: "put"
      }));

      // Use generalized error handler
      const result = handleApiResponse(response);
      
      if (result.success) {
        toast.success(response.data.message || "Profile updated successfully");
        await fetchProfileData();
      } else {
        // Handle field errors
        if (result.fieldErrors) {
          setFormikFieldErrors(setFieldError, result.fieldErrors);
        } else {
          // Handle general error
          toast.error(t(SOMETHING_WENT_WRONG));
        }
      }
    } catch (error: any) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setIsUpdating(false);
      setSubmitting(false);
    }
  };

  useEffect(() => {
    // Check if user is authenticated
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    // Fetch profile data
    if(issuperUser) {
      fetchProfileData();
    }
    setIsLoading(false);
    setActiveTab('password')
  }, [isAuthenticated, router]);

  const { logout } = useAuth();
  const handleLogout = async () => {
    const response = await dispatch(logoutMethod({
      method: "get"
    }));
    if (response.ok) {
      toast.success(response.data.message);
      logout();
      router.push('/login');
    } else {
      toast.error(t(SOMETHING_WENT_WRONG));  
    }
  };

  const changePasswordInitialValues = {
    old_password: '',
    newPassword: '',
    confirmPassword: '',
  };

  const handleChangePassword = async (values: typeof changePasswordInitialValues, { setSubmitting, resetForm, setFieldError }: { setSubmitting: (isSubmitting: boolean) => void; resetForm: () => void; setFieldError: (field: string, message: string) => void }) => {
    try {
      const response = await dispatch(changePassword({
        payload: {
          old_password: values.old_password,
          new_password: values.newPassword,
          confirm_password: values.confirmPassword,
        },
        method: "put"
      }));

      // Use generalized error handler
      const result = handleApiResponse(response);

      if (result.success) {
        toast.success(response.data.message);
        resetForm();
        
        // Reset password visibility states
        setShowPassword({
          current: false,
          new: false,
          confirm: false,
        });
      } else {
        // Handle field errors
        if (result.fieldErrors) {
          setFormikFieldErrors(setFieldError, result.fieldErrors);
        } else {
          // Handle general error
          toast.error(result.error);
        }
      }
    } catch (error: any) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FE0000] mx-auto mb-4"></div>
            <p className="text-gray-600">{t('profile.loadingProfile')}</p>
          </div>
        </div>
      ) : ( 
        <div className="flex flex-col xl:grid xl:grid-cols-12 gap-4">
          {/* Left Sidebar */}
          <div className="w-full xl:col-span-2 lg:col-span-3 mb-4 lg:mb-0 ">
            <div className="space-y-3">
              <div className='border border-[#E3E3E3] rounded-lg p-2 bg-white'>
              {issuperUser && (
              <button
                onClick={() => setActiveTab('edit')}
                className={`block w-full text-left py-3 px-4 rounded-lg transition-all font-medium mb-2
                  hover:bg-[#FE0000] hover:text-white
                  ${activeTab === 'edit' ? 'bg-[#FE0000] text-white' : ''}
                `}
              >
                {t('profile.editProfile')}
              </button>
              )}
              {(
                <button
                  onClick={() => setActiveTab('password')}
                  className={`block w-full text-left py-3 px-4 rounded-lg transition-all font-medium mb-2
                    hover:bg-[#FE0000] hover:text-white
                    ${activeTab === 'password' ? 'bg-[#FE0000] text-white' : ''}
                  `}
                >
                  {t('profile.changePassword')}
                </button>
              )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center w-full py-3 px-4 bg-white text-[#FE0000] border border-[#EAECF0] rounded-lg hover:bg-gray-50 transition-colors font-medium shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]"
              >
                <Image src={downloadRedIcon} alt="Logout" width={24} height={24} className="w-6 h-6 min-w-6 min-h-6 mr-2" />{t('profile.logout')}
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="w-full lg:col-span-6">
            <div>
              {activeTab === 'edit' &&  issuperUser && (
                <>
                <div className='border border-[#E3E3E3] rounded-lg p-4 bg-white mb-4 w-full'>
                  <h2 className="text-xl font-semibold mb-6 text-[#222222]">{t('profile.organizationDetails')}</h2>
                  
                  <Formik
                    initialValues={profileInitialValues}
                    validationSchema={getProfileValidationSchema(t)}
                    onSubmit={handleProfileSubmit}
                    enableReinitialize={true}
                  >
                    {({ isSubmitting, errors, touched, values, setFieldValue }) => (
                      <Form className="space-y-6" noValidate>
                        {/* Top Section with Logo and Basic Info */}
                        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                          {/* Logo Section */}
                          <div className='border border-[#E3E3E3] rounded-lg bg-white w-full md:w-auto mb-4 md:mb-0'>
                            <div className='flex items-center gap-2'>
                            <div className="w-full md:w-[200px] h-[156px] bg-[#FEF3F2] rounded-lg rounded-r-none border-r border-[#E3E3E3] flex items-center justify-center overflow-hidden">
                              {organizationLogo ? (
                                <Image
                                  src={organizationLogo}
                                  alt="Organization logo"
                                  width={200}
                                  height={156}
                                  className="w-full h-full object-contain"
                                  unoptimized={true}
                                />
                              ) : (
                                <Image
                                  src={defaultLogo}
                                  alt="Default logo"
                                  width={150}
                                  height={150}
                                  className="w-[150px] object-contain"
                                />
                              )}
                            </div>
                            <button
                              type="button"
                              className="flex items-center text-[#FE0000] transition-colors font-medium text-[16px]"
                              onClick={() => document.getElementById('logo-upload')?.click()}
                            >
                              <Image src={uploadIcon} alt="Upload" width={20} height={20} className="w-5 h-5 min-w-5 min-h-5 mr-2" />
                              <span>{t('profile.change')}</span>
                            </button>
                            </div>
                            <input
                              type="file"
                              id="logo-upload"
                              className="hidden"
                              accept="image/png,image/jpeg,image/jpg,image/svg+xml"
                              onChange={handleLogoChange}
                            />
                          </div>

                          {/* Organization Info */}
                          <div className="space-y-5 w-full">
                            <div>
                              <label className="block text-sm font-normal text-[#444444] mb-1.5">
                                {t('profile.organizationName')} <span className="text-[#FE0000]">*</span>
                              </label>
                              <Field
                                type="text"
                                name="name"
                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                                  errors.name && touched.name ? 'border-red-500' : 'border-gray-200'
                                }`}
                                placeholder={t('profile.organizationName')}
                              />
                              <ErrorMessage
                                name="name"
                                component="div"
                                className="text-red-600 text-sm mt-1"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-normal text-[#444444] mb-1.5">
                                {t('profile.organizationUrl')}
                              </label>
                              <Field
                                type="text"
                                name="url"
                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                                  errors.url && touched.url ? 'border-red-500' : 'border-gray-200'
                                }`}
                                placeholder={t('profile.organizationUrl')}
                              />
                              <ErrorMessage
                                name="url"
                                component="div"
                                className="text-red-600 text-sm mt-1"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Head Office Details Section (moved here) */}
                        <div className='border border-[#E3E3E3] rounded-lg p-4 bg-white w-full mt-4'>
                          <h3 className="text-lg font-semibold mb-5 text-[#222222]">{t('profile.headOfficeDetails')}</h3>
                          <div className="space-y-5">
                            <div>
                              <label className="block text-sm font-normal text-[#444444] mb-1.5">
                                {t('profile.address')} <span className="text-[#FE0000]">*</span>
                              </label>
                              <Field
                                type="text"
                                name="address"
                                className={`w-full sm:w-auto px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${errors.address && touched.address ? 'border-red-500' : 'border-gray-200'}`}
                                placeholder={t('profile.address')}
                              />
                              <ErrorMessage
                                name="address"
                                component="div"
                                className="text-red-600 text-sm mt-1"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                              <div>
                                <label className="block text-sm font-normal text-[#444444] mb-1.5">
                                  {t('profile.city')} <span className="text-[#FE0000]">*</span>
                                </label>
                                <Field
                                  type="text"
                                  name="city"
                                  className={`w-full sm:w-auto px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${errors.city && touched.city ? 'border-red-500' : 'border-gray-200'}`}
                                  placeholder={t('profile.city')}
                                />
                                <ErrorMessage
                                  name="city"
                                  component="div"
                                  className="text-red-600 text-sm mt-1"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-normal text-[#444444] mb-1.5">
                                  {t('profile.state')} <span className="text-[#FE0000]">*</span>
                                </label>
                                <Field
                                  type="text"
                                  name="state"
                                  className={`w-full sm:w-auto px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${errors.state && touched.state ? 'border-red-500' : 'border-gray-200'}`}
                                  placeholder={t('profile.state')}
                                />
                                <ErrorMessage
                                  name="state"
                                  component="div"
                                  className="text-red-600 text-sm mt-1"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                              <div>
                                <label className="block text-sm font-normal text-[#444444] mb-1.5">
                                  {t('profile.country')} <span className="text-[#FE0000]">*</span>
                                </label>
                                <Field
                                  type="text"
                                  name="country"
                                  className={`w-full sm:w-auto px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${errors.country && touched.country ? 'border-red-500' : 'border-gray-200'}`}
                                  placeholder={t('profile.country')}
                                />
                                <ErrorMessage
                                  name="country"
                                  component="div"
                                  className="text-red-600 text-sm mt-1"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-normal text-[#444444] mb-1.5">
                                  {t('profile.zipCode')} <span className="text-[#FE0000]">*</span>
                                </label>
                                <Field
                                  type="text"
                                  name="pincode"
                                  className={`w-full sm:w-auto px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${errors.pincode && touched.pincode ? 'border-red-500' : 'border-gray-200'}`}
                                  placeholder={t('profile.zipCode')}
                                />
                                <ErrorMessage
                                  name="pincode"
                                  component="div"
                                  className="text-red-600 text-sm mt-1"
                                />
                              </div>
                            </div>
                          </div>
                          <div className="flex justify-end pt-6">
                            <button 
                              type="submit"
                              disabled={isSubmitting || isUpdating}
                              className="px-5 py-2.5 bg-[#EC1415] text-white rounded-lg hover:bg-red-600 transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isSubmitting || isUpdating ? t('profile.updating') : t('profile.update')}
                            </button>
                          </div>
                        </div>
                      </Form>
                    )}
                  </Formik>
                </div>
                </>
              )}

              {activeTab === 'password'  && (
                <div className='border border-[#E3E3E3] rounded-lg p-4 bg-white w-full max-w-md mr-auto'>
                  <h2 className="text-[18px] font-medium mb-6 text-[#222222]">{t('profile.changePassword')}</h2>
                  
                  <Formik
                    initialValues={changePasswordInitialValues}
                    validationSchema={getChangePasswordValidationSchema(t)}
                    onSubmit={handleChangePassword}
                  >
                    {({ isSubmitting, errors, touched }) => (
                      <Form className="space-y-6" noValidate>
                        {/* Current Password */}
                        <div>
                          <label className="block text-sm font-normal text-[#444444] mb-1.5">
                            {t('profile.currentPassword')} <span className="text-[#FE0000]">*</span>
                          </label>
                          <div className="relative">
                            <Field
                              type={showPassword.current ? 'text' : 'password'}
                              name="old_password"
                              className={`w-full px-4 py-3 border rounded-lg focus:outline-none pr-12 text-base ${
                                errors.old_password && touched.old_password
                                  ? "border-red-500 focus:border-red-500"
                                  : "border-gray-200 focus:border-gray-300"
                              }`}
                              placeholder={t('profile.currentPassword')}
                            />
                            <button
                              type="button"
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                              onClick={() => setShowPassword((prev) => ({ ...prev, current: !prev.current }))}
                              tabIndex={-1}
                            >
                              <EyeIcon visible={showPassword.current} />
                            </button>
                          </div>
                          <ErrorMessage
                            name="old_password"
                            component="div"
                            className="text-red-600 text-sm mt-1"
                          />
                        </div>

                        {/* New Password */}
                        <div>
                          <label className="block text-sm font-normal text-[#444444] mb-1.5">
                            {t('profile.newPassword')} <span className="text-[#FE0000]">*</span>
                          </label>
                          <div className="relative">
                            <Field
                              type={showPassword.new ? 'text' : 'password'}
                              name="newPassword"
                              className={`w-full px-4 py-3 border rounded-lg focus:outline-none pr-12 text-base ${
                                errors.newPassword && touched.newPassword
                                  ? "border-red-500 focus:border-red-500"
                                  : "border-gray-200 focus:border-gray-300"
                              }`}
                              placeholder={t('profile.newPassword')}
                            />
                            <button
                              type="button"
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                              onClick={() => setShowPassword((prev) => ({ ...prev, new: !prev.new }))}
                              tabIndex={-1}
                            >
                              <EyeIcon visible={showPassword.new} />
                            </button>
                          </div>
                          <ErrorMessage
                            name="newPassword"
                            component="div"
                            className="text-red-600 text-sm mt-1"
                          />
                        </div>

                        {/* Confirm New Password */}
                        <div>
                          <label className="block text-sm font-normal text-[#444444] mb-1.5">
                            {t('profile.confirmNewPassword')} <span className="text-[#FE0000]">*</span>
                          </label>
                          <div className="relative">
                            <Field
                              type={showPassword.confirm ? 'text' : 'password'}
                              name="confirmPassword"
                              className={`w-full px-4 py-3 border rounded-lg focus:outline-none pr-12 text-base ${
                                errors.confirmPassword && touched.confirmPassword
                                  ? "border-red-500 focus:border-red-500"
                                  : "border-gray-200 focus:border-gray-300"
                              }`}
                              placeholder={t('profile.confirmNewPassword')}
                            />
                            <button
                              type="button"
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                              onClick={() => setShowPassword((prev) => ({ ...prev, confirm: !prev.confirm }))}
                              tabIndex={-1}
                            >
                              <EyeIcon visible={showPassword.confirm} />
                            </button>
                          </div>
                          <ErrorMessage
                            name="confirmPassword"
                            component="div"
                            className="text-red-600 text-sm mt-1"
                          />
                        </div>

                        <div className="pt-4">
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full flex justify-center py-3 px-4 bg-[#EC1415] text-white rounded-lg hover:bg-red-600 transition-colors font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isSubmitting ? t('profile.updatingPassword') : t('profile.updatePassword')}
                          </button>
                        </div>
                      </Form>
                    )}
                  </Formik>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}