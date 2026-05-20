import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import { productAPI, cartAPI } from '../utils/api';
import { useAuthStore } from '../store/auth';
import toast from 'react-hot-toast';
import { FiStar, FiShoppingCart, FiMinus, FiPlus, FiCheck, FiTruck } from 'react-icons/fi';

interface ProductImage {
  id?: number;
  imageUrl: string;
  alt?: string;
}

interface Category {
  id: number;
  name: string;
}

interface Review {
  id: number;
  rating: number;
  comment?: string;
  user?: {
    fullName: string;
  };
}

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  description?: string;
  stock: number;
  sold: number;
  category: Category;
  images: ProductImage[];
  reviews: Review[];
  averageRating?: number;
  reviewCount?: number;
  similarProducts?: Product[];
}

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const fallbackImageUrl = 'https://placehold.co/300x300?text=No+Image';
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        const response = await productAPI.getById(parseInt(id, 10));
        const fetchedProduct: Product = response.data;
        setProduct(fetchedProduct);
        setSimilarProducts(fetchedProduct.similarProducts || []);
      } catch (error) {
        toast.error('Failed to load product');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!token) {
      toast.error('Please login first');
      return;
    }

    if (quantity > product?.stock!) {
      toast.error('Insufficient stock');
      return;
    }

    setIsAddingToCart(true);
    try {
      await cartAPI.addItem({
        productId: product?.id,
        quantity,
      });
      toast.success('Added to cart!');
      setQuantity(1);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container py-12 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-primary text-5xl mb-4">⏳</div>
          <p>Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Product not found</h2>
        <Link to="/" className="btn-primary">
          Back to Home
        </Link>
      </div>
    );
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="bg-light py-12">
      <div className="container">
        {/* Breadcrumb */}
        <div className="mb-8 text-sm text-gray-600">
          <Link to="/" className="text-primary hover:underline">
            Home
          </Link>
          {' / '}
          <Link to={`/search?category=${product.category.id}`} className="text-primary hover:underline">
            {product.category.name}
          </Link>
          {' / '}
          <span>{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Images Gallery with Swiper */}
          <div className="space-y-4">
            {product.images.length > 0 ? (
              <>
                {/* Main Image */}
                <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-200">
                  <Swiper
                    modules={[Navigation, Pagination, Thumbs]}
                    navigation
                    pagination={{ clickable: true }}
                    thumbs={{ swiper: thumbsSwiper }}
                    grabCursor
                    loop={product.images.length > 1}
                    className="aspect-square"
                  >
                    {product.images.map((img, idx) => (
                      <SwiperSlide key={idx}>
                        <img
                          src={img.imageUrl}
                          alt={img.alt || `${product.name} ${idx + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.currentTarget.src = fallbackImageUrl; }}
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>

                {/* Thumbnail Images */}
                {product.images.length > 1 && (
                  <Swiper
                    onSwiper={setThumbsSwiper}
                    slidesPerView={4}
                    spaceBetween={12}
                    freeMode
                    watchSlidesProgress
                    grabCursor
                    modules={[Thumbs]}
                    className="h-24 mt-4"
                  >
                    {product.images.map((img, idx) => (
                      <SwiperSlide key={idx} className="cursor-pointer rounded-xl overflow-hidden border border-gray-200">
                        <img
                          src={img.imageUrl}
                          alt={img.alt || `Thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover rounded-xl"
                          onError={(e) => { e.currentTarget.src = fallbackImageUrl; }}
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>
                )}
              </>
            ) : (
              <div className="bg-white rounded-lg aspect-square flex items-center justify-center text-gray-400">
                No images available
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="card p-6">
            {/* Title and Rating */}
            <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <FiStar
                    key={i}
                    size={20}
                    className={i < Math.round(product.averageRating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600">
                {(product.averageRating ?? 0).toFixed(1)} ({product.reviewCount || 0} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="mb-6 pb-6 border-b-2">
              <div className="flex items-center gap-4 mb-2">
                <span className="text-4xl font-bold text-primary">${product.price.toFixed(2)}</span>
                {product.originalPrice && (
                  <>
                    <span className="text-lg text-gray-500 line-through">${product.originalPrice.toFixed(2)}</span>
                    <span className="bg-primary text-white px-3 py-1 rounded text-sm font-bold">-{discount}%</span>
                  </>
                )}
              </div>
              <p className="text-sm text-gray-600">Inclusive of all taxes</p>
            </div>

            {/* Stock Status */}
            <div className="mb-6 flex items-center gap-2">
              {product.stock > 0 ? (
                <>
                  <FiCheck className="text-green-500" size={20} />
                  <span className="text-sm">In Stock ({product.stock} available)</span>
                </>
              ) : (
                <span className="text-sm text-red-500 font-semibold">Out of Stock</span>
              )}
            </div>

            {/* Sold Count */}
            <div className="mb-6 text-sm text-gray-600">
              <span className="font-semibold text-primary">{product.sold}</span> sold
            </div>

            {/* Quantity Selector */}
            {product.stock > 0 && (
              <div className="mb-6 flex items-center gap-4">
                <label className="text-sm font-semibold">Quantity:</label>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 hover:bg-gray-100"
                  >
                    <FiMinus size={18} />
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.min(product.stock, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="w-16 text-center border-0 focus:outline-none"
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="p-2 hover:bg-gray-100"
                  >
                    <FiPlus size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={isAddingToCart || product.stock === 0}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FiShoppingCart size={20} />
                {isAddingToCart ? 'Adding...' : 'Add to Cart'}
              </button>
              <button className="btn-outline w-full">
                Add to Wishlist
              </button>
            </div>

            {/* Shipping Info */}
            <div className="space-y-3 pt-6 border-t-2">
              <div className="flex gap-3">
                <FiTruck className="text-primary flex-shrink-0" size={20} />
                <div className="text-sm">
                  <p className="font-semibold">Free Shipping</p>
                  <p className="text-gray-600">Orders over $50</p>
                </div>
              </div>
              <div className="flex gap-3">
                <FiCheck className="text-green-500 flex-shrink-0" size={20} />
                <div className="text-sm">
                  <p className="font-semibold">30 Days Returns</p>
                  <p className="text-gray-600">Easy returns and exchanges</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="card p-6 mb-12">
          <h2 className="text-2xl font-bold mb-4">Product Description</h2>
          <div className="prose prose-sm max-w-none text-gray-700">
            <p>{product.description || 'Không có mô tả chi tiết cho sản phẩm này.'}</p>
          </div>
        </div>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-8">Similar Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProducts.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="card hover:shadow-lg transition overflow-hidden group"
                >
                  <div className="relative h-48 bg-gray-200 overflow-hidden">
                    <img
                      src={item.images?.[0]?.imageUrl || fallbackImageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      onError={(e) => { e.currentTarget.src = fallbackImageUrl; }}
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-sm mb-2 line-clamp-2">{item.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-primary">${item.price.toFixed(2)}</span>
                      {item.originalPrice && (
                        <span className="text-sm text-gray-500 line-through">
                          ${item.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        {product.reviews.length > 0 && (
          <div className="card p-6">
            <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
            <div className="space-y-6">
              {product.reviews.slice(0, 5).map((review, idx) => (
                <div key={idx} className="pb-6 border-b last:border-b-0">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold">{review.user?.fullName}</p>
                      <div className="flex items-center gap-2">
                        {[...Array(5)].map((_, i) => (
                          <FiStar
                            key={i}
                            size={14}
                            className={i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
