// context/CartContext.jsx
// ---------------------------------------------------------------------------
// The shopping cart, shared by every page (menu, navbar badge, cart, checkout).
//
//   const { items, addItem, setQuantity, removeItem, totalPrice } = useCart();
//
// Each cart line looks like:  { foodId, name, price, image, quantity }
//
// The cart is saved in localStorage so a page refresh does not empty it.
// IMPORTANT: prices here are only for DISPLAY. When the student confirms the
// order, we send just { foodId, quantity } and the SERVER calculates the real
// total from the MySQL prices.
// ---------------------------------------------------------------------------

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'foodiego_cart';

// Largest quantity of one food in one order. The backend enforces the same rule
// (backend/config/orderRules.js), so keep the two numbers equal.
export const MAX_QUANTITY = 20;

// Reads the saved cart. If the saved text is damaged we simply start with an empty cart.
function readSavedCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (line) => Number.isInteger(line.foodId) && Number.isInteger(line.quantity) && line.quantity > 0
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  // useState(readSavedCart) runs readSavedCart only once, when the website opens.
  const [items, setItems] = useState(readSavedCart);

  // Whenever the cart changes, save it.
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  // The functions below use setItems((current) => ...), so they never need the old
  // cart from outside. useCallback keeps them the SAME function between renders,
  // which lets pages safely list them in a useEffect dependency list.

  // Add a food (or increase its quantity when it is already in the cart).
  const addItem = useCallback((food, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((line) => line.foodId === food.id);
      if (existing) {
        return current.map((line) =>
          line.foodId === food.id ? { ...line, quantity: Math.min(line.quantity + quantity, MAX_QUANTITY) } : line
        );
      }
      const newLine = {
        foodId: food.id,
        name: food.name,
        price: food.price,
        image: food.image,
        quantity: Math.min(quantity, MAX_QUANTITY),
      };
      return [...current, newLine];
    });
  }, []);

  // Set an exact quantity. Going below 1 removes the line; going above the maximum is capped.
  const setQuantity = useCallback((foodId, quantity) => {
    setItems((current) =>
      quantity < 1
        ? current.filter((line) => line.foodId !== foodId)
        : current.map((line) => (line.foodId === foodId ? { ...line, quantity: Math.min(quantity, MAX_QUANTITY) } : line))
    );
  }, []);

  const removeItem = useCallback((foodId) => {
    setItems((current) => current.filter((line) => line.foodId !== foodId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  // The admin may have changed a price or name since the student added the food.
  // Called with the CURRENT menu from the API so the cart shows up-to-date values.
  const syncWithMenu = useCallback((foods) => {
    setItems((current) => {
      let changed = false;
      const updated = current.map((line) => {
        const food = foods.find((f) => f.id === line.foodId);
        if (food && (food.price !== line.price || food.name !== line.name || food.image !== line.image)) {
          changed = true;
          return { ...line, price: food.price, name: food.name, image: food.image };
        }
        return line;
      });
      return changed ? updated : current; // same array = no needless re-render
    });
  }, []);

  const value = useMemo(() => {
    // Totals are added up in cents (whole numbers) so 0.1 + 0.2 style rounding errors never appear.
    const totalItems = items.reduce((sum, line) => sum + line.quantity, 0);
    const totalCents = items.reduce((sum, line) => sum + Math.round(line.price * 100) * line.quantity, 0);

    return { items, totalItems, totalPrice: totalCents / 100, addItem, setQuantity, removeItem, clearCart, syncWithMenu };
  }, [items, addItem, setQuantity, removeItem, clearCart, syncWithMenu]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useCart() {
  return useContext(CartContext);
}
