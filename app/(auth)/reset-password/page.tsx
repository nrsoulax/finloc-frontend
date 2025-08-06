"use client";
import { useEffect, useState } from 'react';
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from 'react-toastify';
import { resetPasswordValidationSchema } from './validation';
import { SOMETHING_WENT_WRONG } from '@/constants/message';
import { RESET_PASSWORD_MESSAGES } from './message';
import EyeIcon from '@/components/common/EyeIcon';
import { useDispatch } from 'react-redux';
import actionsHandler from '@/store/actions/actionHandler';
import { AppThunkDispatch } from '@/store';
import bgImage from '@/assets/images/icons/thumbnail_Lein-login.jpg';
import { useLanguage } from '@/contexts/useLanguage';

const ResetPassword = () => {
  
  
  const [otpHash, setOtpHash] = useState<string>("");
  const [showPassword, setShowPassword] = useState({
    new: false,
    confirm: false,
  });
  const router = useRouter();

  const initialValues = {
    newPassword: '',
    confirmPassword: '',
  };
  const dispatch = useDispatch<AppThunkDispatch>();
  const { unAuthenticatedCall: resetPasswordMethod } = actionsHandler("resetPassword");
  const { t } = useLanguage();

  useEffect(() => {
    const storedOtpHash = localStorage.getItem('otp_hash');
    if (storedOtpHash) {
      setOtpHash(storedOtpHash);
    } else {
      // If no email found, redirect back to forgot password
      toast.error(t(SOMETHING_WENT_WRONG));
      router.push('/forgot-password');
    }
  }, [router]);

  const handleSubmit = async (values: typeof initialValues, { setSubmitting }: { setSubmitting: (isSubmitting: boolean) => void }) => {
    // Check if passwords match
    if (values.newPassword !== values.confirmPassword) {
      toast.error(RESET_PASSWORD_MESSAGES.PASSWORDS_MISMATCH);
      setSubmitting(false);
      return;
    }

    if (!otpHash) {
      toast.error(t(SOMETHING_WENT_WRONG));
      router.push('/forgot-password');
      return;
    }

    try {
      const response = await dispatch(resetPasswordMethod({
        payload: {
          new_password: values.newPassword,
          confirm_password: values.confirmPassword,
          otp_hash: otpHash
        },
        method: "post"
      }));

      if (response?.status === 200 && response?.data) {
        // Success message
        toast.success(response.data.message);
        
        
        localStorage.removeItem('otp_hash');
        
        // Navigate to login page
        router.push('/login');
      } else {
        // Handle different error responses
        const errorMessage = response.message;
        toast.error(errorMessage);
      }
    } catch (error: any) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setSubmitting(false); 
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative" style={{ backgroundImage: `url(${bgImage.src})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="w-full max-w-[460px] p-10 border border-[#E1E8F0] rounded-[25px] bg-white relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-[22px] font-medium text-gray-900 mb-2">Reset Password</h1>
          <p className="text-sm text-gray-500">Create your new password</p>
        </div>
        
        <Formik
          initialValues={initialValues}
          validationSchema={resetPasswordValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, handleChange, handleBlur, isSubmitting, errors, touched }) => (
            <Form className="space-y-6" noValidate>
              <div className="space-y-2">
                <label htmlFor="newPassword" className="block text-sm text-gray-600">
                  Enter New Password <span className="text-[#FF0000]">*</span>
                </label>
                <div className="relative">
                  <Field
                    type={showPassword.new ? "text" : "password"}
                    id="newPassword"
                    name="newPassword"
                    placeholder="Enter new password"
                    className={`w-full px-4 py-3 rounded-lg border focus:outline-none pr-10 ${
                      errors.newPassword && touched.newPassword
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-200 focus:border-gray-300"
                    }`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                    onClick={() => setShowPassword((prev) => ({ ...prev, new: !prev.new }))}
                    tabIndex={-1}
                    aria-label={showPassword.new ? "Hide password" : "Show password"}
                  >
                    <EyeIcon visible={showPassword.new} />
                  </button>
                </div>
                <ErrorMessage
                  name="newPassword"
                  component="div"
                  className="text-red-600 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="block text-sm text-gray-600">
                  Re-Enter New Password <span className="text-[#FF0000]">*</span>
                </label>
                <div className="relative">
                  <Field
                    type={showPassword.confirm ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="Re-enter new password"
                    className={`w-full px-4 py-3 rounded-lg border focus:outline-none pr-10 ${
                      errors.confirmPassword && touched.confirmPassword
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-200 focus:border-gray-300"
                    }`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                    onClick={() => setShowPassword((prev) => ({ ...prev, confirm: !prev.confirm }))}
                    tabIndex={-1}
                    aria-label={showPassword.confirm ? "Hide password" : "Show password"}
                  >
                    <EyeIcon visible={showPassword.confirm} />
                  </button>
                </div>
                <ErrorMessage
                  name="confirmPassword"
                  component="div"
                  className="text-red-600 text-sm"
                />
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full py-3 bg-[#FF0000] text-white rounded-lg font-medium hover:bg-[#FF0000]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Updating Password...' : 'Submit'}
              </button>

              <div className="text-center">
                <Link href="/login" className="text-[#FF0000] text-sm hover:text-[#FF0000]/90">
                  Back to Login
                </Link>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default ResetPassword; 