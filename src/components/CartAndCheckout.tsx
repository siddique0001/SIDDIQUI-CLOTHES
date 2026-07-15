import React, { useState } from "react";
import { X, Trash2, ShoppingCart, MapPin, CheckCircle2, FileText, Smartphone } from "lucide-react";
import { CartItem, Order, Outfit } from "../types";
import { NEPAL_DISTRICTS } from "../initialData";

interface CartAndCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onPlaceOrder: (orderData: Omit<Order, "id" | "createdAt" | "status">) => Promise<Order>;
}

export default function CartAndCheckout({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder
}: CartAndCheckoutProps) {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Kathmandu");
  const [tole, setTole] = useState("");
  const [ward, setWard] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.outfit.price * item.quantity,
    0
  );

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setSubmitting(true);
    try {
      const items = cartItems.map((item) => ({
        outfitId: item.outfit.id,
        name: item.outfit.name,
        price: item.outfit.price,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        imageUrl: item.outfit.imageUrl
      }));

      const coordinates = lat && lng ? { lat, lng } : undefined;

      const orderData: Omit<Order, "id" | "createdAt" | "status"> = {
        customerName: name,
        email,
        phone,
        district,
        tole,
        ward,
        coordinates,
        items,
        totalAmount,
        paymentMethod: "COD"
      };

      const result = await onPlaceOrder(orderData);
      setPlacedOrder(result);
      setIsCheckingOut(false);
    } catch (error) {
      console.error("Order submission failed:", error);
      alert("Order submission failed. Please verify fields or try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setPlacedOrder(null);
    setIsCheckingOut(false);
    setName("");
    setEmail("");
    setPhone("");
    setDistrict("Kathmandu");
    setTole("");
    setWard("");
    setLat("");
    setLng("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div className="absolute inset-0 overflow-hidden">
        {/* Backdrop */}
        <div
          onClick={onClose}
          className="absolute inset-0 bg-blue-950/40 backdrop-blur-xs transition-opacity duration-300"
        ></div>

        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div className="pointer-events-auto w-screen max-w-md transform transition duration-500 ease-in-out sm:duration-700">
            <div className="flex h-full flex-col bg-white shadow-2xl overflow-y-auto">
              
              {/* Header */}
              <div className="px-6 py-5 bg-gradient-to-r from-blue-600 to-blue-700 text-white flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  <h2 className="text-lg font-bold">
                    {placedOrder ? "Order Receipt" : isCheckingOut ? "Checkout (COD Only)" : "Your Shopping Cart"}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-md text-blue-100 hover:text-white hover:bg-blue-800 p-1.5 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Success Screen after Placing Order */}
              {placedOrder ? (
                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div className="space-y-6 text-center">
                    <div className="inline-flex p-4 bg-green-50 text-green-600 rounded-full border border-green-100 mb-2">
                      <CheckCircle2 className="h-12 w-12" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-blue-950">Order Placed Successfully!</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Thank you for shopping at <strong>SIDDIQUE CLOTHES</strong>! Your Cash on Delivery order is verified.
                      </p>
                    </div>

                    {/* Receipt Details */}
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left space-y-3 font-sans">
                      <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
                        <span className="text-xs font-mono text-gray-500">Order ID: #{placedOrder.id}</span>
                        <span className="text-xs text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded">COD INITIATED</span>
                      </div>
                      
                      <div className="text-xs text-gray-700 space-y-1">
                        <p><strong>Customer:</strong> {placedOrder.customerName}</p>
                        <p><strong>Phone:</strong> {placedOrder.phone}</p>
                        <p><strong>Nepalese Shipping Address:</strong></p>
                        <p className="text-blue-950 bg-blue-50/40 p-2 rounded border border-blue-100/50">
                          District: {placedOrder.district}, Ward No: {placedOrder.ward}, Tole: {placedOrder.tole}
                          {placedOrder.coordinates && ` (${placedOrder.coordinates.lat}, ${placedOrder.coordinates.lng})`}
                        </p>
                      </div>

                      {/* Items */}
                      <div className="border-t border-slate-200/60 pt-3 space-y-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Items Purchased:</span>
                        {placedOrder.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-gray-800">
                            <span>{item.name} ({item.selectedSize} / {item.selectedColor}) x{item.quantity}</span>
                            <span className="font-semibold">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>

                      {/* Total */}
                      <div className="border-t border-slate-200/60 pt-2.5 flex justify-between items-center">
                        <span className="text-xs font-bold text-blue-950">Grand Total (COD):</span>
                        <span className="text-sm font-extrabold text-blue-600">Rs. {placedOrder.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    id="finish-order-btn"
                    onClick={handleReset}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Continue Shopping</span>
                  </button>
                </div>
              ) : isCheckingOut ? (
                /* Checkout Form Screen */
                <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col justify-between overflow-y-auto">
                  <div className="p-6 space-y-4">
                    <h3 className="text-sm font-bold text-blue-900 uppercase tracking-widest border-b border-blue-100 pb-2 flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" />
                      <span>Shipping & Nepal Address</span>
                    </h3>

                    {/* Customer Info */}
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-blue-900 mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl text-sm text-blue-950"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-blue-900 mb-1">Email</label>
                          <input
                            type="email"
                            required
                            placeholder="yourname@gmail.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3.5 py-2.5 border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl text-sm text-blue-950"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-blue-900 mb-1">Phone Number</label>
                          <input
                            type="tel"
                            required
                            placeholder="e.g., 98XXXXXXXX"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full px-3.5 py-2.5 border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl text-sm text-blue-950"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Shipping Address Nepal Specific */}
                    <div className="space-y-3 pt-2">
                      <div>
                        <label className="block text-xs font-semibold text-blue-900 mb-1">Select District (Nepal)</label>
                        <select
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl text-sm text-blue-950"
                        >
                          {NEPAL_DISTRICTS.map((dist) => (
                            <option key={dist} value={dist}>
                              {dist}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-blue-900 mb-1">Ward Number</label>
                          <input
                            type="number"
                            required
                            placeholder="e.g. 3"
                            value={ward}
                            onChange={(e) => setWard(e.target.value)}
                            className="w-full px-3.5 py-2.5 border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl text-sm text-blue-950"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-blue-900 mb-1">Tole / Village</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. New Baneshwor"
                            value={tole}
                            onChange={(e) => setTole(e.target.value)}
                            className="w-full px-3.5 py-2.5 border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl text-sm text-blue-950"
                          />
                        </div>
                      </div>

                      <div className="border-t border-dashed border-blue-100 pt-3">
                        <label className="block text-xs font-bold text-blue-900 mb-1">Location Coordinates (Optional)</label>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <input
                              type="text"
                              placeholder="Latitude (e.g. 27.700)"
                              value={lat}
                              onChange={(e) => setLat(e.target.value)}
                              className="w-full px-3.5 py-2.5 border border-blue-50 focus:outline-none focus:ring-1 focus:ring-blue-500 rounded-xl text-xs text-blue-950"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              placeholder="Longitude (e.g. 85.324)"
                              value={lng}
                              onChange={(e) => setLng(e.target.value)}
                              className="w-full px-3.5 py-2.5 border border-blue-50 focus:outline-none focus:ring-1 focus:ring-blue-500 rounded-xl text-xs text-blue-950"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Payment Lock */}
                    <div className="bg-blue-50 p-3 rounded-2xl border border-blue-100 text-xs text-blue-900 flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-blue-600 flex-shrink-0" />
                      <div>
                        <span className="font-bold">COD Enabled:</span> Cash on Delivery is currently the exclusive payment mode for standard deliveries in Nepal.
                      </div>
                    </div>
                  </div>

                  {/* Submit Action */}
                  <div className="border-t border-blue-100 p-6 bg-slate-50 space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 font-medium">Order Total (with delivery)</span>
                      <span className="font-extrabold text-blue-950">Rs. {totalAmount.toLocaleString()}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setIsCheckingOut(false)}
                        className="w-full py-3 px-4 border border-blue-200 text-blue-700 rounded-xl hover:bg-blue-50 text-xs font-bold transition-all"
                      >
                        Back to Cart
                      </button>
                      <button
                        id="submit-cod-order-btn"
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3 px-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 text-xs font-bold transition-all flex items-center justify-center gap-1.5 disabled:opacity-80"
                      >
                        {submitting ? "Placing Order..." : "Confirm COD Order"}
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                /* Shopping Cart List Screen */
                <div className="flex-1 flex flex-col justify-between overflow-y-auto">
                  {cartItems.length === 0 ? (
                    <div className="p-10 text-center space-y-4 flex-1 flex flex-col items-center justify-center">
                      <div className="p-4 bg-blue-50 text-blue-500 rounded-full border border-blue-100/50">
                        <ShoppingCart className="h-10 w-10" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-blue-950">Your Cart is Empty</h3>
                        <p className="text-xs text-gray-400 mt-1 max-w-[200px] mx-auto">
                          Add luxury outfits or let the AI stylist recommend the perfect look.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 space-y-4 divide-y divide-blue-50/80 flex-1 overflow-y-auto">
                      {cartItems.map((item, index) => (
                        <div key={index} className="flex gap-4 pt-4 first:pt-0">
                          <img
                            src={item.outfit.imageUrl}
                            alt={item.outfit.name}
                            referrerPolicy="no-referrer"
                            className="w-20 h-24 object-cover rounded-xl border border-blue-100/40 bg-white"
                          />
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start">
                                <h4 className="font-bold text-sm text-blue-950 truncate pr-2">
                                  {item.outfit.name}
                                </h4>
                                <button
                                  id={`remove-cart-item-${index}`}
                                  onClick={() => onRemoveItem(index)}
                                  className="text-red-400 hover:text-red-600 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Size: <span className="font-bold text-blue-900">{item.selectedSize}</span> | Color: <span className="font-bold text-blue-900">{item.selectedColor}</span>
                              </p>
                              <p className="text-xs font-bold text-blue-600 mt-1">
                                Rs. {item.outfit.price.toLocaleString()}
                              </p>
                            </div>

                            {/* Quantity Controls */}
                            <div className="flex justify-between items-center mt-2">
                              <span className="text-[10px] text-gray-400 font-mono">
                                Max stock: {item.outfit.inventory}
                              </span>
                              <div className="flex items-center border border-blue-100 rounded-lg overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                                  className="px-2 py-0.5 bg-blue-50/50 hover:bg-blue-100 text-blue-900 font-bold transition-colors"
                                >
                                  -
                                </button>
                                <span className="px-3 py-0.5 text-xs font-bold text-blue-950">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                                  className="px-2 py-0.5 bg-blue-50/50 hover:bg-blue-100 text-blue-900 font-bold transition-colors"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Footer Totals */}
                  {cartItems.length > 0 && (
                    <div className="border-t border-blue-100 p-6 bg-slate-50 space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Subtotal</span>
                          <span>Rs. {totalAmount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Delivery Fee (COD)</span>
                          <span className="text-green-600 font-semibold">FREE</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-blue-100/60 text-sm font-bold text-blue-950">
                          <span>Order Total</span>
                          <span>Rs. {totalAmount.toLocaleString()}</span>
                        </div>
                      </div>

                      <button
                        id="checkout-proceed-btn"
                        onClick={() => setIsCheckingOut(true)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                      >
                        <span>Proceed to COD Checkout</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
