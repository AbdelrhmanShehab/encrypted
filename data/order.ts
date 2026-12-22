export type OrderItem = {
  productId: string;
  title: string;
  price: number;
  qty: number;
  image: string;
  variant?: string;
  /** Encrypted hoodie: the message and the sleeve code + key issued with the order. */
  customization?: { message: string; thread?: string; code?: string; key?: string; bits?: string[] };
};

export type Order = {
  coupon?: { code: string; discountAmount: number };
  items: OrderItem[];
  contact: {
    email: string;
    phone: string;
  };
  delivery: {
    firstName: string;
    lastName: string;
    address: string;
    phone: string;
    apartment?: string;
    city: string;
    government: string;
    secondPhone?: string;
  };
  payment: {
    method: "cod" | "online";
    paid: boolean;
    depositType?: "none" | "deposit" | "full"; // COD → "deposit" only for customized hoodies, online → "full" (total)
    depositPercent?: number;
    depositAmount?: number;            // amount to be collected/confirmed
    paymentPhotoUrl?: string;          // Receipt URL from older orders.
    receiptUploaded?: boolean;         // Receipt available to authorized dashboard staff.
  };
  totals: {
    discount?: number;
    subtotal: number;
    shipping: number;
    total: number;
  };
  /** [from, to] working days until delivery. */
  deliveryDays?: number[];
  customAcknowledgedAt?: unknown;
  status: string;
  createdAt: any;
};
