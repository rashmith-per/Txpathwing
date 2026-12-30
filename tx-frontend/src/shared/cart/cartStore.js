/** The cart remembers course ids only; titles and prices are always read fresh from the server. */
import { useEffect, useState } from "react";

const KEY = "tx_cart";
const CHANGED = "cartChanged";

export function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function write(ids) {
  localStorage.setItem(KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(CHANGED));
}

export const addToCart = (id) => write([...new Set([...readCart(), id])]);
export const removeFromCart = (...ids) => write(readCart().filter((id) => !ids.includes(id)));

export function useCart() {
  const [ids, setIds] = useState(readCart);

  useEffect(() => {
    const sync = () => setIds(readCart());
    window.addEventListener(CHANGED, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGED, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return ids;
}

/** Matches the server's reading of a price: 0 is free, null cannot be bought online. */
export function priceInPaise(price) {
  const text = String(price ?? "").replace(/\u20b9|,|\s|INR|Rs\.?/gi, "").toLowerCase();
  if (text === "" || text === "free") return 0;
  return /^\d{1,7}(\.\d{1,2})?$/.test(text) ? Math.round(Number(text) * 100) : null;
}

export const formatPaise = (paise) => `\u20b9${(paise / 100).toLocaleString("en-IN")}`;
