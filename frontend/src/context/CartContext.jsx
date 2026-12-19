import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { discountedPrice } from '../utils/format';

const CartContext = createContext(null);
const CART_KEY = 'gp_cart_v1';

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const addItem = useCallback((product, sizeOption, quantity = 1) => {
    if (!product || !sizeOption) return;
    const key = `${product._id}::${sizeOption.size}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(100, i.quantity + quantity) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          name: product.name,
          itemImage: product.itemImage || '',
          size: sizeOption.size,
          unitPrice: sizeOption.price,
          discount: product.discount || 0,
          quantity: Math.min(100, Math.max(1, quantity)),
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.key !== key);
      return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(100, quantity) } : i));
    });
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    let subtotal = 0;
    let discountedSubtotal = 0;
    let count = 0;
    for (const item of items) {
      subtotal += item.unitPrice * item.quantity;
      discountedSubtotal += discountedPrice(item.unitPrice, item.discount) * item.quantity;
      count += item.quantity;
    }
    return {
      count,
      subtotal: Number(subtotal.toFixed(2)),
      discountAmount: Number((subtotal - discountedSubtotal).toFixed(2)),
      discountedSubtotal: Number(discountedSubtotal.toFixed(2)),
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        ...totals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
