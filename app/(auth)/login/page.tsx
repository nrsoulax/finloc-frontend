"use client";

import React, { useState } from 'react';
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { toast } from 'react-toastify';
import EyeIcon from "@/components/common/EyeIcon"; 
import Link from "next/link";
import logoImage from '@/assets/logo.png';
import { useAuth } from '@/hooks/useAuth';
import { loginValidationSchema } from './validation';
import { useDispatch } from 'react-redux';
import { AppThunkDispatch } from '@/store';
import actionsHandler from '@/store/actions/actionHandler';
import { handleApiResponse, setFormikFieldErrors } from '@/utils/apiErrorHandler';
import { LOGIN_MESSAGES } from './message';
import { SOMETHING_WENT_WRONG } from '@/constants/message';
import bgImage from '@/assets/images/icons/thumbnail_Lein-login.jpg';
import { useLanguage } from '@/contexts/useLanguage';


const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login } = useAuth();
  const dispatch = useDispatch<AppThunkDispatch>();
  const { unAuthenticatedCall: loginMethod } = actionsHandler("login");
  const { t } = useLanguage();
  const initialValues = {
    email: "",
    password: "",
  };

  const handleSubmit = async (values: typeof initialValues, { setSubmitting, setFieldError }: { setSubmitting: (isSubmitting: boolean) => void, setFieldError: (field: string, message: string) => void }) => {
    try {
      const response = await dispatch(loginMethod({
        payload: {
          email: values.email,
          password: values.password
        },
        method: "post"
      }));

      const result = handleApiResponse(response);
      if (result.success) {
        const responseData = response.data;
        const { token, group, first_name, last_name, is_superuser, email, language } = responseData;
        toast.success(LOGIN_MESSAGES.LOGIN_SUCCESS);
        
        // Wait for login function to complete (including permissions fetch)
        await login({
          token,
          user: {
            name: `${first_name} ${last_name}`,
            email,
            language,
            is_superuser
          },
          role: group,
        });
        
        // Now redirect after login is complete
        router.push('/dashboard');
      } else {
        if (result.fieldErrors) {
          setFormikFieldErrors(setFieldError, result.fieldErrors);
          toast.error(result.fieldErrors.non_field_errors)
        }
        if (result.error) {
          toast.error(t(SOMETHING_WENT_WRONG));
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
          <Image
            src={logoImage}
            alt="Finloc"
            width={128}
            height={28}
            className="h-8 mx-auto"
            priority
          />
        </div>  

        <Formik
          initialValues={initialValues}
          validationSchema={loginValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, handleChange, handleBlur, isSubmitting, errors, touched }) => (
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
                  className={`w-full px-4 py-3 rounded-lg border focus:outline-none ${errors.email && touched.email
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

              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm text-gray-600">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Enter password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3 rounded-lg border focus:outline-none pr-12 ${errors.password && touched.password
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-200 focus:border-gray-300"
                      }`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                    onClick={() => setShowPassword((prev) => !prev)}
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>
                {errors.password && touched.password && (
                  <div className="text-red-600 text-sm">
                    {errors.password}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#FF0000] text-white rounded-lg font-medium hover:bg-[#FF0000]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Logging in..." : "Login"}
              </button>

              <div className="text-center">
                <Link
                  href="/forgot-password"
                  className="text-[#FF0000] text-sm hover:text-[#FF0000]/90"
                >
                  Forgot Password?
                </Link>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default Login;
