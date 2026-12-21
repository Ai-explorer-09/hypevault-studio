import { createContext, useContext } from "react";
import { brand as defaultBrand, type Brand } from "../brand";
import { FONTS } from "../fonts";

/** ReelFrame provides the brand (default: src/brand.ts) so a reel can be rendered with another preset. */
export const BrandContext = createContext<Brand>(defaultBrand);

export const useBrand = () => {
  const b = useContext(BrandContext);
  return {
    ...b,
    fontFamily: FONTS[b.font],
    cardShadow: b.shadow ? "0 18px 50px rgba(0,0,0,0.14)" : "none",
  };
};
