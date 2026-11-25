import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  Filter, 
  ShoppingBag, 
  Sparkles, 
  Check, 
  X,
  CreditCard,
  Truck,
  ShieldAlert
} from 'lucide-react';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [buyingProduct, setBuyingProduct] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [purchasing, setPurchasing] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  const categories = ['All', 'Smartphones', 'Audio', 'Laptops', 'Wearables', 'Accessories'];

  useEffect(() => {
    fetchProducts();
  }, [category, inStockOnly]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (inStockOnly) params.inStock = 'true';
      if (search.trim()) params.search = search.trim();

      const res = await api.get('/products', { params });
      if (res.data.success) {
        setProducts(res.data.products);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleAskAI = (product) => {
    navigate('/chat', { state: { initialPrompt: `Can you tell me more about ${product.name} ($${product.discountPrice || product.price}) and compare it with alternatives?` } });
  };

  const handleQuickBuy = (product) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setBuyingProduct(product);
  };

  const handleConfirmPurchase = async () => {
    if (!buyingProduct) return;
    setPurchasing(true);

    try {
      const res = await api.post('/orders', {
        items: [
          {
            productId: buyingProduct._id,
            name: buyingProduct.name,
            price: buyingProduct.discountPrice || buyingProduct.price,
            quantity: 1,
            image: buyingProduct.images?.[0]
          }
        ],
        paymentMethod: 'credit_card'
      });

      if (res.data.success) {
        setOrderSuccess(res.data.order);
        setBuyingProduct(null);
        fetchProducts(); // refresh stock
      }
    } catch (err) {
      console.error('Order creation error:', err);
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
              <ShoppingBag className="w-4 h-4" />
              <span>Official Electronics Catalog</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">E-Commerce Store</h1>
            <p className="text-xs text-slate-400 mt-1">
              Browse top-tier hardware backed by real-time inventory and SupportX AI sales advice.
            </p>
          </div>

          <button
            onClick={() => navigate('/chat', { state: { initialPrompt: 'I have a budget of $500. What headphones or gadgets do you recommend?' } })}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 flex items-center space-x-2 transition self-start md:self-auto"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>AI Sales Recommendation</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow-md">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search phones, headphones, laptops, specs..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </form>

            {/* In stock toggle */}
            <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer select-none self-end md:self-center">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-0"
              />
              <span>In-Stock Only</span>
            </label>
          </div>

          {/* Categories Pills */}
          <div className="flex items-center space-x-2 overflow-x-auto pt-2 pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition flex-shrink-0 ${
                  category === cat
                    ? 'bg-indigo-600 text-white font-bold shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-400">Loading catalog from MongoDB database...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-3">
            <ShoppingBag className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No products found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              We couldn't find any products matching those filters. Try searching with different terms or reset your filters.
            </p>
            <button
              onClick={() => { setCategory('All'); setSearch(''); setInStockOnly(false); }}
              className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-500 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <ProductCard
                key={p._id || p.id}
                product={p}
                onAskAI={handleAskAI}
                onQuickBuy={handleQuickBuy}
              />
            ))}
          </div>
        )}

        {/* Checkout Modal Simulation */}
        {buyingProduct && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="font-bold text-base text-white flex items-center space-x-2">
                  <CreditCard className="w-5 h-5 text-indigo-400" />
                  <span>Confirm Purchase Simulation</span>
                </h3>
                <button onClick={() => setBuyingProduct(null)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex space-x-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <img
                  src={buyingProduct.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'}
                  alt={buyingProduct.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h4 className="text-xs font-bold text-white line-clamp-1">{buyingProduct.name}</h4>
                  <p className="text-[11px] text-slate-400">{buyingProduct.category}</p>
                  <p className="text-sm font-extrabold text-indigo-400 mt-1">
                    ${(buyingProduct.discountPrice || buyingProduct.price).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="text-xs space-y-2 text-slate-300">
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Shipping:</span>
                  <span className="font-semibold text-emerald-400">FREE Ground (3-5 Days)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Estimated Delivery:</span>
                  <span className="font-semibold text-white">4 Business Days</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Payment:</span>
                  <span className="font-semibold text-white">Verified Sandbox Card</span>
                </div>
              </div>

              <div className="pt-2 flex space-x-3">
                <button
                  onClick={() => setBuyingProduct(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmPurchase}
                  disabled={purchasing}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center justify-center space-x-1"
                >
                  {purchasing ? (
                    <span>Placing Order...</span>
                  ) : (
                    <span>Place Order</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Order Success Banner Modal */}
        {orderSuccess && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>

              <h3 className="font-extrabold text-xl text-white">Order Placed Successfully!</h3>
              <p className="text-xs text-slate-400">
                Your order <strong className="text-white">{orderSuccess.orderNumber}</strong> has been logged into the live database. Tracking number <strong className="text-indigo-400">{orderSuccess.trackingNumber}</strong> assigned.
              </p>

              <div className="pt-2 flex space-x-3">
                <button
                  onClick={() => {
                    const ordNum = orderSuccess.orderNumber;
                    setOrderSuccess(null);
                    navigate('/orders');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
                >
                  View My Orders
                </button>
                <button
                  onClick={() => {
                    const ordNum = orderSuccess.orderNumber;
                    setOrderSuccess(null);
                    navigate('/chat', { state: { initialPrompt: `Where is my order ${ordNum}?` } });
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
                >
                  Track with AI Agent
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ProductsPage;
