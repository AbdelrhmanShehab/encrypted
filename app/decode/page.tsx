import type { Metadata } from "next";
import DecodeClient from "./DecodeClient";

export const metadata: Metadata = {
  title: "فك شفرة الهودي",
  description: "Saw an Encrypted sleeve? Type its binary code and key to reveal the message stitched into it.",
};

export default function DecodePage() {
  return <DecodeClient />;
}
