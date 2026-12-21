import Image from "next/image";
import { HOME } from "@/lib/home";
import shot from "@/public/dokydoc/home.png";

/**
 * dokydoc.com's first screen, as it is (design B, 21 Dec 2026): a real screenshot of the relaunched home page, at
 * 1280 by 700, in place of the drawn browser window (design.md: no hand-drawn windows). Its sample order card is
 * labelled as sample on the picture itself. Retake it when dokydoc.com's hero changes.
 */
export default function DokyDocPreview() {
  return (
    <figure className="overflow-hidden rounded-lg border border-white/10 bg-white">
      <Image src={shot} alt={HOME.product.preview} sizes="(min-width: 1024px) 640px, 100vw" className="block h-auto w-full" />
    </figure>
  );
}
