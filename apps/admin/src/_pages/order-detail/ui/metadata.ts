import type { Metadata } from "next";
import type { OrderDetailProps } from "./OrderDetailPage";

export async function generateOrderMetadata({ params }: OrderDetailProps): Promise<Metadata> {
  return { title: `주문 ${(await params).id}` };
}
