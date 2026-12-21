import { useState, useRef, useEffect } from 'react';
// API integration intentionally omitted — uncomment when ready to connect:
// import { useProduct } from '../hooks/useProduct.hook';

const MAX_IMAGES = 5;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const CURRENCIES = [
  { code: 'USD', label: 'USD — US Dollar' },
  { code: 'INR', label: 'INR — Indian Rupee' },
  { code: 'EUR', label: 'EUR — Euro' },
  { code: 'GBP', label: 'GBP — British Pound' },
  { code: 'AED', label: 'AED — UAE Dirham' },
  { code: 'CAD', label: 'CAD — Canadian Dollar' },
  { code: 'AUD', label: 'AUD — Australian Dollar' },
  { code: 'JPY', label: 'JPY — Japanese Yen' },
];

const INITIAL_FORM = {
  title: '',
  description: '',
  priceAmount: '',
  priceCurrency: 'USD',
};

const CreateProduct = () => {
  // const { handleCreateProduct } = useProduct();

  const [form, setForm] = useState(INITIAL_FORM);
  const [images, setImages] = useState([]); // Array<{ id, file, preview }>
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState('');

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
    if (submittedNotice) setSubmittedNotice('');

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

    if (submittedNotice) setSubmittedNotice('');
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
    if (submittedNotice) setSubmittedNotice('');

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
    setSubmittedNotice('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e) => {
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
      setSubmittedNotice('');
      const firstErrorField = ['title', 'description', 'priceAmount', 'priceCurrency'].find(
        (field) => nextErrors[field]
      );
      if (firstErrorField) {
        const el = document.getElementById(firstErrorField);
        if (el) el.focus();
      }
      return;
    }

    // Form is valid — UI only, no API integration
    setSubmittedNotice(
      `"${form.title.trim()}" validated successfully (${form.priceCurrency} ${Number(form.priceAmount).toFixed(2)}, ${images.length} ${images.length === 1 ? 'image' : 'images'}). Ready for API integration.`
    );
  };

  const inputBaseClasses =
    'w-full bg-transparent border text-white placeholder:text-neutral-500 text-sm px-4 py-3.5 outline-none transition-colors duration-200';

  const getBorderClasses = (fieldName) =>
    touched[fieldName] && errors[fieldName]
      ? 'border-neutral-400 focus:border-white'
      : 'border-white/20 hover:border-white/40 focus:border-white';

  const isMaxImagesReached = images.length >= MAX_IMAGES;

  return (
    <main className="relative min-h-screen w-full bg-black text-white antialiased selection:bg-white selection:text-black">
      <div className="w-full max-w-5xl mx-auto px-6 sm:px-10 lg:px-12 py-12 sm:py-16">
        {/* Header */}
        <header className="pb-8 border-b border-white/10 mb-10">
          <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 font-light mb-2">
            Seller Studio
          </p>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-white mb-2">
            Create Product
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 font-light tracking-wide">
            Provide product details and upload up to {MAX_IMAGES} images to prepare your listing.
          </p>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* Left Column – Product Details */}
            <section className="lg:col-span-7 space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="title"
                    className="block text-xs uppercase tracking-wider text-neutral-300 font-light"
                  >
                    Title
                  </label>
                  <span className="text-[11px] text-neutral-500 font-light tabular-nums">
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
                  className={`${inputBaseClasses} ${getBorderClasses('title')}`}
                  aria-invalid={Boolean(touched.title && errors.title)}
                  aria-describedby={touched.title && errors.title ? 'title-error' : undefined}
                />
                {touched.title && errors.title && (
                  <p id="title-error" role="alert" className="text-xs text-neutral-400 tracking-wide mt-1">
                    {errors.title}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="description"
                    className="block text-xs uppercase tracking-wider text-neutral-300 font-light"
                  >
                    Description
                  </label>
                  <span className="text-[11px] text-neutral-500 font-light tabular-nums">
                    {form.description.length} / 1000
                  </span>
                </div>
                <textarea
                  id="description"
                  name="description"
                  rows={6}
                  maxLength={1000}
                  value={form.description}
                  onChange={handleChange}
                  onBlur={() => handleBlur('description')}
                  placeholder="Describe materials, sizing, fit, and care details..."
                  className={`${inputBaseClasses} resize-y min-h-[140px] leading-relaxed ${getBorderClasses('description')}`}
                  aria-invalid={Boolean(touched.description && errors.description)}
                  aria-describedby={
                    touched.description && errors.description ? 'description-error' : undefined
                  }
                />
                {touched.description && errors.description && (
                  <p id="description-error" role="alert" className="text-xs text-neutral-400 tracking-wide mt-1">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Pricing Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {/* Price Amount */}
                <div className="sm:col-span-2 space-y-2">
                  <label
                    htmlFor="priceAmount"
                    className="block text-xs uppercase tracking-wider text-neutral-300 font-light"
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
                    className={`${inputBaseClasses} tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${getBorderClasses('priceAmount')}`}
                    aria-invalid={Boolean(touched.priceAmount && errors.priceAmount)}
                    aria-describedby={
                      touched.priceAmount && errors.priceAmount ? 'priceAmount-error' : undefined
                    }
                  />
                  {touched.priceAmount && errors.priceAmount && (
                    <p id="priceAmount-error" role="alert" className="text-xs text-neutral-400 tracking-wide mt-1">
                      {errors.priceAmount}
                    </p>
                  )}
                </div>

                {/* Price Currency */}
                <div className="sm:col-span-1 space-y-2">
                  <label
                    htmlFor="priceCurrency"
                    className="block text-xs uppercase tracking-wider text-neutral-300 font-light"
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
                      className={`${inputBaseClasses} appearance-none pr-10 cursor-pointer bg-black ${getBorderClasses('priceCurrency')}`}
                      aria-invalid={Boolean(touched.priceCurrency && errors.priceCurrency)}
                      aria-describedby={
                        touched.priceCurrency && errors.priceCurrency
                          ? 'priceCurrency-error'
                          : undefined
                      }
                    >
                      {CURRENCIES.map((currency) => (
                        <option key={currency.code} value={currency.code} className="bg-black text-white">
                          {currency.code}
                        </option>
                      ))}
                    </select>
                    <svg
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400"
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
                    <p id="priceCurrency-error" role="alert" className="text-xs text-neutral-400 tracking-wide mt-1">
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
                  className="block text-xs uppercase tracking-wider text-neutral-300 font-light"
                >
                  Images
                </label>
                <span className="text-[11px] text-neutral-500 font-light tabular-nums">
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
                className={`border border-dashed px-6 py-10 text-center transition-colors duration-200 focus:outline-none focus-visible:border-white ${
                  isMaxImagesReached
                    ? 'border-white/15 opacity-50 cursor-not-allowed'
                    : isDragging
                      ? 'border-white bg-white/[0.04] cursor-pointer'
                      : errors.images
                        ? 'border-neutral-400 hover:border-white cursor-pointer'
                        : 'border-white/25 hover:border-white/60 cursor-pointer'
                }`}
              >
                <svg
                  aria-hidden="true"
                  className="w-6 h-6 mx-auto mb-3 text-neutral-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.25"
                    d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 15V4m0 0L8 8m4-4l4 4"
                  />
                </svg>
                <p className="text-sm font-light text-white mb-1">
                  {isMaxImagesReached
                    ? `Maximum of ${MAX_IMAGES} images reached`
                    : 'Click to upload or drag & drop'}
                </p>
                <p className="text-[11px] text-neutral-500 font-light tracking-wide">
                  JPG, PNG, WEBP, or GIF · Max 5MB each
                </p>
              </div>

              {errors.images && (
                <p id="images-error" role="alert" className="text-xs text-neutral-400 tracking-wide">
                  {errors.images}
                </p>
              )}

              {/* Preview Grid */}
              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-3 pt-1">
                  {images.map((img, index) => (
                    <div
                      key={img.id}
                      className="group relative aspect-square border border-white/20 bg-neutral-950 overflow-hidden"
                    >
                      <img
                        src={img.preview}
                        alt={`Product preview ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {index === 0 && (
                        <span className="absolute bottom-1.5 left-1.5 bg-black/85 border border-white/25 text-white text-[10px] uppercase tracking-wider px-1.5 py-0.5 font-light">
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(img.id)}
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute top-1.5 right-1.5 w-6 h-6 flex items-center justify-center bg-black/85 border border-white/25 text-white hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white"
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

              <p className="text-[11px] text-neutral-500 font-light tracking-wide leading-relaxed">
                The first uploaded image is used as the primary product cover.
              </p>
            </section>
          </div>

          {/* Validation Success Feedback */}
          {submittedNotice && (
            <div
              role="status"
              className="border border-white/40 bg-white/[0.03] px-4 py-3.5 flex items-start justify-between gap-4"
            >
              <p className="text-xs text-white font-light tracking-wide leading-relaxed">
                {submittedNotice}
              </p>
              <button
                type="button"
                onClick={() => setSubmittedNotice('')}
                aria-label="Dismiss notice"
                className="text-neutral-400 hover:text-white transition-colors shrink-0 cursor-pointer focus:outline-none"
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
          <div className="pt-8 border-t border-white/10 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4">
            <button
              type="button"
              onClick={handleReset}
              className="h-12 px-8 border border-white/20 hover:border-white/60 bg-transparent text-xs uppercase tracking-widest text-neutral-300 hover:text-white transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:border-white"
            >
              Reset Form
            </button>

            {/* Submit Button with Water-Fill Hover Effect matching Login.tsx */}
            <button
              type="submit"
              className="group relative w-full sm:w-64 h-12 overflow-hidden border border-white bg-transparent text-sm font-medium tracking-widest uppercase text-white transition-colors duration-500 ease-out focus:outline-none focus-visible:ring-1 focus-visible:ring-white cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-white translate-y-full transition-transform duration-500 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 pointer-events-none"
              />
              <span className="relative z-10 transition-colors duration-500 ease-out group-hover:text-black group-focus-visible:text-black">
                Create Product
              </span>
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default CreateProduct;
