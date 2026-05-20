import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { productAPI, categoryAPI } from '../utils/api';
import toast from 'react-hot-toast';
import { FiX, FiStar, FiShoppingCart } from 'react-icons/fi';

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  images: any[];
  sold: number;
  stock: number;
  averageRating?: number;
}

interface Category {
  id: number;
  name: string;
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const fallbackImageUrl = 'https://placehold.co/300x300?text=No+Image';

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState<number | null>(
    searchParams.get('category') ? parseInt(searchParams.get('category')!) : null
  );
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const searchQuery = searchParams.get('q') || '';

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await categoryAPI.getAll();
        setCategories(res.data);
      } catch (error) {
        console.error('Failed to load categories');
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const params: any = {
          page,
          limit: 12,
          sortBy,
        };

        if (searchQuery) params.search = searchQuery;
        if (selectedCategory) params.categoryId = selectedCategory;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;

        const response = await productAPI.getAll(params);
        setProducts(response.data?.data || []);
        setTotal(response.data?.total || 0);
      } catch (error: any) {
        toast.error('Failed to load products');
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [searchQuery, selectedCategory, minPrice, maxPrice, sortBy, page]);

  const handleApplyFilters = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (selectedCategory) params.set('category', selectedCategory.toString());
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    params.set('sort', sortBy);
    setSearchParams(params);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSelectedCategory(null);
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
    setPage(1);
    setSearchParams(searchQuery ? { q: searchQuery } : {});
  };

  const pages = Math.ceil(total / 12);

  return (
    <div className="bg-light py-8">
      <div className="container">
        <h1 className="text-3xl font-bold mb-8">
          {searchQuery ? `Search: "${searchQuery}"` : 'All Products'}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 space-y-6 sticky top-24">
              <h3 className="text-lg font-bold">Filters</h3>

              {/* Category Filter */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center justify-between">
                  Category
                  {selectedCategory && (
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="text-xs text-primary hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {categories.map((cat) => (
                    <label key={cat.id} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        checked={selectedCategory === cat.id}
                        onChange={() => setSelectedCategory(cat.id)}
                        className="mr-2"
                      />
                      <span className="text-sm">{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Price Range</h4>
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Min Price"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="input text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max Price"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="input text-sm"
                  />
                </div>
              </div>

              {/* Sort Filter */}
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Sort By</h4>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input text-sm"
                >
                  <option value="newest">Newest</option>
                  <option value="best-selling">Best Selling</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Rating</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div className="border-t pt-4 space-y-2">
                <button
                  onClick={handleApplyFilters}
                  className="btn-primary w-full text-sm"
                >
                  Apply Filters
                </button>
                <button
                  onClick={handleResetFilters}
                  className="btn-outline w-full text-sm"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {/* Results Count */}
            <div className="mb-6 text-sm text-gray-600">
              Showing <span className="font-semibold">{products.length}</span> of{' '}
              <span className="font-semibold">{total}</span> products
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin text-primary text-4xl">⏳</div>
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {products.map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      className="card hover:shadow-lg transition-all duration-300 group overflow-hidden"
                    >
                      <div className="relative h-48 bg-gray-200 overflow-hidden">
                        <img
                          src={product.images?.[0]?.imageUrl || fallbackImageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                          onError={(e) => { e.currentTarget.src = fallbackImageUrl; }}
                        />

                        {/* Badges */}
                        <div className="absolute top-2 right-2 bg-primary text-white px-2 py-1 rounded text-xs font-bold">
                          {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                        </div>
                      </div>

                      <div className="p-4">
                        <h3 className="font-semibold text-sm mb-2 line-clamp-2 group-hover:text-primary">
                          {product.name}
                        </h3>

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

                        <button className="btn-primary w-full text-sm flex items-center justify-center gap-2">
                          <FiShoppingCart size={16} />
                          Add to Cart
                        </button>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-8">
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className="btn-outline px-3 py-2 disabled:opacity-50"
                    >
                      Previous
                    </button>

                    {[...Array(pages)].map((_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => setPage(i + 1)}
                        className={`px-3 py-2 rounded ${
                          page === i + 1
                            ? 'btn-primary'
                            : 'border border-gray-300 hover:border-primary'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => setPage(Math.min(pages, page + 1))}
                      disabled={page === pages}
                      className="btn-outline px-3 py-2 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg mb-4">No products found</p>
                <Link to="/" className="btn-primary">
                  Back to Home
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
