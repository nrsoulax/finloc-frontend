"use client";
import { useRouter } from 'next/navigation';
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from 'react-toastify';
import {  SOMETHING_WENT_WRONG } from "@/constants/message";
import Link from "next/link";
import { forgotPasswordValidationSchema } from './validation';
import actionsHandler from '@/store/actions/actionHandler';
import { useDispatch } from 'react-redux';
import { AppThunkDispatch } from '@/store';
import { handleApiResponse, setFormikFieldErrors } from '@/utils/apiErrorHandler';
import bgImage from '@/assets/images/icons/thumbnail_Lein-login.jpg';
import { useLanguage } from '@/contexts/useLanguage';

const ForgotPassword = () => {
  const router = useRouter();

  const initialValues = {
    email: "",
  };
  const dispatch = useDispatch<AppThunkDispatch>();
  const { unAuthenticatedCall: forgotPasswordMethod } = actionsHandler("forgotPassword");
  const { t } = useLanguage();
  const handleSubmit = async (values: typeof initialValues, { setSubmitting, setFieldError }: { setSubmitting: (isSubmitting: boolean) => void, setFieldError: (field: string, message: string) => void }) => {
    try {
      const response = await dispatch(forgotPasswordMethod({
        payload: {
          email: values.email
        },
        method: "post"
      }));

      const result = handleApiResponse(response);
      if (result.success) {
        let headerMessage = '';
        if (response.headers && (response.headers['x-custom-message'] || response.headers['X-Custom-Message'])) {
          headerMessage = response.headers['x-custom-message'] || response.headers['X-Custom-Message'];
        }
        toast.success(headerMessage || 'OTP sent successfully.');
        router.push('/otp-verification');
      } else {
        if (result.fieldErrors) {
          setFormikFieldErrors(setFieldError, result.fieldErrors);
          toast.error(result.fieldErrors.non_field_errors)
        }
        if (result.error) {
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
    <div className="min-h-screen flex items-center justify-center relative" style={{ backgroundImage: `url(${bgImage.src})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="w-full max-w-[460px] p-10 border border-[#E1E8F0] rounded-[25px] bg-white relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-[22px] font-medium text-gray-900 mb-2">Forgot Password</h1>
          <p className="text-sm text-gray-500">Enter your email address to reset your password</p>
        </div>

        <Formik
          initialValues={initialValues}
          validationSchema={forgotPasswordValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, isSubmitting, errors, touched }) => (
            <Form className="space-y-6" noValidate>
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm text-gray-600">
              Email
            </label>
                <Field
              type="email"
              id="email"
              name="email"
                  placeholder="Enter email id"
              className={`w-full px-4 py-3 rounded-lg border focus:outline-none ${
                    errors.email && touched.email
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-200 focus:border-gray-300"
              }`}
            />
                <ErrorMessage
                  name="email"
                  component="div"
                  className="text-red-600 text-sm"
                />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-[#FF0000] text-white rounded-lg font-medium hover:bg-[#FF0000]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
                {isSubmitting ? "Sending..." : "Submit"}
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

export default ForgotPassword; 