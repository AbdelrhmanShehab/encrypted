export interface CartItem {
  productId: string;
  variantId: string;

  title: string;
  price: number;

  image: string;

  color: string;
  size: string;

  qty: number;
  stock?: number;

  /** Encrypted hoodie: the message stitched as code. Lines with different messages stay separate. */
  customization?: { message: string };
}
