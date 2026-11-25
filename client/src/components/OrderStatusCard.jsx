import React from 'react';
import { Package, Truck, CheckCircle2, Clock, MapPin, ExternalLink, ArrowRight } from 'lucide-react';

export const OrderStatusCard = ({ order, onAskAboutOrder }) => {
  if (!order) return null;

  const steps = [
    { key: 'processing', label: 'Processing', desc: 'Order Placed & Verified' },
    { key: 'shipped', label: 'Shipped', desc: 'In Transit with Courier' },
    { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'On Delivery Vehicle' },
    { key: 'delivered', label: 'Delivered', desc: 'Package Delivered' },
  ];

  const currentIdx = steps.findIndex(s => s.key === order.shippingStatus || s.key === order.orderStatus);
  const activeIndex = currentIdx >= 0 ? currentIdx : 1;

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'bg-emerald-500 text-white';
      case 'out_for_delivery': return 'bg-amber-500 text-white';
      case 'shipped': return 'bg-blue-500 text-white';
      default: return 'bg-indigo-500 text-white';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4 text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <Package className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-base text-white tracking-wide">{order.orderId || order.orderNumber}</h3>
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusColor(order.shippingStatus || order.orderStatus)}`}>
              {(order.shippingStatus || order.orderStatus || 'processing').replace(/_/g, ' ')}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Placed on {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'Recent'} • Total: <strong className="text-white">${order.totalAmount ? Number(order.totalAmount).toFixed(2) : '0.00'}</strong>
          </p>
        </div>

        {onAskAboutOrder && (
          <button
            onClick={() => onAskAboutOrder(order.orderId || order.orderNumber)}
            className="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center space-x-1 transition"
          >
            <span>Ask AI</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Progress Stepper */}
      <div className="py-2">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-800 z-0">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
            />
          </div>

          {steps.map((step, idx) => {
            const isCompleted = idx <= activeIndex;
            const isCurrent = idx === activeIndex;

            return (
              <div key={step.key} className="flex flex-col items-center relative z-10">
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition ${
                    isCompleted 
                      ? 'bg-emerald-600 text-white ring-4 ring-slate-900 shadow-md shadow-emerald-500/20' 
                      : 'bg-slate-800 text-slate-500 ring-4 ring-slate-900'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                <span className={`text-[11px] font-medium mt-1.5 ${isCurrent ? 'text-emerald-400 font-bold' : isCompleted ? 'text-slate-300' : 'text-slate-500'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Carrier & Delivery Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950/60 rounded-lg p-3 text-xs border border-slate-800/80">
        <div>
          <span className="text-slate-400">Carrier:</span>
          <p className="font-semibold text-white flex items-center space-x-1 mt-0.5">
            <Truck className="w-3.5 h-3.5 text-blue-400" />
            <span>{order.carrier || 'FedEx Express'}</span>
          </p>
          <p className="text-[11px] text-slate-400 font-mono mt-0.5">
            Tracking: <span className="text-indigo-300">{order.trackingNumber || 'Pending'}</span>
          </p>
        </div>
        <div>
          <span className="text-slate-400">Estimated Delivery:</span>
          <p className="font-semibold text-emerald-400 flex items-center space-x-1 mt-0.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{order.estimatedDelivery || 'In transit'}</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Payment: <span className="capitalize text-slate-200">{order.paymentStatus || 'Paid'}</span> ({order.paymentMethod || 'Card'})
          </p>
        </div>
      </div>

      {/* Products list preview */}
      {order.products && order.products.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Ordered Items:</p>
          <div className="space-y-1">
            {order.products.map((p, i) => (
              <div key={i} className="flex items-center justify-between text-xs py-1 px-2 rounded bg-slate-800/40">
                <span className="text-slate-200">{p.quantity}x {p.name}</span>
                <span className="font-medium text-slate-300">${p.price ? Number(p.price).toFixed(2) : ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
