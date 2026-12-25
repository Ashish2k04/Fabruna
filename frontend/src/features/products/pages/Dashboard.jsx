import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useProduct } from '../hooks/useProduct.hook';
import { useSelector } from 'react-redux';

const formatPrice = (price) => {
  const amount = Number(price?.amount ?? 0);
  const currency = price?.currency || 'INR';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

const formatDate = (isoDate) => {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const ProductCard = ({ product, onSelect }) => {
  const images = Array.isArray(product?.images) ? product.images : [];
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = images.length > 0 ? Math.min(activeIndex, images.length - 1) : 0;
  const currentImage = images[safeIndex];

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <article
      onClick={() => onSelect(product)}
      className="group flex flex-col cursor-pointer"
    >
      {/* Image Frame */}
      <div className="relative aspect-[4/5] w-full bg-[#f3efe7] border border-[#e5e0d7] overflow-hidden mb-4">
        {currentImage?.url ? (
          <img
            src={currentImage.url}
            alt={product?.title || 'Product image'}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#9b8f7e] gap-2">
            <svg
              aria-hidden="true"
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.25"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-[10px] uppercase tracking-[0.16em]">No Image</span>
          </div>
        )}

        {/* Photo counter badge */}
        {images.length > 1 && (
          <span className="absolute top-3 right-3 bg-[#faf8f4]/90 border border-[#e5e0d7] text-[#1c1b18] text-[10px] font-medium tracking-[0.14em] px-2 py-0.5 tabular-nums">
            {safeIndex + 1} / {images.length}
          </span>
        )}

        {/* Prev / Next arrows (always subtly visible on touch/mobile, hover on desktop) */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-[#faf8f4]/90 border border-[#ded9d0] text-[#1c1b18] opacity-85 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#1c1b18] hover:text-[#faf8f4] hover:border-[#1c1b18] transition-all duration-200 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-[#faf8f4]/90 border border-[#ded9d0] text-[#1c1b18] opacity-85 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#1c1b18] hover:text-[#faf8f4] hover:border-[#1c1b18] transition-all duration-200 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Pagination dots */}
        {images.length > 1 && (
          <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5">
            {images.map((img, idx) => (
              <button
                key={img._id || idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(idx);
                }}
                aria-label={`View image ${idx + 1}`}
                className={`h-1.5 transition-all duration-200 cursor-pointer ${
                  idx === safeIndex
                    ? 'w-5 bg-[#1c1b18]'
                    : 'w-1.5 bg-[#faf8f4]/80 border border-[#1c1b18]/30 hover:bg-[#faf8f4]'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-1">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-['Playfair_Display',Georgia,serif] text-xl font-normal text-[#1c1b18] leading-snug line-clamp-1 group-hover:underline underline-offset-4 decoration-[#cfc9bf]">
            {product?.title || 'Untitled Product'}
          </h3>
          <span className="text-sm font-medium text-[#1c1b18] tabular-nums shrink-0 pt-0.5">
            {formatPrice(product?.price)}
          </span>
        </div>

        <p className="text-xs text-[#7a746c] font-light leading-relaxed line-clamp-2 mt-1.5">
          {product?.description || 'No description provided.'}
        </p>

        {/* Meta Footer */}
        <div className="mt-auto pt-4">
          <div className="pt-3 border-t border-[#ece7de] flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#9b8f7e]">
            <span>Listed {formatDate(product?.createdAt)}</span>
            <span>
              {images.length} {images.length === 1 ? 'Photo' : 'Photos'}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};

const ProductDetailModal = ({ product, onClose }) => {
  const images = Array.isArray(product?.images) ? product.images : [];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!product) return null;

  const currentImage = images[activeIndex] || images[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product?.title || 'Product details'}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1c1b18]/50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#faf8f4] border border-[#e5e0d7] grid grid-cols-1 md:grid-cols-12"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product preview"
          className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center bg-[#faf8f4] border border-[#ded9d0] text-[#1c1b18] hover:bg-[#1c1b18] hover:text-[#faf8f4] hover:border-[#1c1b18] transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Left: Gallery */}
        <div className="md:col-span-6 bg-[#f3efe7] flex flex-col">
          <div className="aspect-[4/5] w-full overflow-hidden border-b md:border-b-0 md:border-r border-[#e5e0d7]">
            {currentImage?.url ? (
              <img
                src={currentImage.url}
                alt={product?.title || 'Product preview'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#9b8f7e] text-xs uppercase tracking-[0.16em]">
                No Image
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 p-3 bg-[#faf8f4] border-t md:border-r border-[#e5e0d7] overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={img._id || idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-14 h-16 shrink-0 overflow-hidden border transition-colors cursor-pointer ${
                    idx === activeIndex
                      ? 'border-[#1c1b18]'
                      : 'border-[#e5e0d7] opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={`${product?.title || 'Product'} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div className="md:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col">
          <p className="text-[10px] font-medium tracking-[0.22em] text-[#9b8f7e] uppercase mb-2">
            Product Details
          </p>
          <h2 className="font-['Playfair_Display',Georgia,serif] text-2xl sm:text-3xl font-normal text-[#1c1b18] leading-tight pr-8">
            {product?.title || 'Untitled Product'}
          </h2>
          <p className="text-lg font-medium text-[#1c1b18] tabular-nums mt-3 pb-5 border-b border-[#e8e3da]">
            {formatPrice(product?.price)}
            <span className="ml-2 text-[10px] uppercase tracking-[0.16em] text-[#9b8f7e] font-normal">
              {product?.price?.currency || 'INR'}
            </span>
          </p>

          <div className="py-5 border-b border-[#e8e3da]">
            <p className="text-[10px] font-medium tracking-[0.16em] text-[#7a746c] uppercase mb-2">
              Description
            </p>
            <p className="text-sm text-[#4a4640] font-light leading-relaxed whitespace-pre-line">
              {product?.description || 'No description provided.'}
            </p>
          </div>

          <dl className="py-5 space-y-3 text-xs flex-1">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#9b8f7e]">Product ID</dt>
              <dd className="text-[#4a4640] font-mono text-[11px] truncate">{product?._id || '—'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#9b8f7e]">Images</dt>
              <dd className="text-[#4a4640] tabular-nums">{images.length}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#9b8f7e]">Created</dt>
              <dd className="text-[#4a4640]">{formatDate(product?.createdAt)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#9b8f7e]">Updated</dt>
              <dd className="text-[#4a4640]">{formatDate(product?.updatedAt)}</dd>
            </div>
          </dl>

          <div className="pt-4">
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-[#1c1b18] hover:bg-[#2d2b26] text-[#faf8f4] text-[11px] font-medium uppercase tracking-[0.2em] py-3.5 px-6 rounded-none transition-colors cursor-pointer"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { handleGetSellerProduct } = useProduct();
  const sellerProducts = useSelector((state) => state.product.sellerproducts);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      setIsLoading(true);
      setFetchError('');
      try {
        await handleGetSellerProduct();
      } catch (err) {
        if (isMounted) {
          setFetchError(
            err?.response?.data?.message ||
              err?.message ||
              'Failed to load your products. Please try again.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRetry = async () => {
    setIsLoading(true);
    setFetchError('');
    try {
      await handleGetSellerProduct();
    } catch (err) {
      setFetchError(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to load your products. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const products = Array.isArray(sellerProducts) ? sellerProducts : [];

  const filteredProducts = products.filter((product) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      product?.title?.toLowerCase().includes(query) ||
      product?.description?.toLowerCase().includes(query)
    );
  });

  // Placeholder counts — wire these up once orders API is ready
  const pendingOrders = 0;
  const deliveredOrders = 0;

  return (
    <main className="relative min-h-screen w-full bg-[#faf8f4] text-[#1c1b18] font-['Plus_Jakarta_Sans',sans-serif] selection:bg-[#1c1b18] selection:text-[#faf8f4]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-10 lg:px-12 py-8 sm:py-16">
        {/* Header */}
        <header className="pb-6 sm:pb-8 border-b border-[#e8e3da] mb-6 sm:mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 sm:gap-6">
          <div>
            <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.22em] text-[#9b8f7e] uppercase mb-2 sm:mb-2.5">
              Seller Studio
            </p>
            <h1 className="font-['Playfair_Display',Georgia,serif] text-[30px] sm:text-[42px] font-normal text-[#1c1b18] tracking-tight leading-tight">
              Your <span className="italic">Collection.</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#7a746c] mt-1.5 sm:mt-2 font-light leading-relaxed">
              Manage and review all products currently listed in your catalog.
            </p>
          </div>

          <Link
            to="/seller/create-product"
            className="inline-flex items-center justify-center gap-2 bg-[#1c1b18] hover:bg-[#2d2b26] active:scale-[0.99] text-[#faf8f4] font-medium py-3 sm:py-3.5 px-6 rounded-none transition-all duration-200 text-[11px] uppercase tracking-[0.2em] shrink-0"
          >
            <svg
              aria-hidden="true"
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M12 4v16m8-8H4" />
            </svg>
            <span>Create Product</span>
          </Link>
        </header>

        {/* Minimal Summary Strip */}
        <section
          aria-label="Catalog summary"
          className="grid grid-cols-3 divide-x divide-[#e8e3da] pb-6 sm:pb-8 border-b border-[#e8e3da] mb-6 sm:mb-8 text-center"
        >
          <div className="flex flex-col items-center justify-between px-2 sm:px-4 gap-1.5">
            <p className="text-[9px] sm:text-[10px] font-medium tracking-[0.1em] sm:tracking-[0.18em] text-[#9b8f7e] uppercase leading-snug">
              Total Products
            </p>
            <p className="font-['Playfair_Display',Georgia,serif] text-2xl sm:text-3xl font-normal text-[#1c1b18] tabular-nums">
              {products.length}
            </p>
          </div>

          <div className="flex flex-col items-center justify-between px-2 sm:px-4 gap-1.5">
            <p className="text-[9px] sm:text-[10px] font-medium tracking-[0.1em] sm:tracking-[0.18em] text-[#9b8f7e] uppercase leading-snug">
              Pending Orders
            </p>
            <p className="font-['Playfair_Display',Georgia,serif] text-2xl sm:text-3xl font-normal text-[#1c1b18] tabular-nums">
              {pendingOrders}
            </p>
          </div>

          <div className="flex flex-col items-center justify-between px-2 sm:px-4 gap-1.5">
            <p className="text-[9px] sm:text-[10px] font-medium tracking-[0.1em] sm:tracking-[0.18em] text-[#9b8f7e] uppercase leading-snug">
              Delivered Orders
            </p>
            <p className="font-['Playfair_Display',Georgia,serif] text-2xl sm:text-3xl font-normal text-[#1c1b18] tabular-nums">
              {deliveredOrders}
            </p>
          </div>
        </section>

        {/* Fetch Error Feedback */}
        {fetchError && (
          <div
            role="alert"
            className="mb-8 p-3.5 bg-[#fdf2f2] border border-[#e6baba] text-[#8b2c2c] text-xs flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2">
              <svg
                aria-hidden="true"
                className="w-4 h-4 shrink-0 text-[#b42318]"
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
              <span>{fetchError}</span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="shrink-0 text-[10px] font-medium uppercase tracking-[0.16em] text-[#8b2c2c] underline underline-offset-4 hover:text-[#1c1b18] transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Toolbar */}
        {!isLoading && products.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 sm:gap-4 mb-6 sm:mb-10">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#8a847b]">
              Showing <span className="text-[#1c1b18] font-medium tabular-nums">{filteredProducts.length}</span>{' '}
              of <span className="text-[#1c1b18] font-medium tabular-nums">{products.length}</span>{' '}
              {products.length === 1 ? 'product' : 'products'}
            </p>

            <div className="relative w-full sm:w-72">
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-1/2 -translate-y-[65%] w-3.5 h-3.5 text-[#9b8f7e]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or description..."
                aria-label="Search products"
                className="w-full bg-transparent border-b border-[#ded9d0] focus:border-[#1c1b18] pl-6 pb-2 text-xs text-[#1c1b18] placeholder:text-[#a8a298] focus:outline-none transition-colors"
              />
            </div>
          </div>
        )}

        {/* Product Grid / Loading / Empty States */}
        {isLoading && products.length === 0 ? (
          <section
            aria-label="Loading products"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
          >
            {[0, 1, 2].map((item) => (
              <div key={item} className="animate-pulse">
                <div className="aspect-[4/5] w-full bg-[#efeae0] border border-[#e5e0d7] mb-4" />
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div className="h-5 w-2/3 bg-[#efeae0]" />
                  <div className="h-4 w-16 bg-[#efeae0]" />
                </div>
                <div className="h-3 w-full bg-[#efeae0] mb-1.5" />
                <div className="h-3 w-4/5 bg-[#efeae0]" />
              </div>
            ))}
          </section>
        ) : products.length === 0 ? (
          <section className="border border-dashed border-[#d6d0c6] bg-white/40 py-20 px-6 text-center">
            <svg
              aria-hidden="true"
              className="w-8 h-8 mx-auto mb-4 text-[#9b8f7e]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.25"
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
            <h2 className="font-['Playfair_Display',Georgia,serif] text-2xl font-normal text-[#1c1b18] mb-2">
              No products listed yet
            </h2>
            <p className="text-xs sm:text-sm text-[#7a746c] font-light max-w-sm mx-auto leading-relaxed mb-7">
              Start building your Fabruna collection by adding your first product with photos and pricing.
            </p>
            <Link
              to="/seller/create-product"
              className="inline-flex items-center justify-center bg-[#1c1b18] hover:bg-[#2d2b26] text-[#faf8f4] text-[11px] font-medium uppercase tracking-[0.2em] py-3.5 px-7 rounded-none transition-colors"
            >
              Add First Product
            </Link>
          </section>
        ) : filteredProducts.length === 0 ? (
          <section className="border border-dashed border-[#d6d0c6] bg-white/40 py-16 px-6 text-center">
            <h2 className="font-['Playfair_Display',Georgia,serif] text-xl font-normal text-[#1c1b18] mb-2">
              No matching products
            </h2>
            <p className="text-xs text-[#7a746c] font-light mb-6">
              Nothing in your catalog matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="border border-[#ded9d0] hover:border-[#1c1b18] text-[#7a746c] hover:text-[#1c1b18] text-[11px] font-medium uppercase tracking-[0.2em] py-2.5 px-6 rounded-none transition-colors cursor-pointer"
            >
              Clear Search
            </button>
          </section>
        ) : (
          <section
            aria-label="Seller products"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 sm:gap-y-12"
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product?._id}
                product={product}
                onSelect={setSelectedProduct}
              />
            ))}
          </section>
        )}
      </div>

      {/* Product Detail Preview Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </main>
  );
};

export default Dashboard;
