'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Tag,
  CreditCard,
  Printer,
  CheckCircle2,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';

interface CartItemView {
  id: string;
  programId: string;
  title: string;
  school: string;
  duration: string;
  priceUSD: number;
  priceETB: number;
}

interface ReceiptView {
  orderId: string;
  transactionId: string;
  studentName: string;
  studentEmail: string;
  paymentMethod: string;
  paymentReference: string;
  status: string;
  totalETB: number;
  totalUSD: number;
  courses: { programId: string; title: string; school: string; priceUSD: number; priceETB: number }[];
}

export default function CartPage() {
  const { locale, t } = useTranslation();
  const { user, isLoggedIn } = useAuth();

  const [cartItems, setCartItems] = useState<CartItemView[]>([]);
  const [isLoadingCart, setIsLoadingCart] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Telebirr SuperApp');
  const [paymentReference, setPaymentReference] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [receipt, setReceipt] = useState<ReceiptView | null>(null);

  useEffect(() => {
    setIsLoadingCart(true);
    if (!isLoggedIn) {
      setCartItems([]);
      setIsLoadingCart(false);
      return;
    }
    fetch('/api/cart', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data) => setCartItems(Array.isArray(data?.items) ? data.items : []))
      .finally(() => setIsLoadingCart(false));
  }, [user?.email, isLoggedIn]);

  const removeItem = async (id: string) => {
    await fetch(`/api/cart?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const applyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (coupon.trim().toUpperCase() === 'DAC2026' || coupon.trim().toUpperCase() === 'MURAD') {
      setDiscount(0.15);
    } else {
      setDiscount(0);
    }
  };

  const handleCheckout = async () => {
    setCheckoutError('');
    if (!isLoggedIn || !user) {
      setCheckoutError('Please sign in first to complete your payment and enrollment.');
      return;
    }

    setIsCheckingOut(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coupon,
          paymentMethod,
          paymentReference,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.receipt) {
        setCheckoutError(data?.message || 'Checkout failed.');
        return;
      }
      if (typeof data?.checkoutUrl === 'string' && data.checkoutUrl.startsWith('https://')) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setReceipt(data.receipt);
      setCartItems([]);
    } catch {
      setCheckoutError('Network error while processing payment.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const subtotalUSD = cartItems.reduce((acc, curr) => acc + curr.priceUSD, 0);
  const discountUSD = Math.round(subtotalUSD * discount);
  const totalUSD = subtotalUSD - discountUSD;

  const subtotalETB = cartItems.reduce((acc, curr) => acc + curr.priceETB, 0);
  const discountETB = Math.round(subtotalETB * discount);
  const totalETB = subtotalETB - discountETB;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <ShoppingBag className="w-8 h-8 text-[#00C2FF]" />
          <span>{t('cart.title', 'Course Registration Cart')}</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {t('cart.subtitle', 'Review your selected curriculum programs before enrollment confirmation.')}
        </p>
      </div>

      {isLoadingCart ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl text-xs text-slate-400">
          {t('common.loading', 'Loading...')}
        </div>
      ) : receipt ? (
        <div
          className={`max-w-2xl mx-auto p-8 bg-slate-900 border ${
            receipt.status === 'Completed' ? 'border-emerald-500/40' : 'border-amber-500/40'
          } rounded-3xl space-y-6 shadow-2xl`}
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <CheckCircle2
                className={`w-8 h-8 ${
                  receipt.status === 'Completed' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              />
              <div>
                <h2 className="text-xl font-black text-white">
                  {receipt.status === 'Completed'
                    ? 'Official Payment Receipt'
                    : 'Order Registered (Pending Verification)'}
                </h2>
                <p
                  className={`text-xs ${
                    receipt.status === 'Completed' ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {receipt.status === 'Completed'
                    ? 'Payment Verified & Courses Unlocked'
                    : 'Awaiting Server Payment Gateway Confirmation — Paid Lessons Locked Until Confirmed'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white font-semibold flex items-center gap-1.5 hover:border-[#00C2FF] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-800/50 p-4 rounded-2xl border border-slate-700/70">
            <div>
              <div className="text-slate-400">Transaction ID</div>
              <div className="font-mono font-bold text-[#00C2FF]">{receipt.transactionId}</div>
            </div>
            <div>
              <div className="text-slate-400">Payment Status</div>
              <div
                className={`font-bold ${
                  receipt.status === 'Completed' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {receipt.status}
              </div>
            </div>
            <div>
              <div className="text-slate-400">Student</div>
              <div className="font-semibold text-white">{receipt.studentName}</div>
              <div className="text-[11px] text-slate-400">{receipt.studentEmail}</div>
            </div>
            <div>
              <div className="text-slate-400">Method & Reference</div>
              <div className="font-semibold text-white">{receipt.paymentMethod}</div>
              <div className="text-[11px] font-mono text-slate-400">{receipt.paymentReference}</div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-bold text-slate-300">Enrolled Courses</div>
            {receipt.courses.map((c, idx) => (
              <div key={idx} className="flex justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800">
                <div>
                  <div className="font-bold text-white">{c.title}</div>
                  <div className="text-[11px] text-slate-400">{c.school}</div>
                </div>
                <div className="text-right font-bold text-white">
                  {c.priceETB.toLocaleString()} ETB
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center border-t border-slate-800 pt-4 text-sm font-black text-white">
            <span>{receipt.status === 'Completed' ? 'Total Paid' : 'Total Due (Pending)'}</span>
            <span>
              {receipt.totalETB.toLocaleString()} ETB (${receipt.totalUSD} USD)
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/${locale}/student/courses`}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs flex items-center justify-center gap-2"
            >
              Go to My Courses <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`/${locale}/student/billing`}
              className="px-5 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-xs"
            >
              View All Receipts
            </Link>
          </div>
        </div>
      ) : cartItems.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto" />
          <h2 className="text-lg font-bold text-white">{t('cart.emptyTitle', 'Your cart is currently empty')}</h2>
          <p className="text-xs text-slate-400">Explore our 9 academic schools and choose your next skill path.</p>
          <Link
            href={`/${locale}/courses`}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#00C2FF] text-[#0A2540] font-bold text-xs"
          >
            {t('hero.ctaExplore', 'Explore Programs')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-700 transition"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-[#16E0BD] uppercase tracking-wider">
                    {item.school} • {item.duration}
                  </span>
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>Full Laboratory Access</span>
                    <span>•</span>
                    <span>DITRI Verified Certificate</span>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-0 border-slate-800 pt-3 sm:pt-0">
                  <div className="text-right">
                    <div className="text-base font-bold text-white">{item.priceETB.toLocaleString()} ETB</div>
                    <div className="text-xs text-slate-400">(${item.priceUSD} USD)</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                    title="Remove program"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
            <h2 className="text-lg font-bold text-white">{t('cart.orderSummary', 'Order Summary')}</h2>

            <form onSubmit={applyCoupon} className="flex gap-2">
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Discount Code (e.g. DAC2026)"
                className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white uppercase outline-none focus:border-[#00C2FF]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-slate-800 border border-slate-700 hover:border-[#00C2FF] text-[#00C2FF] font-semibold text-xs rounded-xl cursor-pointer"
              >
                Apply
              </button>
            </form>

            {discount > 0 && (
              <div className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
                <Tag className="w-3.5 h-3.5" /> 15% VIP Student Discount Applied!
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1.5 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#00C2FF]" /> Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                >
                  <option value="Telebirr SuperApp">Telebirr SuperApp (ETB)</option>
                  <option value="CBE Birr">Commercial Bank of Ethiopia (CBE Birr)</option>
                  <option value="Awash Bank">Awash Bank Mobile Transfer</option>
                  <option value="Visa / MasterCard">Visa / MasterCard (USD)</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">
                  Payment Confirmation / Reference (Optional)
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. TB-99283112"
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300 border-t border-slate-800 pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{subtotalETB.toLocaleString()} ETB (${subtotalUSD})</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount (15%)</span>
                  <span>-{discountETB.toLocaleString()} ETB (-${discountUSD})</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
                <span>Total Due</span>
                <div className="text-right">
                  <div>{totalETB.toLocaleString()} ETB</div>
                  <div className="text-xs text-slate-400 font-normal">(${totalUSD} USD)</div>
                </div>
              </div>
            </div>

            {checkoutError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400">
                {checkoutError}
              </div>
            )}

            <button
              type="button"
              disabled={isCheckingOut}
              onClick={handleCheckout}
              className="w-full py-3.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-[1.02] active:scale-95 transition cursor-pointer disabled:opacity-60"
            >
              {isCheckingOut ? t('common.loading', 'Processing...') : t('cart.completeCheckout', 'Complete Enrollment & Checkout')} <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Secure Payment & Instant Receipt Generation</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
