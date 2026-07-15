import React, { useState, useEffect } from "react";
import { onValue, set, push, ref, update, remove } from "firebase/database";
import { ShoppingBag, Sparkles, Filter, Info, X, Check, HelpCircle } from "lucide-react";

import { database, dbRef, getLocalStorageData, setLocalStorageData } from "./firebase";
import { Outfit, CartItem, Order, AdminNotification } from "./types";
import { INITIAL_OUTFITS, NEPAL_DISTRICTS } from "./initialData";

import Navbar from "./components/Navbar";
import AISpecialist from "./components/AISpecialist";
import OutfitCard from "./components/OutfitCard";
import CartAndCheckout from "./components/CartAndCheckout";

export default function App() {
  // Navigation & View states
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeStyle, setActiveStyle] = useState<string>("All");

  // Primary data states
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [quickViewOutfit, setQuickViewOutfit] = useState<Outfit | null>(null);

  // Quick View selected options
  const [qvSize, setQvSize] = useState("");
  const [qvColor, setQvColor] = useState("");
  const [qvAdded, setQvAdded] = useState(false);

  // Sync state helpers to ensure seamless Offline Fallback
  useEffect(() => {
    // 1. Listen to Outfits
    const unsubscribeOutfits = onValue(
      dbRef.outfits(),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const outfitList: Outfit[] = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          }));
          setOutfits(outfitList);
          setLocalStorageData("outfits", outfitList);
        } else {
          // If empty in Firebase, seed INITIAL_OUTFITS
          INITIAL_OUTFITS.forEach((outfit) => {
            const newRef = push(dbRef.outfits());
            set(newRef, { ...outfit, id: newRef.key });
          });
        }
      },
      (error) => {
        console.warn("Firebase Read Error (Using local fallback):", error);
        const local = getLocalStorageData<Outfit[]>("outfits", INITIAL_OUTFITS);
        setOutfits(local);
      }
    );

    // 2. Listen to Orders
    const unsubscribeOrders = onValue(
      dbRef.orders(),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const orderList: Order[] = Object.keys(data)
            .map((key) => ({
              id: key,
              ...data[key],
            }))
            .sort((a, b) => b.createdAt - a.createdAt);
          setOrders(orderList);
          setLocalStorageData("orders", orderList);
        } else {
          setOrders([]);
        }
      },
      (error) => {
        console.warn("Firebase Orders Listen Error:", error);
        setOrders(getLocalStorageData<Order[]>("orders", []));
      }
    );

    // 3. Listen to Notifications
    const unsubscribeNotifications = onValue(
      dbRef.notifications(),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const notifList: AdminNotification[] = Object.keys(data)
            .map((key) => ({
              id: key,
              ...data[key],
            }))
            .sort((a, b) => b.createdAt - a.createdAt);
          setNotifications(notifList);
        } else {
          setNotifications([]);
        }
      },
      (error) => {
        console.warn("Firebase Notifications Listen Error:", error);
      }
    );

    // Load Cart Items
    setCartItems(getLocalStorageData<CartItem[]>("cart", []));

    return () => {
      unsubscribeOutfits();
      unsubscribeOrders();
      unsubscribeNotifications();
    };
  }, []);

  // Sync Cart to localStorage on change
  useEffect(() => {
    setLocalStorageData("cart", cartItems);
  }, [cartItems]);

  // Handle Adding to Cart
  const handleAddToCart = (outfit: Outfit, size: string, color: string) => {
    setCartItems((prev) => {
      // Check if exact outfit + size + color combo already exists
      const existingIdx = prev.findIndex(
        (item) =>
          item.outfit.id === outfit.id &&
          item.selectedSize === size &&
          item.selectedColor === color
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + 1;
        // Enforce inventory stock limit
        if (newQty <= outfit.inventory) {
          updated[existingIdx].quantity = newQty;
        }
        return updated;
      } else {
        return [...prev, { outfit, selectedSize: size, selectedColor: color, quantity: 1 }];
      }
    });
  };

  // Update Cart Quantities
  const handleUpdateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(index);
      return;
    }

    setCartItems((prev) => {
      const updated = [...prev];
      const outfit = updated[index].outfit;
      if (quantity <= outfit.inventory) {
        updated[index].quantity = quantity;
      }
      return updated;
    });
  };

  // Remove Cart Item
  const handleRemoveCartItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  // PLACE ORDER
  const handlePlaceOrder = async (orderData: Omit<Order, "id" | "createdAt" | "status">): Promise<Order> => {
    // 1. Create unique ID and order structure
    const newOrderRef = push(dbRef.orders());
    const orderId = newOrderRef.key || `O-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const completeOrder: Order = {
      ...orderData,
      id: orderId,
      status: "pending",
      createdAt: Date.now(),
    };

    try {
      // 2. Upload order to Firebase Realtime DB
      await set(newOrderRef, completeOrder);

      // 3. Decrement stock for purchased items
      for (const item of orderData.items) {
        const originalOutfit = outfits.find((o) => o.id === item.outfitId);
        if (originalOutfit) {
          const newStock = Math.max(0, originalOutfit.inventory - item.quantity);
          await update(dbRef.outfit(item.outfitId), { inventory: newStock });

          // If stock reaches extremely low levels, push critical notification
          if (newStock < 5) {
            const alertRef = push(dbRef.notifications());
            await set(alertRef, {
              id: alertRef.key,
              message: `⚠️ Alert: Low Stock for '${originalOutfit.name}' (${newStock} items remaining).`,
              type: "low_stock",
              read: false,
              createdAt: Date.now(),
            });
          }
        }
      }

      // 4. Create real-time notification for the Admin panel
      const notifRef = push(dbRef.notifications());
      await set(notifRef, {
        id: notifRef.key,
        message: `🎉 New Order placed by ${orderData.customerName} for Rs. ${orderData.totalAmount.toLocaleString()}!`,
        type: "new_order",
        read: false,
        createdAt: Date.now(),
      });

      // Clear Cart
      setCartItems([]);
      return completeOrder;
    } catch (e) {
      console.error("Firebase placement error. Simulating order completion locally:", e);
      // Local Fallback simulation if Firebase breaks
      const localOrders = [...orders, completeOrder];
      setOrders(localOrders);
      setLocalStorageData("orders", localOrders);

      // Locally update stock counts
      const updatedOutfits = outfits.map((outfit) => {
        const orderItem = orderData.items.find((it) => it.outfitId === outfit.id);
        if (orderItem) {
          return { ...outfit, inventory: Math.max(0, outfit.inventory - orderItem.quantity) };
        }
        return outfit;
      });
      setOutfits(updatedOutfits);
      setLocalStorageData("outfits", updatedOutfits);

      // Push local alert notification
      const localNotif: AdminNotification = {
        id: `N-${Date.now()}`,
        message: `🎉 New Order placed by ${orderData.customerName} for Rs. ${orderData.totalAmount.toLocaleString()}!`,
        type: "new_order",
        read: false,
        createdAt: Date.now(),
      };
      setNotifications((prev) => [localNotif, ...prev]);

      // Clear Cart
      setCartItems([]);
      return completeOrder;
    }
  };

  // UPLOAD OUTFIT (Admin)
  const handleUploadOutfit = async (newOutfit: Omit<Outfit, "id" | "createdAt">) => {
    try {
      const newRef = push(dbRef.outfits());
      const outfitId = newRef.key || `OUTFIT-${Date.now()}`;
      const payload: Outfit = {
        ...newOutfit,
        id: outfitId,
        createdAt: Date.now(),
      };
      await set(newRef, payload);
    } catch (e) {
      console.error("Firebase upload failed, saving locally:", e);
      const outfitId = `OUTFIT-${Date.now()}`;
      const payload: Outfit = {
        ...newOutfit,
        id: outfitId,
        createdAt: Date.now(),
      };
      const local = [payload, ...outfits];
      setOutfits(local);
      setLocalStorageData("outfits", local);
    }
  };

  // UPDATE OUTFIT (Admin Quick-edit)
  const handleUpdateOutfit = async (id: string, updatedFields: Partial<Outfit>) => {
    try {
      await update(dbRef.outfit(id), updatedFields);
    } catch (e) {
      console.error("Firebase update failed, updating locally:", e);
      const local = outfits.map((item) => (item.id === id ? { ...item, ...updatedFields } : item));
      setOutfits(local);
      setLocalStorageData("outfits", local);
    }
  };

  // DELETE OUTFIT (Admin)
  const handleDeleteOutfit = async (id: string) => {
    try {
      await remove(dbRef.outfit(id));
    } catch (e) {
      console.error("Firebase deletion failed, removing locally:", e);
      const local = outfits.filter((item) => item.id !== id);
      setOutfits(local);
      setLocalStorageData("outfits", local);
    }
  };

  // UPDATE ORDER STATUS (Admin)
  const handleUpdateOrderStatus = async (orderId: string, status: Order["status"]) => {
    try {
      await update(dbRef.order(orderId), { status });
    } catch (e) {
      console.error("Firebase status update failed, setting locally:", e);
      const local = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
      setOrders(local);
      setLocalStorageData("orders", local);
    }
  };

  // CLEAR ALL NOTIFICATIONS
  const handleClearNotifications = async () => {
    try {
      await remove(dbRef.notifications());
    } catch (e) {
      console.error(e);
      setNotifications([]);
    }
  };

  // Open Quick View Modal and prefill selections
  const handleOpenQuickView = (outfit: Outfit) => {
    setQuickViewOutfit(outfit);
    setQvSize(outfit.sizes[0] || "M");
    setQvColor(outfit.colors[0] || "Blue");
    setQvAdded(false);
  };

  const handleQvAddToCart = () => {
    if (!quickViewOutfit) return;
    handleAddToCart(quickViewOutfit, qvSize, qvColor);
    setQvAdded(true);
    setTimeout(() => {
      setQvAdded(false);
      setQuickViewOutfit(null);
    }, 1500);
  };

  // Filter outfits
  const filteredOutfits = outfits.filter((outfit) => {
    const matchesCategory = activeCategory === "All" || outfit.category === activeCategory;
    const matchesStyle = activeStyle === "All" || outfit.style === activeStyle;
    return matchesCategory && matchesStyle;
  });

  const categoriesList = ["All", "Shirts", "Pants", "Dresses", "Jackets", "Suits", "Traditional"];
  const stylesList = ["All", "Casual", "Formal", "Minimalist", "Traditional", "Streetwear"];

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-800 antialiased selection:bg-blue-100 selection:text-blue-800">
      {/* Dynamic Header & Navigation */}
      <Navbar
        cartCount={cartItems.reduce((sum, i) => sum + i.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* SHOPPING STOREFRONT VIEW */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        
        {/* Welcome Banner */}
        <section className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-3xl p-6 md:p-10 text-white shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
          <div className="space-y-4 max-w-xl z-10 text-center md:text-left">
            <span className="bg-blue-500/50 backdrop-blur-md text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-blue-400/30">
              Exclusive Collection
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              Perfect Outfits Designed For Your Unique Style
            </h2>
            <p className="text-sm text-blue-100 font-light">
              Discover clean, premium, and sophisticated garments at Siddique Clothes. Use our bespoke AI Fashion Stylist below to auto-curate outfit combinations.
            </p>
          </div>
          
          <div className="relative w-full max-w-[280px] aspect-square bg-blue-700/40 border border-blue-500/30 rounded-2xl flex flex-col justify-center p-6 text-center shadow-inner z-10">
            <div className="absolute -top-3 -right-3 p-2 bg-yellow-400 text-blue-950 font-bold rounded-lg text-[10px] uppercase tracking-wider animate-bounce shadow">
              AI Enabled
            </div>
            <Sparkles className="h-8 w-8 text-yellow-300 mx-auto mb-3" />
            <h3 className="font-bold text-sm">Need Style Recommendations?</h3>
            <p className="text-xs text-blue-100 mt-1 mb-4 leading-relaxed">
              Describe your mood or occasion and get tailored clothing advice live!
            </p>
            <a
              href="#ai-stylist-section"
              className="bg-white hover:bg-blue-50 text-blue-700 text-xs font-bold py-2 px-4 rounded-xl shadow-xs transition-all"
            >
              Launch AI Stylist
            </a>
          </div>

          {/* Decorative background vectors */}
          <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-blue-500/10 blur-xl"></div>
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-blue-400/10 blur-xl"></div>
        </section>

        {/* AI Stylist Assistant Widget */}
        <section id="ai-stylist-section" className="scroll-mt-20">
          <AISpecialist inventory={outfits} onAddToCart={handleAddToCart} />
        </section>

        {/* Product Listing Section */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-blue-100/60 pb-5">
            <div>
              <h3 className="text-xl font-bold text-blue-950">
                Explore Curated Outfits
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Showing {filteredOutfits.length} sophisticated clothing pieces
              </p>
            </div>

            {/* Filtering Controls */}
            <div className="space-y-2.5 w-full md:w-auto">
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] font-bold text-blue-900 uppercase tracking-widest font-mono mr-2 flex items-center gap-1">
                  <Filter className="h-3 w-3" />
                  <span>Category:</span>
                </span>
                {categoriesList.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                      activeCategory === cat
                        ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                        : "bg-white border-blue-50 text-blue-900 hover:border-blue-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] font-bold text-blue-900 uppercase tracking-widest font-mono mr-2 flex items-center gap-1">
                  <Filter className="h-3 w-3" />
                  <span>Style Vibe:</span>
                </span>
                {stylesList.map((st) => (
                  <button
                    key={st}
                    onClick={() => setActiveStyle(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                      activeStyle === st
                        ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                        : "bg-white border-blue-50 text-blue-900 hover:border-blue-200"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Outfits Grid */}
          {filteredOutfits.length === 0 ? (
            <div className="py-16 text-center text-gray-400 bg-white border border-blue-50 rounded-3xl">
              No items match your active filters. Try clearing selections.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {filteredOutfits.map((outfit) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  onAddToCart={handleAddToCart}
                  onOpenQuickView={handleOpenQuickView}
                />
              ))}
            </div>
          )}
        </section>

        {/* Store assurances */}
        <footer className="border-t border-blue-100/80 pt-10 pb-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center max-w-4xl mx-auto">
          <div className="space-y-1">
            <span className="font-bold text-blue-950 text-xs uppercase tracking-widest block">Nepal-wide Delivery</span>
            <p className="text-[11px] text-gray-400">Rapid shipping across all 77 districts with secure tracking</p>
          </div>
          <div className="space-y-1">
            <span className="font-bold text-blue-950 text-xs uppercase tracking-widest block">COD Security</span>
            <p className="text-[11px] text-gray-400">Pay cash only when your outfit is securely delivered to your doorstep</p>
          </div>
          <div className="space-y-1">
            <span className="font-bold text-blue-950 text-xs uppercase tracking-widest block">Premium Materials</span>
            <p className="text-[11px] text-gray-400">Guaranteed long-lasting premium combed cotton & linen weaves</p>
          </div>
        </footer>
      </main>

      {/* Cart & Checkout Drawer */}
      <CartAndCheckout
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* QUICK VIEW DETAILS MODAL */}
      {quickViewOutfit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setQuickViewOutfit(null)} className="absolute inset-0 bg-blue-950/40 backdrop-blur-xs"></div>
          <div className="relative bg-white rounded-3xl overflow-hidden max-w-2xl w-full shadow-2xl border border-blue-100 animate-zoom-in flex flex-col md:flex-row max-h-[90vh]">
            
            {/* Close button */}
            <button
              onClick={() => setQuickViewOutfit(null)}
              className="absolute top-4 right-4 z-10 p-1.5 bg-white/80 hover:bg-white rounded-full text-blue-950 border border-slate-100 transition-colors shadow-xs"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Left Column: Image */}
            <div className="w-full md:w-1/2 aspect-[3/4] md:aspect-auto bg-slate-50 relative">
              <img
                src={quickViewOutfit.imageUrl}
                alt={quickViewOutfit.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover bg-white"
              />
              <span className="absolute top-4 left-4 bg-blue-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                {quickViewOutfit.category}
              </span>
            </div>

            {/* Right Column: Specifications */}
            <div className="p-6 md:p-8 w-full md:w-1/2 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest font-mono">
                    {quickViewOutfit.style} Style
                  </span>
                  <h3 className="text-xl font-bold text-blue-950 mt-1">{quickViewOutfit.name}</h3>
                  <p className="text-lg font-extrabold text-blue-600 mt-1">
                    Rs. {quickViewOutfit.price.toLocaleString()}
                  </p>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed">
                  {quickViewOutfit.description}
                </p>

                {/* Size select */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block">Select Size:</span>
                  <div className="flex gap-1.5 flex-wrap">
                    {quickViewOutfit.sizes.map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setQvSize(sz)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                          qvSize === sz
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "bg-white border-blue-100 text-blue-900 hover:border-blue-200"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color select */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block">Select Color:</span>
                  <div className="flex gap-1.5 flex-wrap">
                    {quickViewOutfit.colors.map((cl) => (
                      <button
                        key={cl}
                        onClick={() => setQvColor(cl)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                          qvColor === cl
                            ? "bg-blue-50 border-blue-300 text-blue-700"
                            : "bg-white border-blue-50 text-blue-900 hover:border-blue-200"
                        }`}
                      >
                        {cl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-6 border-t border-slate-100 mt-6">
                <div className="flex justify-between text-xs text-gray-400 mb-2">
                  <span>Available Stock:</span>
                  <span className="font-bold text-blue-950">{quickViewOutfit.inventory} left</span>
                </div>
                <button
                  id="qv-add-to-cart-btn"
                  onClick={handleQvAddToCart}
                  disabled={quickViewOutfit.inventory <= 0}
                  className={`w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                    qvAdded
                      ? "bg-green-600 text-white"
                      : quickViewOutfit.inventory <= 0
                      ? "bg-gray-100 border border-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  {qvAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Added successfully!</span>
                    </>
                  ) : quickViewOutfit.inventory <= 0 ? (
                    <span>Out of Stock</span>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span>Add to Cart (COD)</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
