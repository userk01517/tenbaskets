"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import axios from "axios";

interface RegisterFormState {
  full_name: string;
  email: string;
  password: string;
}

type FormErrors = Partial<Record<keyof RegisterFormState | "login_email" | "login_password", string>>;

export default function AuthPage() {
  const { login, register, isAuthenticated } = useAuth();
  const router = useRouter();

  const [isSignUp, setIsSignUp] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState<RegisterFormState>({
    full_name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const images = ["/register/r1.jpg", "/register/r2.jpg", "/register/r3.jpg"];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length]);

  if (isAuthenticated) {
    router.replace("/");
    return null;
  }

  const validateLogin = () => {
    const errs: FormErrors = {};
    if (!loginForm.email) errs.login_email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(loginForm.email)) errs.login_email = "Enter a valid email.";
    if (!loginForm.password) errs.login_password = "Password is required.";
    return errs;
  };

  const validateRegister = () => {
    const errs: FormErrors = {};
    if (!registerForm.full_name.trim()) errs.full_name = "Full name is required.";
    if (!registerForm.email) errs.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(registerForm.email)) errs.email = "Enter a valid email.";
    if (!registerForm.password) errs.password = "Password is required.";
    else if (registerForm.password.length < 8) errs.password = "Password must be at least 8 characters.";
    return errs;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateLogin();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setIsSubmitting(true);

    try {
      await login({ email: loginForm.email, password: loginForm.password });
      toast.success("Welcome back!");
      router.push("/");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message || "Login failed.";
        toast.error(msg);
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateRegister();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setIsSubmitting(true);

    try {
      const nameParts = registerForm.full_name.trim().split(' ');
      const first_name = nameParts[0] || '';
      const last_name = nameParts.slice(1).join(' ') || nameParts[0];
      
      await register({
        username: registerForm.email.split('@')[0],
        email: registerForm.email,
        first_name,
        last_name,
        password: registerForm.password,
        password_confirm: registerForm.password,
      });
      toast.success("Account created! Welcome to TenBaskets 🧁");
      router.push("/");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        toast.error(data?.message || "Registration failed.");
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setErrors({});
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4" style={{ height: "100vh" }}>
      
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
        className="relative z-10 w-full max-w-5xl rounded-3xl overflow-hidden"
        style={{ 
          boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          height: "600px"
        }}
      >
        <div 
          className="flex h-full transition-transform duration-700 ease-in-out"
          style={{
            width: "200%",
            transform: isSignUp ? "translateX(-50%)" : "translateX(0)",
          }}
        >
          
          {/* Login Panel */}
          <div className="w-1/2 flex h-full">
            <div className="w-full lg:w-1/2 bg-[#2D0C19] p-8 lg:p-12 flex items-center justify-center">
              <div className="w-full max-w-sm">
                <h3 className="text-3xl font-bold mb-2 text-center" style={{ color: "#FFF6F8", fontFamily: "var(--font-display), Georgia, serif" }}>
                  Login
                </h3>
                <p className="text-sm text-center mb-8" style={{ color: "#C59BA8" }}>
                  Or use your email address
                </p>

                <form onSubmit={handleLogin} noValidate className="space-y-5">
                  <div>
                    <input
                      type="email"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                      className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                      style={{
                        border: errors.login_email ? "1px solid #ef4444" : "1px solid #64263E",
                        background: "#2D0C19",
                        color: "#FFF6F8"
                      }}
                      placeholder="Email"
                    />
                    {errors.login_email && <p className="mt-1.5 text-xs text-red-600">{errors.login_email}</p>}
                  </div>

                  <div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={loginForm.password}
                        onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                        className="w-full px-4 py-3 rounded-lg text-sm outline-none pr-10"
                        style={{
                          border: errors.login_password ? "1px solid #ef4444" : "1px solid #64263E",
                          background: "#2D0C19",
                          color: "#FFF6F8"
                        }}
                        placeholder="Password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-lg"
                        style={{ color: "#C59BA8" }}
                      >
                        {showPassword ? "👁️" : "👁️‍🗨️"}
                      </button>
                    </div>
                    {errors.login_password && <p className="mt-1.5 text-xs text-red-600">{errors.login_password}</p>}
                  </div>

                  <div className="text-center">
                    <Link href="/forgot-password" className="text-xs hover:underline" style={{ color: "#C59BA8" }}>
                      Forgot password?
                    </Link>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-6 font-semibold rounded-full text-sm transition-all hover:opacity-90 disabled:opacity-50"
                    style={{ background: "#12040A", color: "#FFFFFF" }}
                  >
                    {isSubmitting ? "Signing in..." : "LOGIN"}
                  </button>
                </form>

                <div className="my-6 flex items-center gap-3">
                  <div className="flex-1 h-px" style={{ background: "#4B1A2F" }} />
                  <span className="text-xs" style={{ color: "#C59BA8" }}>or</span>
                  <div className="flex-1 h-px" style={{ background: "#4B1A2F" }} />
                </div>

                <button type="button" className="w-full py-3 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-3 hover:bg-[#4B1A2F]"
                  style={{ background: "#2D0C19", border: "1px solid #64263E", color: "#FFF6F8" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>
              </div>
            </div>

            <div className="hidden lg:flex w-1/2 items-center justify-center p-8"
              style={{ background: "#1A0710" }}>
              <div className="text-center max-w-sm" style={{ color: "#FFF6F8" }}>
                <h3 className="text-3xl font-bold mb-4" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>
                  Hello there
                </h3>
                <p className="text-sm mb-8" style={{ color: "#C59BA8" }}>
                  Enter your personal details and start your journey with us.
                </p>
                <button onClick={toggleMode} className="py-3 px-8 font-semibold rounded-full text-sm transition-all hover:bg-[#12040A] hover:text-white"
                  style={{ background: "transparent", color: "#FFF6F8", border: "2px solid #4B1A2F" }}>
                  SIGN UP
                </button>
                <div className="flex gap-2 justify-center mt-12">
                  {images.map((_, index) => (
                    <div key={index} className="h-1 rounded-full transition-all duration-500"
                      style={{ width: currentImageIndex === index ? "32px" : "8px", background: currentImageIndex === index ? "#12040A" : "rgba(18, 4, 10, 0.3)" }} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sign Up Panel */}
          <div className="w-1/2 flex h-full">
            <div className="hidden lg:flex w-1/2 items-center justify-center p-8"
              style={{ background: "#1A0710" }}>
              <div className="text-center max-w-sm" style={{ color: "#FFF6F8" }}>
                <h3 className="text-3xl font-bold mb-4" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>
                  Welcome back
                </h3>
                <p className="text-sm mb-8" style={{ color: "#C59BA8" }}>
                  Sign in to access your account and explore all features.
                </p>
                <button onClick={toggleMode} className="py-3 px-8 font-semibold rounded-full text-sm transition-all hover:bg-[#12040A] hover:text-white"
                  style={{ background: "transparent", color: "#FFF6F8", border: "2px solid #4B1A2F" }}>
                  LOGIN
                </button>
                <div className="flex gap-2 justify-center mt-12">
                  {images.map((_, index) => (
                    <div key={index} className="h-1 rounded-full transition-all duration-500"
                      style={{ width: currentImageIndex === index ? "32px" : "8px", background: currentImageIndex === index ? "#12040A" : "rgba(18, 4, 10, 0.3)" }} />
                  ))}
                </div>
              </div>
            </div>

            <div className="w-full lg:w-1/2 bg-[#2D0C19] p-8 lg:p-12 flex items-center justify-center">
              <div className="w-full max-w-sm">
                <h3 className="text-3xl font-bold mb-2 text-center" style={{ color: "#FFF6F8", fontFamily: "var(--font-display), Georgia, serif" }}>
                  Sign Up
                </h3>
                <p className="text-sm text-center mb-8" style={{ color: "#C59BA8" }}>
                  Or use your email address
                </p>

                <form onSubmit={handleRegister} noValidate className="space-y-4">
                  <div>
                    <input type="text" value={registerForm.full_name}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, full_name: e.target.value }))}
                      className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                      style={{ border: errors.full_name ? "1px solid #ef4444" : "1px solid #64263E", background: "#2D0C19", color: "#FFF6F8" }}
                      placeholder="Full name" />
                    {errors.full_name && <p className="mt-1.5 text-xs text-red-600">{errors.full_name}</p>}
                  </div>

                  <div>
                    <input type="email" value={registerForm.email}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))}
                      className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                      style={{ border: errors.email ? "1px solid #ef4444" : "1px solid #64263E", background: "#2D0C19", color: "#FFF6F8" }}
                      placeholder="Email address" />
                    {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
                  </div>

                  <div>
                    <div className="relative">
                      <input type={showPassword ? "text" : "password"} value={registerForm.password}
                        onChange={(e) => setRegisterForm((f) => ({ ...f, password: e.target.value }))}
                        className="w-full px-4 py-3 rounded-lg text-sm outline-none pr-10"
                        style={{ border: errors.password ? "1px solid #ef4444" : "1px solid #64263E", background: "#2D0C19", color: "#FFF6F8" }}
                        placeholder="Password" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-lg" style={{ color: "#C59BA8" }}>
                        {showPassword ? "👁️" : "👁️‍🗨️"}
                      </button>
                    </div>
                    {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>}
                  </div>

                  <button type="submit" disabled={isSubmitting}
                    className="w-full py-3 px-6 font-semibold rounded-full text-sm transition-all hover:opacity-90 disabled:opacity-50 mt-2"
                    style={{ background: "#12040A", color: "#FFFFFF" }}>
                    {isSubmitting ? "Creating account..." : "SIGN UP"}
                  </button>
                </form>

                <div className="my-6 flex items-center gap-3">
                  <div className="flex-1 h-px" style={{ background: "#4B1A2F" }} />
                  <span className="text-xs" style={{ color: "#C59BA8" }}>or</span>
                  <div className="flex-1 h-px" style={{ background: "#4B1A2F" }} />
                </div>

                <button type="button" className="w-full py-3 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-3 hover:bg-[#4B1A2F]"
                  style={{ background: "#2D0C19", border: "1px solid #64263E", color: "#FFF6F8" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Back to Home */}
      <Link href="/" className="absolute top-8 left-8 inline-flex items-center gap-2 text-sm font-medium hover:gap-3 transition-all group z-20"
        style={{ color: "#FFFFFF" }}>
        <span className="transition-transform group-hover:-translate-x-1">←</span>
        Back to Home
      </Link>
    </div>
  );
}
