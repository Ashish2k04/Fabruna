import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useProduct } from '../hooks/useProduct.hook';

const MAX_IMAGES = 5;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const CURRENCIES = [
  { code: 'INR', label: 'INR — Indian Rupee' },
  { code: 'USD', label: 'USD — US Dollar' },
  { code: 'EUR', label: 'EUR — Euro' },
  { code: 'GBP', label: 'GBP — British Pound' },
  { code: 'JPY', label: 'JPY — Japanese Yen' },
];

const INITIAL_FORM = {
  title: '',
  description: '',
  priceAmount: '',
  priceCurrency: 'INR',
};

const CreateProduct = () => {
  const navigate = useNavigate();
  const { handleCreateProduct } = useProduct();

  const [form, setForm] = useState(INITIAL_FORM);
  const [images, setImages] = useState([]); // Array<{ id, file, preview }>
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const fileInputRef = useRef(null);
  const imagesRef = useRef(images);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  // Revoke any remaining object URLs on unmount
  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.preview));
    };
  }, []);

  const validateField = (name, value) => {
    switch (name) {
      case 'title': {
        const trimmed = value.trim();
        if (!trimmed) return 'Product title is required';
        if (trimmed.length < 3) return 'Title must be at least 3 characters';
        if (trimmed.length > 120) return 'Title cannot exceed 120 characters';
        return undefined;
      }
      case 'description': {
        const trimmed = value.trim();
        if (!trimmed) return 'Product description is required';
        if (trimmed.length < 10) return 'Description must be at least 10 characters';
        if (trimmed.length > 1000) return 'Description cannot exceed 1000 characters';
        return undefined;
      }
      case 'priceAmount': {
        const raw = String(value).trim();
        if (!raw) return 'Price amount is required';
        const num = Number(raw);
        if (Number.isNaN(num) || !Number.isFinite(num)) {
          return 'Please enter a valid number';
        }
        if (num <= 0) return 'Price must be greater than 0';
        if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
          return 'Price can have at most 2 decimal places';
        }
        return undefined;
      }
      case 'priceCurrency': {
        const validCodes = CURRENCIES.map((c) => c.code);
        if (!value || !validCodes.includes(value)) {
          return 'Please select a valid currency';
        }
        return undefined;
      }
      default:
        return undefined;
    }
  };

  const validateImages = (imageList) => {
    if (imageList.length === 0) {
      return 'Please upload at least 1 product image';
    }
    if (imageList.length > MAX_IMAGES) {
      return `You can upload a maximum of ${MAX_IMAGES} images`;
    }
    return undefined;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (serverError) setServerError('');

    if (touched[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, form[name]),
    }));
  };

  const processFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    if (serverError) setServerError('');
    setTouched((prev) => ({ ...prev, images: true }));

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setErrors((prev) => ({
        ...prev,
        images: `Maximum of ${MAX_IMAGES} images reached. Remove an image to add another.`,
      }));
      return;
    }

    const validEntries = [];
    const issueMessages = [];

    for (const file of incoming) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        issueMessages.push(`"${file.name}" is not a supported image format.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        issueMessages.push(`"${file.name}" exceeds the 5MB size limit.`);
        continue;
      }
      if (validEntries.length >= remainingSlots) {
        issueMessages.push(`Only ${MAX_IMAGES} images are allowed. Extra files were skipped.`);
        break;
      }
      validEntries.push({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        preview: URL.createObjectURL(file),
      });
    }

    const nextImages = [...images, ...validEntries];
    setImages(nextImages);

    if (issueMessages.length > 0) {
      setErrors((prev) => ({ ...prev, images: issueMessages[0] }));
    } else {
      setErrors((prev) => ({ ...prev, images: validateImages(nextImages) }));
    }
  };

  const handleFileInputChange = (e) => {
    processFiles(e.target.files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (images.length < MAX_IMAGES && !isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const handleRemoveImage = (id) => {
    const target = images.find((img) => img.id === id);
    if (target) {
      URL.revokeObjectURL(target.preview);
    }
    const nextImages = images.filter((img) => img.id !== id);
    setImages(nextImages);
    if (serverError) setServerError('');

    if (touched.images) {
      setErrors((prev) => ({ ...prev, images: validateImages(nextImages) }));
    } else {
      setErrors((prev) => ({ ...prev, images: undefined }));
    }
  };

  const handleReset = () => {
    images.forEach((img) => URL.revokeObjectURL(img.preview));
    setForm(INITIAL_FORM);
    setImages([]);
    setErrors({});
    setTouched({});
    setServerError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextTouched = {
      title: true,
      description: true,
      priceAmount: true,
      priceCurrency: true,
      images: true,
    };
    setTouched(nextTouched);

    const nextErrors = {
      title: validateField('title', form.title),
      description: validateField('description', form.description),
      priceAmount: validateField('priceAmount', form.priceAmount),
      priceCurrency: validateField('priceCurrency', form.priceCurrency),
      images: validateImages(images),
    };
    setErrors(nextErrors);

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setServerError('');
      const firstErrorField = ['title', 'description', 'priceAmount', 'priceCurrency'].find(
        (field) => nextErrors[field]
      );
      if (firstErrorField) {
        const el = document.getElementById(firstErrorField);
        if (el) el.focus();
      }
      return;
    }

    const formData = new FormData();
    formData.append('title', form.title.trim());
    formData.append('description', form.description.trim());
    formData.append('priceAmount', String(form.priceAmount).trim());
    formData.append('priceCurrency', form.priceCurrency);
    images.forEach((img) => {
      formData.append('image', img.file);
    });

    setIsSubmitting(true);
    setServerError('');

    try {
      await handleCreateProduct(formData);
      navigate('/dashboard');
    } catch (err) {
      const apiError = err?.response?.data;
      setServerError(
        apiError?.errors?.[0]?.msg ||
          apiError?.message ||
          err?.message ||
          'Failed to create product. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getUnderlineClasses = (fieldName) =>
    touched[fieldName] && errors[fieldName]
      ? 'border-red-500/80 focus:border-red-400'
      : 'border-zinc-800 hover:border-zinc-600 focus:border-[#facc15]';

  const isMaxImagesReached = images.length >= MAX_IMAGES;

  return (
    <main className="relative min-h-screen w-full bg-[#0a0a0c] text-white font-['Plus_Jakarta_Sans',sans-serif] selection:bg-[#facc15] selection:text-black">
      <div className="w-full max-w-5xl mx-auto px-6 sm:px-10 lg:px-12 py-12 sm:py-16">
        {/* Header */}
        <header className="pb-8 border-b border-zinc-800 mb-10">
          <p className="text-[11px] sm:text-xs font-bold tracking-[0.2em] text-[#facc15] uppercase mb-2">
            Seller Studio
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-white tracking-tight leading-tight">
            Create Your <span className="text-[#facc15]">Product.</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 font-light leading-relaxed">
            Provide product details and upload up to {MAX_IMAGES} images to prepare your listing.
          </p>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* Left Column – Product Details */}
            <section className="lg:col-span-7 space-y-7">
              {/* Title */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="title" className="block text-xs font-medium text-zinc-400">
                    Title
                  </label>
                  <span className="text-[11px] text-zinc-500 tabular-nums">
                    {form.title.length} / 120
                  </span>
                </div>
                <input
                  id="title"
                  name="title"
                  type="text"
                  maxLength={120}
                  value={form.title}
                  onChange={handleChange}
                  onBlur={() => handleBlur('title')}
                  placeholder="e.g., Oversized Wool Overcoat"
                  className={`w-full bg-transparent border-b pb-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-colors ${getUnderlineClasses('title')}`}
                  aria-invalid={Boolean(touched.title && errors.title)}
                  aria-describedby={touched.title && errors.title ? 'title-error' : undefined}
                />
                {touched.title && errors.title && (
                  <p id="title-error" role="alert" className="mt-1.5 text-[11px] text-red-400">
                    {errors.title}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="description" className="block text-xs font-medium text-zinc-400">
                    Description
                  </label>
                  <span className="text-[11px] text-zinc-500 tabular-nums">
                    {form.description.length} / 1000
                  </span>
                </div>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  maxLength={1000}
                  value={form.description}
                  onChange={handleChange}
                  onBlur={() => handleBlur('description')}
                  placeholder="Describe materials, sizing, fit, and care details..."
                  className={`w-full bg-transparent border-b pb-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-colors resize-y min-h-30 leading-relaxed ${getUnderlineClasses('description')}`}
                  aria-invalid={Boolean(touched.description && errors.description)}
                  aria-describedby={
                    touched.description && errors.description ? 'description-error' : undefined
                  }
                />
                {touched.description && errors.description && (
                  <p id="description-error" role="alert" className="mt-1.5 text-[11px] text-red-400">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Pricing Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
                {/* Price Amount */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="priceAmount"
                    className="block text-xs font-medium text-zinc-400 mb-1.5"
                  >
                    Price Amount
                  </label>
                  <input
                    id="priceAmount"
                    name="priceAmount"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    value={form.priceAmount}
                    onChange={handleChange}
                    onBlur={() => handleBlur('priceAmount')}
                    placeholder="0.00"
                    className={`w-full bg-transparent border-b pb-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-colors tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${getUnderlineClasses('priceAmount')}`}
                    aria-invalid={Boolean(touched.priceAmount && errors.priceAmount)}
                    aria-describedby={
                      touched.priceAmount && errors.priceAmount ? 'priceAmount-error' : undefined
                    }
                  />
                  {touched.priceAmount && errors.priceAmount && (
                    <p
                      id="priceAmount-error"
                      role="alert"
                      className="mt-1.5 text-[11px] text-red-400"
                    >
                      {errors.priceAmount}
                    </p>
                  )}
                </div>

                {/* Price Currency */}
                <div className="sm:col-span-1">
                  <label
                    htmlFor="priceCurrency"
                    className="block text-xs font-medium text-zinc-400 mb-1.5"
                  >
                    Currency
                  </label>
                  <div className="relative">
                    <select
                      id="priceCurrency"
                      name="priceCurrency"
                      value={form.priceCurrency}
                      onChange={handleChange}
                      onBlur={() => handleBlur('priceCurrency')}
                      className={`w-full bg-[#0a0a0c] border-b pb-2.5 pr-7 text-sm text-white focus:outline-none transition-colors appearance-none cursor-pointer ${getUnderlineClasses('priceCurrency')}`}
                      aria-invalid={Boolean(touched.priceCurrency && errors.priceCurrency)}
                      aria-describedby={
                        touched.priceCurrency && errors.priceCurrency
                          ? 'priceCurrency-error'
                          : undefined
                      }
                    >
                      {CURRENCIES.map((currency) => (
                        <option
                          key={currency.code}
                          value={currency.code}
                          className="bg-[#0a0a0c] text-white"
                        >
                          {currency.code}
                        </option>
                      ))}
                    </select>
                    <svg
                      aria-hidden="true"
                      className="pointer-events-none absolute right-0 top-1/2 translate-y-[-65%] w-4 h-4 text-zinc-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                  {touched.priceCurrency && errors.priceCurrency && (
                    <p
                      id="priceCurrency-error"
                      role="alert"
                      className="mt-1.5 text-[11px] text-red-400"
                    >
                      {errors.priceCurrency}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Right Column – Product Images */}
            <section className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="product-images"
                  className="block text-xs font-medium text-zinc-400"
                >
                  Images
                </label>
                <span className="text-[11px] text-zinc-500 tabular-nums">
                  {images.length} / {MAX_IMAGES}
                </span>
              </div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                id="product-images"
                name="images"
                type="file"
                multiple
                accept={ALLOWED_IMAGE_TYPES.join(',')}
                onChange={handleFileInputChange}
                disabled={isMaxImagesReached}
                className="sr-only"
                aria-invalid={Boolean(errors.images)}
                aria-describedby={errors.images ? 'images-error' : undefined}
              />

              {/* Dropzone */}
              <div
                role="button"
                tabIndex={isMaxImagesReached ? -1 : 0}
                onClick={() => {
                  if (!isMaxImagesReached && fileInputRef.current) {
                    fileInputRef.current.click();
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !isMaxImagesReached) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                aria-disabled={isMaxImagesReached}
                className={`border border-dashed rounded-sm px-6 py-10 text-center transition-colors duration-200 focus:outline-none focus-visible:border-[#facc15] ${
                  isMaxImagesReached
                    ? 'border-zinc-800/60 opacity-50 cursor-not-allowed'
                    : isDragging
                      ? 'border-[#facc15] bg-[#facc15]/5 cursor-pointer'
                      : errors.images
                        ? 'border-red-500/70 hover:border-red-400 cursor-pointer'
                        : 'border-zinc-800 hover:border-[#facc15]/70 cursor-pointer'
                }`}
              >
                <svg
                  aria-hidden="true"
                  className={`w-6 h-6 mx-auto mb-3 transition-colors ${
                    isDragging ? 'text-[#facc15]' : 'text-zinc-500'
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 15V4m0 0L8 8m4-4l4 4"
                  />
                </svg>
                <p className="text-sm font-medium text-white mb-1">
                  {isMaxImagesReached
                    ? `Maximum of ${MAX_IMAGES} images reached`
                    : 'Click to upload or drag & drop'}
                </p>
                <p className="text-[11px] text-zinc-500 font-light">
                  JPG, PNG, WEBP, or GIF · Max 5MB each
                </p>
              </div>

              {errors.images && (
                <p id="images-error" role="alert" className="text-[11px] text-red-400">
                  {errors.images}
                </p>
              )}

              {/* Preview Grid */}
              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-3 pt-1">
                  {images.map((img, index) => (
                    <div
                      key={img.id}
                      className="group relative aspect-square border border-zinc-800 rounded-sm bg-zinc-950 overflow-hidden"
                    >
                      <img
                        src={img.preview}
                        alt={`Product preview ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {index === 0 && (
                        <span className="absolute bottom-1.5 left-1.5 bg-[#facc15] text-black text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm">
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(img.id)}
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute top-1.5 right-1.5 w-6 h-6 flex items-center justify-center rounded-sm bg-[#0a0a0c]/90 border border-zinc-700 text-zinc-300 hover:border-[#facc15] hover:text-[#facc15] transition-colors cursor-pointer focus:outline-none focus-visible:border-[#facc15]"
                      >
                        <svg
                          aria-hidden="true"
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-zinc-500 font-light leading-relaxed">
                The first uploaded image is used as the primary product cover.
              </p>
            </section>
          </div>

          {/* Server Error Feedback */}
          {serverError && (
            <div
              role="alert"
              className="p-3 bg-red-950/50 border border-red-800/60 rounded-sm text-red-300 text-xs flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2">
                <svg
                  aria-hidden="true"
                  className="w-4 h-4 shrink-0 text-red-400 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="leading-relaxed">{serverError}</span>
              </div>
              <button
                type="button"
                onClick={() => setServerError('')}
                aria-label="Dismiss error"
                className="text-red-300/70 hover:text-red-200 transition-colors shrink-0 cursor-pointer focus:outline-none"
              >
                <svg
                  aria-hidden="true"
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="pt-8 border-t border-zinc-800 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4">
            <button
              type="button"
              onClick={handleReset}
              disabled={isSubmitting}
              className="py-3.5 px-8 border border-zinc-800 hover:border-zinc-600 bg-transparent rounded-sm text-sm font-medium uppercase tracking-wide text-zinc-400 hover:text-white transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:border-zinc-500"
            >
              Reset Form
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-64 bg-[#facc15] hover:bg-[#eab308] active:scale-[0.99] text-black font-bold py-3.5 px-6 rounded-sm transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/10 hover:shadow-yellow-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#facc15]/50"
            >
              {isSubmitting ? (
                <>
                  <svg
                    aria-hidden="true"
                    className="animate-spin h-4 w-4 text-black"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Product</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default CreateProduct;
