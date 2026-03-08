export type Role = "admin" | "customer" | "vendor";

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  country?: string;
  companyName?: string;
  businessType?: string;
  verifiedSupplier?: boolean;
  address?: string;
  avatar?: string;
  role: Role;
  productCount?: number;
  avgRating?: number;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  icon?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  images: string[];
  stock: number;
  category: Category;
  brand: string;
  moq?: number;
  unit?: string;
  leadTimeDays?: number;
  readyToShip?: boolean;
  supplierCountry?: string;
  supplierCity?: string;
  shippingOptions?: string[];
  priceTiers?: Array<{ minQty: number; price: number }>;
  rating: number;
  reviewsCount: number;
  isFeatured?: boolean;
  createdBy?: {
    _id?: string;
    name?: string;
    companyName?: string;
    country?: string;
    verifiedSupplier?: boolean;
  };
}

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  verifiedPurchase?: boolean;
  helpfulCount?: number;
  unhelpfulCount?: number;
  createdAt?: string;
  user?: {
    _id?: string;
    name?: string;
    avatar?: string;
  };
}

export interface ProductDetailsResponse extends Product {
  reviews?: Review[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  _id: string;
  items: CartItem[];
  subtotal?: number;
  tax?: number;
  shipping?: number;
  total: number;
  paymentMethod?: "stripe" | "paypal" | "cod";
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  user?: User;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface SearchSuggestion {
  type: "product" | "category" | "supplier";
  label: string;
  value: string;
}

export interface RFQ {
  _id: string;
  buyer: User;
  supplier: User;
  product: Pick<Product, "_id" | "name" | "slug" | "images" | "moq" | "unit">;
  quantity: number;
  targetPrice?: number;
  message: string;
  status: "pending" | "quoted" | "accepted" | "rejected" | "cancelled" | "closed";
  response?: {
    message?: string;
    quotedPrice?: number;
    leadTimeDays?: number;
    respondedAt?: string;
  };
  createdAt: string;
}

export interface SupplierStorefrontResponse {
  supplier: User;
  stats: {
    totalProducts: number;
    totalOrders: number;
    totalUnitsSold: number;
  };
  products: Product[];
  pagination: {
    page: number;
    pages: number;
    total: number;
  };
}
