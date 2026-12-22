import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth.hook';

const Register = () => {
  const navigate = useNavigate();
  const { handleRegister } = useAuth();

  const [formData, setFormData] = useState({
    fullname: '',
    contact: '',
    email: '',
    password: '',
    isSeller: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === 'contact') {
      // Allow only numbers and max 10 digits
      const sanitized = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: sanitized }));
    } else if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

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

    if (!formData.fullname.trim()) {
      newErrors.fullname = 'Full name is required';
    } else if (formData.fullname.trim().length < 2) {
      newErrors.fullname = 'Full name must be at least 2 characters';
    }

    if (!formData.contact.trim()) {
      newErrors.contact = '10-digit contact number is required';
    } else if (formData.contact.length !== 10) {
      newErrors.contact = 'Enter a valid 10-digit Indian phone number';
    } else if (!/^[6-9]\d{9}$/.test(formData.contact)) {
      newErrors.contact = 'Number should start with 6, 7, 8, or 9';
    }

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
      await handleRegister({
        fullName: formData.fullname.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        contact: formData.contact.trim(),
        isSeller: formData.isSeller,
      });

      navigate('/');

      setSuccessMessage('Registration successful! Welcome to Fabruna.');
    } catch (err) {
      setServerError(err?.message || 'Something went wrong during registration.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleAuth = () => {
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="relative min-h-screen w-full bg-[#faf8f4] text-[#1c1b18] font-['Plus_Jakarta_Sans',sans-serif] flex flex-col lg:flex-row selection:bg-[#1c1b18] selection:text-[#faf8f4]">

      {/* ============================================================== */}
      {/* DESKTOP LEFT SIDE: Warm Editorial Model Showcase               */}
      {/* ============================================================== */}
      <section className="hidden lg:flex relative w-1/2 min-h-screen shrink-0 bg-[#e9e3d8] overflow-hidden flex-col justify-end p-10 xl:p-14">

        {/* Editorial Model Image */}
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          <img
            src="/fabruna_model_editorial.jpg"
            alt="Fabruna Women's Editorial Fashion Model"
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
            Join the exclusive movement of creators and brands redefining the modern fashion landscape.
          </p>
        </div>

      </section>

      {/* ============================================================== */}
      {/* RIGHT SIDE (OR FULL ON MOBILE): Registration Form              */}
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
              WELCOME TO FABRUNA
            </p>
            <h1 className="font-['Playfair_Display',Georgia,serif] text-[32px] sm:text-[38px] font-normal text-[#1c1b18] tracking-tight leading-tight">
              Elevate Your Style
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

            {/* 1. Full Name */}
            <div>
              <label
                htmlFor="fullname"
                className="block text-[10px] font-medium tracking-[0.16em] text-[#7a746c] uppercase mb-1.5"
              >
                Full Name
              </label>
              <input
                id="fullname"
                name="fullname"
                type="text"
                value={formData.fullname}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                className="w-full bg-transparent border-b border-[#ded9d0] pb-2.5 text-sm text-[#1c1b18] placeholder:text-[#a8a298] focus:border-[#1c1b18] focus:outline-none transition-colors"
              />
              {errors.fullname && (
                <p className="mt-1.5 text-[11px] text-[#b42318]">{errors.fullname}</p>
              )}
            </div>

            {/* 2. Contact Number (+91 Indian 10-digit number) */}
            <div>
              <label
                htmlFor="contact"
                className="block text-[10px] font-medium tracking-[0.16em] text-[#7a746c] uppercase mb-1.5"
              >
                Contact Number
              </label>
              <div className="flex items-center border-b border-[#ded9d0] focus-within:border-[#1c1b18] transition-colors pb-2.5">
                <span className="text-sm font-normal text-[#7a746c] mr-2 select-none shrink-0">
                  +91
                </span>
                <input
                  id="contact"
                  name="contact"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={formData.contact}
                  onChange={handleChange}
                  placeholder="98765 43210"
                  className="w-full bg-transparent text-sm text-[#1c1b18] placeholder:text-[#a8a298] focus:outline-none"
                />
              </div>
              {errors.contact && (
                <p className="mt-1.5 text-[11px] text-[#b42318]">{errors.contact}</p>
              )}
            </div>

            {/* 3. Email Address */}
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

            {/* 4. Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-[10px] font-medium tracking-[0.16em] text-[#7a746c] uppercase mb-1.5"
              >
                Password
              </label>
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

            {/* 5. Checkbox: Register as seller */}
            <div className="pt-1">
              <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                <input
                  id="isSeller"
                  name="isSeller"
                  type="checkbox"
                  checked={formData.isSeller}
                  onChange={handleChange}
                  className="w-3.5 h-3.5 rounded-none border border-[#d6d0c6] bg-white accent-[#1c1b18] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-[10px] font-medium tracking-[0.14em] text-[#7a746c] group-hover:text-[#1c1b18] uppercase transition-colors">
                  Register as seller
                </span>
              </label>
            </div>

            {/* 6. Sign Up Button */}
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
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <span>Sign Up</span>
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
            <button
              type="button"
              onClick={handleGoogleAuth}
              className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-[#f4f1eb] border border-[#e5e0d7] text-[#1c1b18] py-3 px-4 rounded-none transition-colors duration-200 text-xs font-medium tracking-wide cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* 7. Already have an account? Sign in */}
            <div className="text-center pt-1">
              <p className="text-xs text-[#7a746c] font-light">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-[#1c1b18] hover:text-[#6e6659] font-medium underline underline-offset-4 decoration-[#cfc9bf] hover:decoration-[#1c1b18] transition-colors ml-0.5"
                >
                  Sign in
                </Link>
              </p>
            </div>

          </form>

        </div>

      </section>

    </div>
  );
};

export default Register;
