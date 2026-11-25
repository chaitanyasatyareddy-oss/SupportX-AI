import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { OrderStatusCard } from '../components/OrderStatusCard';
import { useAuth } from '../context/AuthContext';
import { 
  Package, 
  Search, 
  Truck, 
  ArrowRight, 
  Sparkles, 
  Clock, 
  ShoppingBag,
  ExternalLink
} from 'lucide-react';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lookupQuery, setLookupQuery] = useState('');
  const [singleLookupResult, setSingleLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState(null);
  const [searching, setSearching] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders');
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;

    setSearching(true);
    setLookupError(null);
    setSingleLookupResult(null);

    try {
      const res = await api.get(`/orders/${lookupQuery.trim()}`);
      if (res.data.success) {
        setSingleLookupResult(res.data.order);
      }
    } catch (err) {
      setLookupError(`Order "${lookupQuery}" not found. Please verify the order number (e.g., ORD-89421).`);
    } finally {
      setSearching(false);
    }
  };

  const handleAskAboutOrder = (orderNumber) => {
    navigate('/chat', { state: { initialPrompt: `Where is my order ${orderNumber} and when will it be delivered?` } });
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Package className="w-4 h-4" />
              <span>Real-Time Order Telemetry</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Orders & Delivery Tracking</h1>
            <p className="text-xs text-slate-400 mt-1">
              Track live shipment milestones powered by Order Management Agent.
            </p>
          </div>

          <button
            onClick={() => navigate('/products')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition"
          >
            <ShoppingBag className="w-4 h-4 text-indigo-400" />
            <span>Browse Catalog</span>
          </button>
        </div>

        {/* Real-time Order ID Lookup Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center space-x-2 text-indigo-400 font-bold text-sm">
            <Search className="w-4 h-4" />
            <span>Quick Order Lookup (Tool 1: getOrderDetails)</span>
          </div>
          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="Enter Order ID (e.g. ORD-89421, ORD-73105, ORD-51920)..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={searching || !lookupQuery.trim()}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs disabled:opacity-50 transition shadow-md"
            >
              {searching ? 'Looking up...' : 'Search Order'}
            </button>
          </form>

          {lookupError && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs">
              {lookupError}
            </div>
          )}

          {singleLookupResult && (
            <div className="pt-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Search Result:</h4>
              <OrderStatusCard order={singleLookupResult} onAskAboutOrder={handleAskAboutOrder} />
            </div>
          )}
        </div>

        {/* Customer's Stored Orders List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-lg text-white">Your Recent Orders ({orders.length})</h3>
            <span className="text-xs text-slate-400">Stored in MongoDB database</span>
          </div>

          {loading ? (
            <div className="py-16 text-center space-y-2">
              <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-slate-400">Retrieving order timeline records...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-16 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-3">
              <Package className="w-10 h-10 text-slate-600 mx-auto" />
              <h4 className="font-bold text-base text-white">No orders on record</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                You haven't placed any orders yet. Visit the catalog to simulate a purchase!
              </p>
              <button
                onClick={() => navigate('/products')}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Go to Shop
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <OrderStatusCard
                  key={ord._id || ord.orderNumber}
                  order={ord}
                  onAskAboutOrder={handleAskAboutOrder}
                />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default OrdersPage;
