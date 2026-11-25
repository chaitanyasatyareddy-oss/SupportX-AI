import React from 'react';
import { Star, ShoppingCart, MessageSquare, Check, Shield } from 'lucide-react';

export const ProductCard = ({ product, onAskAI, onQuickBuy }) => {
  if (!product) return null;

  const isDiscounted = product.discountPrice && product.discountPrice < product.price;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg hover:shadow-indigo-500/10 hover:border-slate-700 transition flex flex-col group">
      {/* Image */}
      <div className="relative h-48 bg-slate-950 overflow-hidden flex items-center justify-center">
        <img
          src={product.imageUrl || product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <div className="absolute top-2 left-2">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 backdrop-blur-md text-indigo-300 border border-slate-700">
            {product.category}
          </span>
        </div>
        {product.stockQuantity > 0 ? (
          <div className="absolute top-2 right-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800">
              In Stock ({product.stockQuantity})
            </span>
          </div>
        ) : (
          <div className="absolute top-2 right-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-950/80 text-rose-400 border border-rose-800">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center space-x-1 text-amber-400 text-xs mb-1">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span className="font-bold">{product.rating || '4.8'}</span>
            <span className="text-slate-500">({product.numReviews || '120'})</span>
          </div>

          <h4 className="font-bold text-sm text-white line-clamp-1 group-hover:text-indigo-400 transition">
            {product.name}
          </h4>

          <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Pricing */}
        <div>
          <div className="flex items-baseline space-x-2">
            <span className="text-lg font-extrabold text-white">
              ${(product.discountPrice || product.price).toFixed(2)}
            </span>
            {isDiscounted && (
              <span className="text-xs text-slate-500 line-through">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/80">
          <button
            onClick={() => onAskAI && onAskAI(product)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center justify-center space-x-1 transition"
          >
            <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
            <span>Ask AI</span>
          </button>
          
          <button
            onClick={() => onQuickBuy && onQuickBuy(product)}
            className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center space-x-1 transition shadow-sm"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};
