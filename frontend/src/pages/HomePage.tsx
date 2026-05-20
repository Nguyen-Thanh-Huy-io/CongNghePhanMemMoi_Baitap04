import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productAPI, categoryAPI } from '../utils/api';
import toast from 'react-hot-toast';
import { FiStar, FiShoppingCart, FiTrendingUp } from 'react-icons/fi';
import { FaFire } from 'react-icons/fa';

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  images: any[];
  sold: number;
  stock: number;
  averageRating?: number;
  reviews?: any[];
}

interface Category {
  id: number;
  name: string;
  image?: string;
  _count?: { products: number };
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const fallbackImageUrl = 'https://placehold.co/300x300?text=No+Image';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [productsRes, categoriesRes] = await Promise.all([
          productAPI.getAll({ limit: 12, sortBy: 'newest' }),
          categoryAPI.getAll(),
        ]);

        setProducts(Array.isArray(productsRes.data?.data) ? productsRes.data.data : []);
        setCategories(Array.isArray(categoriesRes.data) ? categoriesRes.data : []);
      } catch (error: any) {
        toast.error('Failed to load products');
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const calculateDiscount = (originalPrice?: number, currentPrice?: number) => {
    if (!originalPrice || !currentPrice) return 0;
    return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
  };

  const renderProductCard = (product: Product) => {
    const discount = calculateDiscount(product.originalPrice, product.price);
    const isNew = product.sold === 0;
    const isBestSeller = product.sold > 100;

    return (
      <Link
        key={product.id}
        to={`/product/${product.id}`}
        className="card hover:shadow-lg transition-all duration-300 group overflow-hidden"
      >
        {/* Image */}
        <div className="relative overflow-hidden h-48 bg-gray-200">
          <img
            src={product.images?.[0]?.imageUrl || fallbackImageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform"
            onError={(e) => { e.currentTarget.src = fallbackImageUrl; }}
          />

          {/* Badges */}
          <div className="absolute top-2 right-2 space-y-2">
            {discount > 0 && (
              <div className="bg-primary text-white px-2 py-1 rounded text-xs font-bold">
                -{discount}%
              </div>
            )}
            {isBestSeller && (
              <div className="bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                <FaFire size={12} /> Best
              </div>
            )}
            {isNew && (
              <div className="bg-secondary text-white px-2 py-1 rounded text-xs font-bold">
                New
              </div>
            )}
          </div>

          {/* Stock Status */}
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-2">
            {product.stock > 0 ? (
              <span>Còn {product.stock} sản phẩm</span>
            ) : (
              <span className="text-red-400">Hết hàng</span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-semibold text-sm mb-2 line-clamp-2 group-hover:text-primary">
            {product.name}
          </h3>

          {/* Rating */}
          {product.averageRating && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <FiStar
                    key={i}
                    size={14}
                    className={i < Math.round(product.averageRating!) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                  />
                ))}
              </div>
              <span className="text-xs text-gray-600">({product.sold})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg font-bold text-primary">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-gray-500 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <button className="btn-primary w-full text-sm flex items-center justify-center gap-2">
            <FiShoppingCart size={16} />
            Add to Cart
          </button>
        </div>
      </Link>
    );
  };

  return (
    <div className="bg-light">
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Welcome to ShopHub</h1>
          <p className="text-lg mb-8 opacity-90">
            Discover amazing products with the best prices!
          </p>
          <Link to="/search" className="btn bg-white text-primary hover:bg-gray-100">
            Start Shopping
          </Link>
        </div>
      </section>

      {/* Categories */}
      {categories?.length > 0 && (
        <section className="container py-12">
          <h2 className="text-2xl font-bold mb-8">Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                to={`/search?category=${cat.id}`}
                className="card text-center p-4 hover:shadow-lg transition"
              >
                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-24 object-cover rounded mb-2"
                  />
                )}
                <h3 className="font-semibold text-sm line-clamp-2">{cat.name}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  {cat._count?.products || 0} products
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Section */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FiTrendingUp className="text-primary" />
            New Arrivals
          </h2>
          <Link to="/search?sort=newest" className="text-primary hover:underline text-sm font-semibold">
            View All →
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin">
              <div className="animate-pulse text-primary text-4xl">⏳</div>
            </div>
          </div>
        ) : products?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map(renderProductCard)}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            No products available
          </div>
        )}
      </section>

      {/* Best Sellers Section */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FaFire className="text-orange-500" />
            Best Sellers
          </h2>
          <Link to="/search?sort=best-selling" className="text-primary hover:underline text-sm font-semibold">
            View All →
          </Link>
        </div>

        {products?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products
              .sort((a, b) => b.sold - a.sold)
              .slice(0, 4)
              .map(renderProductCard)}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            No products available
          </div>
        )}
      </section>

      {/* Promotional Banner */}
      <section className="container py-12">
        <div className="bg-gradient-to-r from-secondary to-primary text-white rounded-lg p-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Limited Time Offer</h2>
          <p className="text-lg mb-6 opacity-90">
            Get up to 50% off on selected products!
          </p>
          <Link to="/search" className="btn bg-white text-primary hover:bg-gray-100 font-semibold">
            Shop Now
          </Link>
        </div>
      </section>
    </div>
  );
}
