"use client";
import { PackageCheck, Truck } from "lucide-react";
import T from "@/components/T";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/price";
import { hasFreeShipping } from "@/lib/storeOffers";
import { useStoreOffers } from "@/lib/useStoreOffers";
import styles from "./FreeDeliveryBar.module.css";

/** Strip above the header with the free shipping amount set in the dashboard. Hidden while that offer is off. */
export default function FreeDeliveryBar() {
  const offer = useStoreOffers()?.freeShipping;
  const { subtotal } = useCart();
  if (!offer?.enabled) return null;
  const unlocked = hasFreeShipping(offer, subtotal);
  const amount = subtotal > 0 ? offer.min - subtotal : offer.min;
  const en = <bdi className={styles.amount}>{formatPrice(amount, "en")}</bdi>;
  const ar = <bdi className={styles.amount}>{formatPrice(amount, "ar")}</bdi>;
  const Icon = unlocked ? PackageCheck : Truck;
  return (
    <div className={styles.bar}>
      <Icon size={17} strokeWidth={2.25} aria-hidden className="shrink-0" />
      <p>
        {unlocked ? <T en="Your order ships free" ar="مبروك، التوصيل علينا" />
          : subtotal > 0 ? <T en={<>Add {en} more for free delivery</>} ar={<>ضيف بـ {ar} كمان والتوصيل علينا</>} />
            : <T en={<>Free delivery on orders from {en}</>} ar={<>توصيل مجاني للطلبات من {ar}</>} />}
      </p>
    </div>
  );
}
