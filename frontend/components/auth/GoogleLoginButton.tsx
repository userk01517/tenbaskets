"use client";

/**
 * GoogleLoginButton
 *
 * Renders the official Google Sign-In button using @react-oauth/google.
 * On success, sends the credential (ID token) to our backend for verification.
 *
 * Requirements:
 *  1. Wrap your app in <GoogleOAuthProvider clientId="..."> (done in layout.tsx)
 *  2. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local
 *
 * If NEXT_PUBLIC_GOOGLE_CLIENT_ID is empty, this component renders a setup notice
 * instead of an error, so the rest of the app continues to work.
 */

import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import axios from "axios";

interface GoogleLoginButtonProps {
  redirectTo?: string;
  label?: string;
}

export default function GoogleLoginButton({
  redirectTo = "/",
  label,
}: GoogleLoginButtonProps) {
  const { googleLogin } = useAuth();
  const router = useRouter();
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  // If not configured, show a helpful notice instead of crashing
  if (!clientId) {
    return (
      <div className="w-full text-center py-3 px-4 rounded-lg border border-dashed border-[#D4A574] bg-[#FDF6EC]">
        <p className="text-xs text-[#8B6F5E] leading-relaxed">
          Google Sign-In requires a{" "}
          <span className="font-medium text-[#2C1810]">NEXT_PUBLIC_GOOGLE_CLIENT_ID</span>
          {" "}in{" "}
          <code className="text-[#1A0F08]">.env.local</code>.
          <br />
          See README for setup instructions.
        </p>
      </div>
    );
  }

  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    const idToken = credentialResponse.credential;
    if (!idToken) {
      toast.error("Google did not return a credential. Please try again.");
      return;
    }

    try {
      await googleLogin(idToken);
      toast.success("Signed in with Google! 🎉");
      router.push(redirectTo);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message || "Google sign-in failed.";
        toast.error(msg);
      } else {
        toast.error("An unexpected error occurred.");
      }
    }
  };

  const handleError = () => {
    toast.error("Google sign-in was cancelled or failed. Please try again.");
  };

  return (
    <div className="w-full flex justify-center">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        text={label === "signup" ? "signup_with" : "signin_with"}
        shape="rectangular"
        theme="outline"
        size="large"
        width="100%"
      />
    </div>
  );
}
