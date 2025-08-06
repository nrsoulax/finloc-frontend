"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { OTP_MESSAGES } from "./message";
import { AppThunkDispatch } from "@/store";
import actionsHandler from "@/store/actions/actionHandler";
import { useDispatch } from "react-redux";
import { SOMETHING_WENT_WRONG } from "@/constants/message";
import { handleApiResponse, setFormikFieldErrors } from "@/utils/apiErrorHandler";
import bgImage from '@/assets/images/icons/thumbnail_Lein-login.jpg';
import { useLanguage } from '@/contexts/useLanguage';


const OtpVerification = () => {
  const [otp, setOtp] = useState(["", "", "", "","",""]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch<AppThunkDispatch>();
  const { unAuthenticatedCall: verifyOtpMethod } = actionsHandler("verifyOtp");
  const { t } = useLanguage();

  const handleChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`otp-${index + 1}`);
        nextInput?.focus();
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const otpString = otp.join("");
    
    // Validate OTP length
    if (otpString.length !== 6) {
      toast.error(OTP_MESSAGES.OTP_INVALID_FORMAT);
      return;
    }
    setIsSubmitting(true);

    try {
      const response = await dispatch(verifyOtpMethod({
        payload: {
          otp: otpString
        },
        method: "post"
      }));

      const result = handleApiResponse(response);
      if (result.success) {
        const {otp_hash} = response.data;
        let headerMessage = '';
        if (response.headers && (response.headers['x-custom-message'] || response.headers['X-Custom-Message'])) {
          headerMessage = response.headers['x-custom-message'] || response.headers['X-Custom-Message'];
        }
        toast.success(headerMessage || 'OTP verified successfully.');
        localStorage.setItem("otp_hash", otp_hash);
        // Navigate to reset password page
        router.push("/reset-password");
      } else {
        // Handle different error responses
        if (result.fieldErrors) {
          toast.error(result.fieldErrors.otp)
        }
        if (result.error) {
          toast.error(result.error);
        }
      } 
    } catch (error: any) {
      toast.error(t(SOMETHING_WENT_WRONG));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative" style={{ backgroundImage: `url(${bgImage.src})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="w-full max-w-[460px] p-10 border border-[#E1E8F0] rounded-[25px] bg-white relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-[22px] font-medium text-gray-900 mb-2">Reset Password</h1>
          <p className="text-sm text-gray-500">Enter the OTP sent to entered email</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-between gap-3">
            {otp.map((digit, index) => (
            <input
                key={index}
                id={`otp-${index}`}
              type="text"
                maxLength={1}
                className="w-12 h-12 text-center text-xl font-medium border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300"
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace") {
                    if (otp[index] === "") {
                      if (index > 0) {
                        const newOtp = [...otp];
                        newOtp[index - 1] = "";
                        setOtp(newOtp);
                        document.getElementById(`otp-${index - 1}`)?.focus();
                        e.preventDefault();
                      }
                    }
                  }
                }}
              />
            ))}
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-3 bg-[#FF0000] text-white rounded-lg font-medium hover:bg-[#FF0000]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Verifying..." : "Verify OTP"}
          </button>

          <div className="text-center">
            <Link href="/login" className="text-[#FF0000] text-sm hover:text-[#FF0000]/90">
              Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OtpVerification; 