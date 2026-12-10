"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import axios from "axios";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const images = ["/register/r1.jpg", "/register/r2.jpg", "/register/r3.jpg"];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length]);

  const validate = () => {
    if (!email) return "Email is required.";
    if (!/\S+@\S+\.\S+/.test(email)) return "Enter a valid email.";
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setIsSubmitting(true);

    try {
      // Replace with your actual API endpoint
      await axios.post("/api/auth/forgot-password", { email });
      setIsSuccess(true);
      toast.success("Password reset link sent to your email!");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message || "Failed to send reset link.";
        toast.error(msg);
        setError(msg);
      } else {
        toast.error("An unexpected error occurred.");
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 lg:p-8" style={{ height: "100vh" }}>
      
      {/* Background Image Carousel */}
      <div className="absolute inset-0 z-0">
        {images.map((img, index) => (
          <div
            key={img}
            className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
            style={{
              opacity: currentImageIndex === index ? 1 : 0,
              backgroundImage: `url(${img})`,
              backgroundSize: "cover",
              backgroundPosition: "center"
            }}
          />
        ))}
        <div className="absolute inset-0 bg-[#12040A]/40" />
      </div>

      {/* Main Card Container */}
      <div 
        className="relative z-10 w-full max-w-5xl flex flex-col lg:flex-row rounded-3xl overflow-hidden"
        style={{ 
          boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          minHeight: "600px"
        }}
      >
        
        {/* Left - Forgot Password Form */}
        <div className="w-full lg:w-1/2 bg-[#2D0C19] p-8 lg:p-12 flex items-center justify-center">
          <div className="w-full max-w-sm">
            
            {!isSuccess ? (
              <>
                <h3 
                  className="text-3xl font-bold mb-2 text-center" 
                  style={{ 
                    color: "#FFF6F8", 
                    fontFamily: "var(--font-display), Georgia, serif" 
                  }}
                >
                  Forgot Password?
                </h3>
                <p className="text-sm text-center mb-8" style={{ color: "#C59BA8" }}>
                  No worries, we'll send you reset instructions
                </p>

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                      style={{
                        border: error ? "1px solid #ef4444" : "1px solid #64263E",
                        background: "#2D0C19",
                        color: "#FFF6F8"
                      }}
                      placeholder="Enter your email"
                    />
                    {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-6 font-semibold rounded-full text-sm transition-all hover:opacity-90 disabled:opacity-50"
                    style={{
                      background: "#12040A",
                      color: "#FFFFFF"
                    }}
                  >
                    {isSubmitting ? "Sending..." : "Reset Password"}
                  </button>
                </form>

                <div className="mt-8 text-center">
                  <Link 
                    href="/login" 
                    className="inline-flex items-center gap-2 text-sm font-medium hover:gap-3 transition-all group"
                    style={{ color: "#C59BA8" }}
                  >
                    <span className="transition-transform group-hover:-translate-x-1">←</span>
                    Back to Login
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="text-center">
                  {/* Success Icon */}
                  <div className="mb-6 flex justify-center">
                    <div 
                      className="w-20 h-20 rounded-full flex items-center justify-center"
                      style={{ background: "#34D399" }}
                    >
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                        <path 
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
                          stroke="white" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>

                  <h3 
                    className="text-3xl font-bold mb-2" 
                    style={{ 
                      color: "#FFF6F8", 
                      fontFamily: "var(--font-display), Georgia, serif" 
                    }}
                  >
                    Check your email
                  </h3>
                  <p className="text-sm mb-2" style={{ color: "#C59BA8" }}>
                    We've sent a password reset link to
                  </p>
                  <p className="text-sm font-semibold mb-8" style={{ color: "#FFF6F8" }}>
                    {email}
                  </p>

                  <p className="text-xs mb-8" style={{ color: "#C59BA8" }}>
                    Didn't receive the email?{" "}
                    <button
                      onClick={() => setIsSuccess(false)}
                      className="font-semibold hover:underline"
                      style={{ color: "#D15A7B" }}
                    >
                      Click to resend
                    </button>
                  </p>

                  <Link href="/login">
                    <button
                      className="w-full py-3 px-6 font-semibold rounded-full text-sm transition-all hover:opacity-90"
                      style={{
                        background: "#12040A",
                        color: "#FFFFFF"
                      }}
                    >
                      Back to Login
                    </button>
                  </Link>
                </div>
              </>
            )}

          </div>
        </div>

        {/* Right - Info Card */}
        <div 
          className="w-full lg:w-1/2 relative overflow-hidden flex items-center justify-center p-8 lg:p-12"
          style={{
            background: "linear-gradient(135deg, rgba(18, 4, 10, 0.95) 0%, rgba(18, 4, 10, 0.85) 100%)",
            backdropFilter: "blur(10px)"
          }}
        >
          <div className="text-center text-white max-w-md">
            <h3 
              className="text-4xl font-bold mb-3" 
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Need Help?
            </h3>
            <p className="text-sm mb-10 opacity-90 leading-relaxed">
              If you're having trouble resetting your password, please contact our support team at{" "}
              <span className="font-semibold">support@tenbaskets.com</span>
            </p>
            
            <div className="space-y-6 text-left">
              {/* Spam Folder */}
              <div className="flex items-start gap-4">
                <div 
                  className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(255, 255, 255, 0.1)" }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-base font-semibold mb-1">Check your spam folder</p>
                  <p className="text-sm opacity-80">Sometimes emails end up there</p>
                </div>
              </div>
              
              {/* Wait Time */}
              <div className="flex items-start gap-4">
                <div 
                  className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(255, 255, 255, 0.1)" }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-base font-semibold mb-1">Wait a few minutes</p>
                  <p className="text-sm opacity-80">Email delivery can take up to 5 minutes</p>
                </div>
              </div>
              
              {/* Link Expiry */}
              <div className="flex items-start gap-4">
                <div 
                  className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(255, 255, 255, 0.1)" }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-base font-semibold mb-1">Link expires in 1 hour</p>
                  <p className="text-sm opacity-80">Request a new one if it expires</p>
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-center mt-12">
              {images.map((_, index) => (
                <div
                  key={index}
                  className="h-1 rounded-full transition-all duration-500"
                  style={{
                    width: currentImageIndex === index ? "32px" : "8px",
                    background: currentImageIndex === index ? "#FFFFFF" : "rgba(255,255,255,0.3)"
                  }}
                />
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Back to Home */}
      <Link 
        href="/" 
        className="absolute top-8 left-8 inline-flex items-center gap-2 text-sm font-medium hover:gap-3 transition-all group z-20"
        style={{ color: "#FFFFFF" }}
      >
        <span className="transition-transform group-hover:-translate-x-1">←</span>
        Back to Home
      </Link>
    </div>
  );
}
