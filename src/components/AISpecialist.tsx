import React, { useState } from "react";
import { Sparkles, Loader2, ArrowRight, Check, Plus } from "lucide-react";
import { Outfit, Recommendation } from "../types";

interface AISpecialistProps {
  inventory: Outfit[];
  onAddToCart: (outfit: Outfit, size: string, color: string) => void;
}

export default function AISpecialist({ inventory, onAddToCart }: AISpecialistProps) {
  const [styleInput, setStyleInput] = useState("");
  const [gender, setGender] = useState("Any");
  const [occasion, setOccasion] = useState("Everyday Casual");
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addedItemIds, setAddedItemIds] = useState<string[]>([]);

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setRecommendations(null);

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          styleInput,
          gender,
          occasion,
          inventory,
        }),
      });

      const data = await response.json();
      if (data.success && data.recommendations) {
        setRecommendations(data.recommendations);
      } else {
        throw new Error(data.error || "Failed to fetch style recommendations.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Unable to connect with your AI Stylist. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const findOutfitById = (id: string): Outfit | undefined => {
    return inventory.find((item) => item.id === id);
  };

  const handleQuickAdd = (outfit: Outfit) => {
    const defaultSize = outfit.sizes[0] || "M";
    const defaultColor = outfit.colors[0] || "Blue";
    onAddToCart(outfit, defaultSize, defaultColor);
    setAddedItemIds((prev) => [...prev, outfit.id]);
    setTimeout(() => {
      setAddedItemIds((prev) => prev.filter((id) => id !== outfit.id));
    }, 2000);
  };

  return (
    <div className="bg-gradient-to-br from-blue-50/50 to-white border border-blue-100 rounded-3xl p-6 md:p-8 shadow-sm">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100/80 text-blue-600 rounded-xl">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-blue-950 font-sans">
              Siddique AI Outfit Stylist
            </h2>
            <p className="text-xs text-blue-500 font-medium">
              Discover matching outfit ensembles calibrated to your style & occasion
            </p>
          </div>
        </div>

        <form onSubmit={handleRecommend} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-blue-900 uppercase tracking-wider mb-1.5">
              Describe your personal style / color preferences
            </label>
            <input
              type="text"
              required
              value={styleInput}
              onChange={(e) => setStyleInput(e.target.value)}
              placeholder="e.g. Minimalist white tee with blue linen shirt layered, relaxed fit"
              className="w-full px-4 py-3 bg-white border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl text-sm placeholder-gray-400 transition-all text-blue-950"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-blue-900 uppercase tracking-wider mb-1.5">
                Target Fit / Style
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl text-sm text-blue-950"
              >
                <option value="Any">Unisex / Any</option>
                <option value="Menswear">Menswear</option>
                <option value="Womenswear">Womenswear</option>
                <option value="Minimalist">Minimalist / Gender Neutral</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-blue-900 uppercase tracking-wider mb-1.5">
                Occasion / Gathering
              </label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl text-sm text-blue-950"
              >
                <option value="Everyday Casual">Everyday Casual</option>
                <option value="Formal Workwear">Office / Formal Workwear</option>
                <option value="Nepali Festival">Nepali Festival / Traditional</option>
                <option value="Active & Outdoors">Active & Outdoors</option>
                <option value="Streetwear Trend">Streetwear & Night out</option>
              </select>
            </div>
          </div>

          <button
            id="ai-stylist-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm py-3 px-6 rounded-xl transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 disabled:opacity-75"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>AI Stylist is styling your outfit...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate Recommendations</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-600 border border-red-100 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* AI Recommendations Result Display */}
        {recommendations && (
          <div className="mt-6 space-y-6 animate-fade-in">
            <h3 className="text-sm font-bold text-blue-900 uppercase tracking-widest border-b border-blue-100 pb-2">
              Curated Style Ensembles
            </h3>

            {recommendations.map((rec, index) => (
              <div
                key={index}
                className="bg-white border border-blue-100 p-5 rounded-2xl shadow-sm space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-blue-950 text-base">{rec.title}</h4>
                    <p className="text-xs text-gray-600 mt-1">{rec.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-1 justify-end max-w-[150px]">
                    {rec.matchingColors.map((color, cIdx) => (
                      <span
                        key={cIdx}
                        className="bg-blue-50 text-blue-600 text-[10px] px-2 py-0.5 rounded-full font-semibold border border-blue-100/50"
                      >
                        {color}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-blue-50/40 p-3 rounded-xl border border-blue-100/50 text-xs text-blue-950">
                  <span className="font-bold text-blue-900 block mb-1">Stylist Coordination Tip:</span>
                  {rec.stylingTips}
                </div>

                {/* Suggested Storefront Items */}
                {rec.suggestedItemIds && rec.suggestedItemIds.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-blue-900 block uppercase tracking-wider mb-2">
                      Suggested Matching Items from Storefront:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {rec.suggestedItemIds.map((itemId) => {
                        const outfit = findOutfitById(itemId);
                        if (!outfit) return null;
                        const isAdded = addedItemIds.includes(outfit.id);

                        return (
                          <div
                            key={outfit.id}
                            className="flex items-center gap-3 p-2 bg-slate-50 border border-slate-100 rounded-xl hover:border-blue-200 transition-colors"
                          >
                            <img
                              src={outfit.imageUrl}
                              alt={outfit.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-lg object-cover bg-white"
                            />
                            <div className="flex-1 min-w-0">
                              <h5 className="font-bold text-xs text-blue-950 truncate">
                                {outfit.name}
                              </h5>
                              <p className="text-[11px] text-blue-600 font-semibold">
                                Rs. {outfit.price.toLocaleString()}
                              </p>
                              <p className="text-[10px] text-gray-500">
                                Stock: {outfit.inventory}
                              </p>
                            </div>
                            <button
                              id={`quick-add-${outfit.id}`}
                              onClick={() => handleQuickAdd(outfit)}
                              disabled={outfit.inventory <= 0}
                              className={`p-1.5 rounded-lg border transition-all ${
                                isAdded
                                  ? "bg-green-500 border-green-500 text-white"
                                  : outfit.inventory <= 0
                                  ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                                  : "bg-white border-blue-200 text-blue-600 hover:bg-blue-600 hover:text-white"
                              }`}
                            >
                              {isAdded ? (
                                <Check className="h-4 w-4" />
                              ) : (
                                <Plus className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
