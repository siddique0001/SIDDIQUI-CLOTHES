import React, { useState } from "react";
import { Eye, ShoppingCart, Check, Info } from "lucide-react";
import { Outfit } from "../types";

interface OutfitCardProps {
  key?: React.Key;
  outfit: Outfit;
  onAddToCart: (outfit: Outfit, size: string, color: string) => void;
  onOpenQuickView: (outfit: Outfit) => void;
}

export default function OutfitCard({ outfit, onAddToCart, onOpenQuickView }: OutfitCardProps) {
  const [selectedSize, setSelectedSize] = useState(outfit.sizes[0] || "M");
  const [selectedColor, setSelectedColor] = useState(outfit.colors[0] || "Default");
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outfit.inventory <= 0) return;
    onAddToCart(outfit, selectedSize, selectedColor);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const getStockStatus = () => {
    if (outfit.inventory <= 0) {
      return { label: "Out of Stock", class: "bg-red-50 text-red-600 border-red-100" };
    }
    if (outfit.inventory < 5) {
      return { label: `Only ${outfit.inventory} Left`, class: "bg-amber-50 text-amber-600 border-amber-100 animate-pulse" };
    }
    return { label: "In Stock", class: "bg-green-50 text-green-600 border-green-100" };
  };

  const stockInfo = getStockStatus();

  return (
    <div
      id={`outfit-card-${outfit.id}`}
      onClick={() => onOpenQuickView(outfit)}
      className="group relative bg-white border border-blue-50 hover:border-blue-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Product Image */}
      <div className="relative aspect-[3/4] bg-slate-50 overflow-hidden">
        <img
          src={outfit.imageUrl}
          alt={outfit.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 bg-white"
        />

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-blue-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenQuickView(outfit);
            }}
            className="p-3 bg-white hover:bg-blue-600 hover:text-white rounded-full text-blue-950 shadow transition-colors duration-200"
            title="Quick View"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          <span className="bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
            {outfit.category}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shadow-sm ${stockInfo.class}`}>
            {stockInfo.label}
          </span>
        </div>
      </div>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest font-mono">
            {outfit.style} Style
          </span>
          <h3 className="font-bold text-sm text-blue-950 mt-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {outfit.name}
          </h3>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
            {outfit.description}
          </p>
        </div>

        {/* Selectors and Buy Button */}
        <div className="mt-4 pt-3 border-t border-blue-50">
          <div className="flex justify-between items-center mb-3">
            <span className="text-base font-extrabold text-blue-950">
              Rs. {outfit.price.toLocaleString()}
            </span>

            {/* Quick Sizing Buttons */}
            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
              {outfit.sizes.slice(0, 3).map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-6 h-6 rounded text-[10px] font-bold transition-all border ${
                    selectedSize === size
                      ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                      : "bg-white border-blue-100 text-blue-900 hover:border-blue-300"
                  }`}
                >
                  {size}
                </button>
              ))}
              {outfit.sizes.length > 3 && (
                <span className="text-[10px] text-gray-400 self-center pl-0.5">+{outfit.sizes.length - 3}</span>
              )}
            </div>
          </div>

          {/* Add to Cart button */}
          <button
            id={`add-to-cart-btn-${outfit.id}`}
            disabled={outfit.inventory <= 0}
            onClick={handleAddToCart}
            className={`w-full py-2.5 rounded-xl font-semibold text-xs tracking-wide transition-all shadow-sm flex items-center justify-center gap-2 ${
              added
                ? "bg-green-600 text-white shadow"
                : outfit.inventory <= 0
                ? "bg-gray-100 border border-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                : "bg-blue-600 hover:bg-blue-700 text-white hover:shadow"
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added!</span>
              </>
            ) : outfit.inventory <= 0 ? (
              <span>Out of Stock</span>
            ) : (
              <>
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
