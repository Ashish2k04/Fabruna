import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth.hook';
import ContinueWithGoogle from '../components/ContinueWithGoogle';

const Login = () => {
  const navigate = useNavigate();
  const { handleLogin } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear field-specific error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  // Form Validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    setServerError('');
    setSuccessMessage('');

    try {
      const user = await handleLogin({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      setSuccessMessage('Login successful! Redirecting...');
      
      if(user?.role === 'buyer'){
        navigate('/');
      }
      else if(user?.role === 'seller'){
        navigate('/seller/dashboard');
      }
      
    } catch (err) {
      setServerError(err?.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#faf8f4] text-[#1c1b18] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row selection:bg-[#1c1b18] selection:text-[#faf8f4]">

      {/* ============================================================== */}
      {/* DESKTOP LEFT SIDE: Warm Editorial Male Model Showcase          */}
      {/* ============================================================== */}
      <section className="hidden lg:flex relative w-1/2 min-h-screen shrink-0 bg-[#e9e3d8] overflow-hidden flex-col justify-end p-10 xl:p-14">

        {/* Editorial Model Image */}
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          <img
            src="/fabruna_model_male_editorial.jpg"
            alt="Fabruna Men's Editorial Fashion Model"
            className="w-full h-full object-cover object-center"
          />
          {/* Subtle bottom scrim for readable serif text */}
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
        </div>

        {/* Editorial Text at Bottom Left */}
        <div className="relative z-10 max-w-md">
          <h2 className="font-['Playfair_Display',Georgia,serif] text-4xl xl:text-[50px] font-normal text-white tracking-tight leading-[1.08]">
            Define your <br />
            <span className="italic">aesthetic.</span>
          </h2>
          <p className="text-xs sm:text-[13px] text-white/85 mt-3.5 font-light leading-relaxed max-w-xs">
            Step back into the world of curated aesthetics, exclusive collections, and cutting-edge fashion.
          </p>
        </div>

      </section>

      {/* ============================================================== */}
      {/* RIGHT SIDE (OR FULL ON MOBILE): Login Form                     */}
      {/* ============================================================== */}
      <section className="w-full lg:w-1/2 flex-1 flex flex-col justify-center items-center px-6 sm:px-12 lg:px-16 xl:px-20 py-12 lg:py-10 bg-[#faf8f4]">

        <div className="w-full max-w-[400px] mx-auto">

          {/* Mobile Brand Logo Header */}
          <div className="lg:hidden mb-8">
            <Link to="/" className="inline-block">
              <img
                src="/Fabruna-Logo.png"
                alt="Fabruna"
                className="h-9 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Header */}
          <div className="mb-8">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#9b8f7e] uppercase mb-2.5">
              WELCOME BACK
            </p>
            <h1 className="font-['Playfair_Display',Georgia,serif] text-[32px] sm:text-[38px] font-normal text-[#1c1b18] tracking-tight leading-tight">
              Access Your Account
            </h1>
          </div>

          {/* Feedback Alerts */}
          {serverError && (
            <div className="mb-5 p-3 bg-[#fdf2f2] border border-[#e6baba] text-[#8b2c2c] text-xs flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0 text-[#b42318]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{serverError}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3 bg-[#f3efe7] border border-[#d6cfc2] text-[#3a362f] text-xs flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0 text-[#1c1b18]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <span>{successMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* 1. Email Address */}
            <div>
              <label
                htmlFor="email"
                className="block text-[10px] font-medium tracking-[0.16em] text-[#7a746c] uppercase mb-1.5"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="hello@example.com"
                className="w-full bg-transparent border-b border-[#ded9d0] pb-2.5 text-sm text-[#1c1b18] placeholder:text-[#a8a298] focus:border-[#1c1b18] focus:outline-none transition-colors"
              />
              {errors.email && (
                <p className="mt-1.5 text-[11px] text-[#b42318]">{errors.email}</p>
              )}
            </div>

            {/* 2. Password with Forgot Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-[10px] font-medium tracking-[0.16em] text-[#7a746c] uppercase"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] text-[#7a746c] hover:text-[#1c1b18] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative flex items-center border-b border-[#ded9d0] focus-within:border-[#1c1b18] transition-colors pb-2.5">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-sm text-[#1c1b18] placeholder:text-[#a8a298] focus:outline-none tracking-wider pr-8"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-0 text-[#9c968d] hover:text-[#1c1b18] transition-colors focus:outline-none cursor-pointer"
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-[11px] text-[#b42318]">{errors.password}</p>
              )}
            </div>

            {/* 3. Log In Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#1c1b18] hover:bg-[#2d2b26] active:scale-[0.99] text-[#faf8f4] font-medium py-3.5 px-4 rounded-none transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-[#faf8f4]" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Logging in...</span>
                  </>
                ) : (
                  <span>Log In</span>
                )}
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center py-0.5">
              <div className="border-t border-[#ece7de] w-full" />
              <span className="bg-[#faf8f4] px-3 text-[10px] uppercase tracking-[0.18em] text-[#a8a298] shrink-0">
                or
              </span>
              <div className="border-t border-[#ece7de] w-full" />
            </div>

            {/* Google OAuth Button */}
            <ContinueWithGoogle />

            {/* Switch to Sign Up */}
            <div className="text-center pt-1">
              <p className="text-xs text-[#7a746c] font-light">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="text-[#1c1b18] hover:text-[#6e6659] font-medium underline underline-offset-4 decoration-[#cfc9bf] hover:decoration-[#1c1b18] transition-colors ml-0.5"
                >
                  Sign up
                </Link>
              </p>
            </div>

          </form>

        </div>

      </section>

    </div>
  );
};

export default Login;
