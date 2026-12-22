import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { BentoCraft } from './components/BentoCraft';
import { MenuSection } from './components/MenuSection';
import {
  DeliveryPaymentSection,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
} from './components/DeliveryPaymentSection';
import { ContactSection } from './components/ContactSection';
import {
  CartDrawer,
  type CartEntry,
  type ReturnedPaymentOrder,
} from './components/CartDrawer';
import { Footer } from './components/Footer';
import {
  DELIVERY_DISTRICTS,
  type DeliveryDistrict,
  type MenuItem,
  type PizzaSize,
} from './data/menu';

const CART_STORAGE_KEY = 'express_pizza_if_cart_v9';
const PAYMENT_STORAGE_KEY = 'express_pizza_if_payment_v1';

export default function App() {
  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage access errors
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState<DeliveryDistrict>(DELIVERY_DISTRICTS[0]);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>(() => {
    try {
      const saved = localStorage.getItem(PAYMENT_STORAGE_KEY);
      if (saved === 'cash' || saved === 'card' || saved === 'online') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'online';
  });
  const [returnedOrder, setReturnedOrder] = useState<ReturnedPaymentOrder | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');
    const paymentFlag = params.get('payment');
    if (!orderId || paymentFlag !== 'return' || !/^EP-[A-F0-9]{6}$/i.test(orderId)) return;

    const cleanUrl = `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState({}, '', cleanUrl);

    fetch(`/api/payments/status/${encodeURIComponent(orderId.toUpperCase())}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ReturnedPaymentOrder | null) => {
        if (!data) return;
        setReturnedOrder(data);
        setIsCartOpen(true);
      })
      .catch(() => {
        // Ignore transient status fetch failure on return
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage access errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(PAYMENT_STORAGE_KEY, selectedPayment);
    } catch {
      // Ignore storage access errors
    }
  }, [selectedPayment]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  const handleAddToCart = (item: MenuItem, size: PizzaSize) => {
    const effectiveSize: PizzaSize = item.price40 ? size : '30';
    const unitPrice = item.price40 && effectiveSize === '40' ? item.price40 : item.price30;
    const key = `${item.id}_${effectiveSize}`;

    setCart((prev) => {
      const existing = prev.find((e) => e.key === key);
      if (existing) {
        return prev.map((e) => (e.key === key ? { ...e, quantity: e.quantity + 1 } : e));
      }
      return [...prev, { key, item, size: effectiveSize, quantity: 1, unitPrice }];
    });

    const sizeNote = item.price40 ? ` (${effectiveSize} см)` : '';
    showToast(`Додано: ${item.name}${sizeNote}`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) => (e.key === key ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0)
    );
  };

  const handleRemove = (key: string) => {
    setCart((prev) => prev.filter((e) => e.key !== key));
  };

  const handleClearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0A0A0C] text-[#F5F2EE]">
        <Header cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

        <main>
          <Hero />
          <BentoCraft
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
          />
          <MenuSection onAddToCart={handleAddToCart} />
          <DeliveryPaymentSection
            selectedPayment={selectedPayment}
            onSelectPayment={(method) => {
              setSelectedPayment(method);
              showToast(`Спосіб оплати: ${PAYMENT_METHOD_LABELS[method]}`);
            }}
          />
          <ContactSection />
        </main>

        <Footer />

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cart}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          selectedPayment={selectedPayment}
          onSelectPayment={setSelectedPayment}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemove}
          onClearCart={handleClearCart}
          returnedOrder={returnedOrder}
          onClearReturnedOrder={() => setReturnedOrder(null)}
        />

        {/* Subtle toast notification on add to cart */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-white/15 bg-[#17171D]/95 px-5 py-3 text-xs font-medium text-[#F5F2EE] shadow-xl backdrop-blur-md whitespace-nowrap"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
