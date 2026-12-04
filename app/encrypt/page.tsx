import type { Metadata } from "next";
import { Suspense } from "react";
import EncryptClient from "./EncryptClient";

export const metadata: Metadata = {
  title: "Encrypt your hoodie",
  description: "Write your message, pick neon green or neon pink thread, and see it encrypted onto the sleeves of a black Encrypted hoodie. Only encrypted can decode it.",
};

export default function EncryptPage() {
  return <Suspense fallback={null}><EncryptClient /></Suspense>;
}
