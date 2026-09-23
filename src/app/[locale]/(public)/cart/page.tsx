'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Trash2, ArrowRight, ShieldCheck, Tag, CreditCard } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';

export default function CartPage() {
  const { locale } = useTranslation();
  const { user } = useAuth();

  const [cartItems, setCartItems] = useState([
    {
      id: 'cart-1',
      title: 'Full-Stack Cloud Native Architecture & Microservices',
      school: 'School of Cloud Computing',
      duration: '12 Weeks',
      priceUSD: 360,
      priceETB: 43200,
    },
    {
      id: 'cart-2',
      title: 'Applied AI Engineering & LLM Customization',
      school: 'School of Artificial Intelligence',
      duration: '16 Weeks',
      priceUSD: 420,
      priceETB: 50400,
    },
  ]);

  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);

  const removeItem = (id: string) => {
    setCartItems(cartItems.filter((i) => i.id !== id));
  };

  const applyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (coupon.trim().toUpperCase() === 'DAC2026' || coupon.trim().toUpperCase() === 'MURAD') {
      setDiscount(0.15); // 15% discount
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
          <span>Course Registration Cart</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Review your selected curriculum programs before enrollment confirmation.
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto" />
          <h2 className="text-lg font-bold text-white">Your cart is currently empty</h2>
          <p className="text-xs text-slate-400">Explore our 8 academic schools and choose your next skill path.</p>
          <Link
            href={`/${locale}/courses`}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#00C2FF] text-[#0A2540] font-bold text-xs"
          >
            Explore Courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Item List */}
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
                    className="p-2 text-slate-500 hover:text-rose-400 transition"
                    title="Remove program"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Summary */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <h2 className="text-lg font-bold text-white">Order Summary</h2>

            {/* Coupon Code Input */}
            <form onSubmit={applyCoupon} className="flex gap-2">
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Discount Code (e.g. MURAD)"
                className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white uppercase outline-none focus:border-[#00C2FF]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-slate-800 border border-slate-700 hover:border-[#00C2FF] text-[#00C2FF] font-semibold text-xs rounded-xl"
              >
                Apply
              </button>
            </form>

            {discount > 0 && (
              <div className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
                <Tag className="w-3.5 h-3.5" /> 15% VIP Student Discount Applied!
              </div>
            )}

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

            {/* Payment Gateways Supported */}
            <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 text-[11px] text-slate-400 space-y-1.5">
              <div className="font-semibold text-slate-300 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#00C2FF]" /> Accepted Payment Methods
              </div>
              <div>Telebirr • CBE Birr • Awash Bank • Visa / MasterCard</div>
            </div>

            {isSuccess ? (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/40 rounded-xl text-center text-xs text-emerald-300 font-bold">
                ✓ Enrollment Successfully Registered! Check your student portal.
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsSuccess(true)}
                className="w-full py-3.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-[1.02] active:scale-95 transition"
              >
                Complete Enrollment & Checkout <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <div className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Secure SSL Payment & Institutional Guarantee</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
