export interface Outfit {
  id: string;
  name: string;
  description: string;
  category: "Shirts" | "Pants" | "Dresses" | "Jackets" | "Suits" | "Activewear" | "Traditional" | "Other";
  price: number;
  imageUrl: string;
  inventory: number; // Real-time quantity tracker
  colors: string[];
  sizes: string[];
  style: "Casual" | "Formal" | "Minimalist" | "Traditional" | "Sporty" | "Streetwear";
  createdAt: number;
}

export interface CartItem {
  outfit: Outfit;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  district: string;
  tole: string;
  ward: string;
  coordinates?: {
    lat?: string;
    lng?: string;
  };
  items: {
    outfitId: string;
    name: string;
    price: number;
    quantity: number;
    selectedSize: string;
    selectedColor: string;
    imageUrl: string;
  }[];
  totalAmount: number;
  paymentMethod: "COD";
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: number;
}

export interface AdminNotification {
  id: string;
  message: string;
  type: "new_order" | "low_stock";
  read: boolean;
  createdAt: number;
}

export interface Recommendation {
  title: string;
  description: string;
  matchingColors: string[];
  stylingTips: string;
  suggestedItemIds: string[];
}
