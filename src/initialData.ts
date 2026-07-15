import { Outfit } from "./types";

export const NEPAL_DISTRICTS = [
  "Achham", "Arghakhanchi", "Baglung", "Baitadi", "Bajhang", "Bajura", "Banke", 
  "Bara", "Bardiya", "Bhaktapur", "Bhojpur", "Chitwan", "Dadeldhura", "Dailekh", 
  "Dang", "Darchula", "Dhading", "Dhankuta", "Dhanusha", "Dolakha", "Dolpa", 
  "Doti", "Gorkha", "Gulmi", "Humla", "Ilam", "Jajarkot", "Jhapa", "Kailali", 
  "Kalikot", "Kanchanpur", "Kapilvastu", "Kaski", "Kathmandu", "Kavrepalanchok", 
  "Khotang", "Lalitpur", "Lamjung", "Mahottari", "Makwanpur", "Manang", "Morand", 
  "Mugu", "Mustang", "Myagdi", "Nawalpur", "Nuwakot", "Okhaldhunga", "Palpa", 
  "Panchthar", "Parbat", "Parsa", "Pyuthan", "Ramechhap", "Rasuwa", "Rautahat", 
  "Rolpa", "Rukum East", "Rukum West", "Rupandehi", "Salyan", "Sankhuwasabha", 
  "Saptari", "Sarlahi", "Sindhuli", "Sindhupalchok", "Siraha", "Solukhumbu", 
  "Sunsari", "Surkhet", "Syangja", "Tanahu", "Taplejung", "Terhathum", "Udayapur"
];

export const INITIAL_OUTFITS: Outfit[] = [
  {
    id: "outfit-1",
    name: "Classic Blue Cotton Oxford Shirt",
    description: "Premium casual button-down oxford shirt crafted from pure long-staple cotton. Breathable, durable, and highly versatile.",
    category: "Shirts",
    price: 2450,
    imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=600",
    inventory: 24,
    colors: ["Sky Blue", "White", "Navy"],
    sizes: ["S", "M", "L", "XL"],
    style: "Casual",
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5
  },
  {
    id: "outfit-2",
    name: "Minimalist Off-White Crewneck Tee",
    description: "Heavyweight organic cotton t-shirt with a refined modern fit and robust rib neck. The ultimate styling foundation.",
    category: "Shirts",
    price: 1200,
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600",
    inventory: 40,
    colors: ["White", "Charcoal", "Olive"],
    sizes: ["M", "L", "XL"],
    style: "Minimalist",
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3
  },
  {
    id: "outfit-3",
    name: "Slim Fit Cotton Chino Pants",
    description: "Finely woven stretch cotton chinos in deep navy. Offers superb comfort and transits effortlessly from work to dinner.",
    category: "Pants",
    price: 2890,
    imageUrl: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=600",
    inventory: 15,
    colors: ["Navy Blue", "Beige", "Black"],
    sizes: ["30", "32", "34", "36"],
    style: "Minimalist",
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2
  },
  {
    id: "outfit-4",
    name: "Signature Blue Summer Wrap Dress",
    description: "Lightweight, airy wrap dress featuring a beautiful minimalist pattern in soft blue. Perfect for sunny days and outdoor gatherings.",
    category: "Dresses",
    price: 3500,
    imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80&w=600",
    inventory: 8,
    colors: ["Cobalt Blue", "Pastel Blue", "Navy"],
    sizes: ["S", "M", "L"],
    style: "Casual",
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 8
  },
  {
    id: "outfit-5",
    name: "Unstructured Navy Cotton Blazer",
    description: "A relaxed, unstructured casual blazer that provides sharp contours without the rigid structure of traditional formal jackets.",
    category: "Jackets",
    price: 4950,
    imageUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=600",
    inventory: 12,
    colors: ["Navy Blue", "Dark Gray"],
    sizes: ["M", "L", "XL"],
    style: "Formal",
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 10
  }
];
