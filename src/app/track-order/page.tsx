'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  PackageCheck,
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  MessageSquare,
  ShoppingBag,
  AlertCircle,
  Loader2,
  Box,
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

interface TrackedOrderItem {
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

interface TrackedOrder {
  orderNumber: string;
  customerFirstName: string;
  orderStatus: 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed';
  paymentMethod: string;
  items: TrackedOrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

const STEPS = [
  { key: 'new', label: 'تم استلام الطلب', desc: 'تم تسجيل أوردرك بنجاح', icon: Clock },
  { key: 'processing', label: 'قيد التجهيز', desc: 'جاري تجهيز القطع من المخزن', icon: Box },
  { key: 'shipped', label: 'خرج مع المندوب', desc: 'الشحنة في طريقها إليك', icon: Truck },
  { key: 'delivered', label: 'تم التوصيل', desc: 'تم استلام الطلب بنجاح', icon: PackageCheck },
] as const;

const STATUS_INDEX: Record<string, number> = {
  new: 0,
  processing: 1,
  shipped: 2,
  delivered: 3,
};

export default function TrackOrderPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 4) {
      setError('يرجى إدخال رقم الأوردر أو رقم الهاتف (4 أرقام على الأقل).');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const res = await fetch(`/api/orders/track?q=${encodeURIComponent(trimmed)}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        setOrders([]);
        setError(data.message || 'لم يتم العثور على طلبات مطابقة.');
      } else {
        setOrders(data.orders || []);
      }
    } catch {
      setOrders([]);
      setError('حدث خطأ في الاتصال بالخادم، يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-zinc-800 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-zinc-800 bg-white">
              <img src="/images/logo.webp" alt="ZeKo Store" className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="font-black text-sm block tracking-wide">زيكو ستور | ZeKo</span>
              <span className="text-[10px] text-zinc-400">تتبع حالة الأوردر</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-zinc-300 transition"
            >
              <span>العودة للمتجر</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-bold">
            <Truck className="w-4 h-4 text-emerald-400" />
            <span>متابعة فورية لحالة طلبك</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white">تتبع أوردرك من زيكو ستور</h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
            اكتب رقم الأوردر (مثال: <span className="font-mono text-zinc-200">ORD-123456-789</span>) أو رقم الهاتف المسجل به الطلب لمعرفة حالته لحظياً.
          </p>
        </div>

        {/* Search Box */}
        <form onSubmit={handleTrack} className="max-w-xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute right-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="رقم الأوردر أو رقم الموبايل..."
                className="w-full pr-11 pl-4 py-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3.5 rounded-2xl bg-zinc-100 hover:bg-white text-zinc-950 font-black text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري البحث...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>تتبع الآن</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Error Alert */}
        {error && (
          <div className="max-w-xl mx-auto p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs sm:text-sm font-bold flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Orders List */}
        {orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => {
              const isCancelled = order.orderStatus === 'cancelled';
              const currentStepIdx = STATUS_INDEX[order.orderStatus] ?? 0;

              return (
                <div
                  key={order.orderNumber}
                  className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 sm:p-7 space-y-6 shadow-xl"
                >
                  {/* Order Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-400">رقم الطلب:</span>
                        <span className="font-mono font-black text-base text-white">{order.orderNumber}</span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        أهلاً <span className="text-zinc-200 font-bold">{order.customerFirstName}</span> • تاريخ الطلب:{' '}
                        {new Date(order.createdAt).toLocaleDateString('ar-EG', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          isCancelled
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            : order.orderStatus === 'delivered'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {isCancelled
                          ? 'ملغي ❌'
                          : STEPS[currentStepIdx]?.label || 'قيد المتابعة'}
                      </span>
                    </div>
                  </div>

                  {/* Progress Timeline */}
                  {isCancelled ? (
                    <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3 text-rose-300 text-xs sm:text-sm">
                      <XCircle className="w-5 h-5 shrink-0 text-rose-400" />
                      <span>تم إلغاء هذا الطلب. إذا كان لديك أي استفسار، تواصل معنا عبر الواتساب.</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      {STEPS.map((step, idx) => {
                        const Icon = step.icon;
                        const isCompleted = idx <= currentStepIdx;
                        const isCurrent = idx === currentStepIdx;

                        return (
                          <div
                            key={step.key}
                            className={`p-3.5 rounded-2xl border transition ${
                              isCurrent
                                ? 'bg-zinc-800 border-emerald-500/60 shadow-md'
                                : isCompleted
                                ? 'bg-zinc-950/80 border-zinc-700'
                                : 'bg-zinc-950/40 border-zinc-800/60 opacity-50'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div
                                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                  isCompleted
                                    ? 'bg-emerald-500/20 text-emerald-400'
                                    : 'bg-zinc-800 text-zinc-500'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              {isCompleted && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                            </div>
                            <p className="font-bold text-xs text-white">{step.label}</p>
                            <p className="text-[10px] text-zinc-400 mt-0.5 leading-relaxed">{step.desc}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Items Summary */}
                  <div className="space-y-2.5 pt-2 border-t border-zinc-800">
                    <h3 className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>المنتجات المطلوبة ({order.items.length})</span>
                    </h3>
                    <div className="space-y-2">
                      {order.items.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-10 h-10 rounded-lg object-cover border border-zinc-800 shrink-0"
                              />
                            )}
                            <div className="truncate">
                              <p className="font-bold text-zinc-200 truncate">{item.name}</p>
                              <p className="text-[11px] text-zinc-400">الكمية: {item.quantity}</p>
                            </div>
                          </div>
                          <span className="font-mono font-bold text-zinc-200 shrink-0">
                            {item.price * item.quantity} ج.م
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total & WhatsApp Support */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-zinc-800">
                    <div className="flex items-center gap-4 text-xs">
                      <div>
                        <span className="text-zinc-400">الإجمالي المطلوب: </span>
                        <span className="font-mono font-black text-base text-white">{order.total} ج.م</span>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 text-[11px] font-bold">
                        {order.paymentStatus === 'paid' ? 'مدفوع ✅' : 'الدفع عند الاستلام 💵'}
                      </span>
                    </div>

                    <a
                      href={`https://wa.me/201070091692?text=${encodeURIComponent(
                        `مرحباً زيكو ستور، أود الاستفسار عن حالة طلبي رقم: ${order.orderNumber}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>استفسر عن الطلب عبر واتساب</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty state before search */}
        {!searched && (
          <div className="text-center py-8 text-xs text-zinc-500">
            لا تتذكر رقم الأوردر؟ يمكنك البحث برقم الموبايل الذي طلبت به مباشرة.
          </div>
        )}
      </main>

      <footer className="py-6 border-t border-zinc-900 text-center text-xs text-zinc-500">
        جميع الحقوق محفوظة © {new Date().getFullYear()} متجر زيكو ستور (ZeKo Store) - برند الغلابة.
      </footer>
    </div>
  );
}
