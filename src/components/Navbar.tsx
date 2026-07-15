import React from "react";
import { ShoppingBag } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export default function Navbar({
  cartCount,
  onOpenCart
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-blue-100/80 backdrop-blur-md bg-opacity-95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg flex items-center justify-center">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-blue-950 font-sans">
                SIDDIQUE <span className="text-blue-600 font-medium">CLOTHES</span>
              </h1>
              <p className="text-[10px] text-blue-500 tracking-wider uppercase font-mono leading-none">
                Elite Minimalist Fashion
              </p>
            </div>
          </div>

          {/* Nav Controls */}
          <div className="flex items-center gap-4">
            {/* Cart Trigger */}
            <button
              id="cart-trigger-btn"
              onClick={onOpenCart}
              className="relative p-2.5 text-blue-950 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all duration-200"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
