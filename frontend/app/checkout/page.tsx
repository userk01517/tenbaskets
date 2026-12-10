"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Footer from "@/components/Footer";
import Spinner from "@/components/ui/Spinner";
import { useCart } from "@/context/CartContext";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { ordersService } from "@/services/ordersService";
import { esewaService } from "@/services/esewaService";
import { PaymentMethod, PAYMENT_METHOD_LABELS } from "@/types/orders";
import toast from "react-hot-toast";
import axios from "axios";

interface AddressForm {
  street: string;
  city: string;
  state: string;
  postal_code: string;
}

const PAYMENT_METHODS: PaymentMethod[] = ["COD", "ESEWA", "KHALTI", "FONEPAY", "CARD", "WALLET"];

export default function CheckoutPage() {
  const { isLoading: authLoading } = useRequireAuth();
  const { items, subtotal, isLoading: cartLoading, clear } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();

  const couponCode = searchParams.get("coupon") || "";

  const [address, setAddress] = useState<AddressForm>({
    street: "", city: "", state: "", postal_code: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [errors, setErrors] = useState<Partial<AddressForm & { payment: string }>>({});
  const [placing, setPlacing] = useState(false);

  // Redirect if cart empty after load
  useEffect(() => {
    if (!cartLoading && !authLoading && items.length === 0) {
      router.replace("/cart");
    }
  }, [cartLoading, authLoading, items.length, router]);

  const setField = (f: keyof AddressForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddress((prev) => ({ ...prev, [f]: e.target.value }));

  const validate = () => {
    const errs: typeof errors = {};
    if (!address.street.trim()) errs.street = "Street is required.";
    if (!address.city.trim()) errs.city = "City is required.";
    if (!address.state.trim()) errs.state = "State/Province is required.";
    if (!address.postal_code.trim()) errs.postal_code = "Postal code is required.";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setPlacing(true);

    try {
      const order = await ordersService.checkout({
        ...address,
        payment_method: paymentMethod,
        coupon_code: couponCode || undefined,
      });
      clear();

      // eSewa: don't clear cart yet — initiate eSewa payment redirect
      if (paymentMethod === "ESEWA") {
        await esewaService.initiateAndRedirect(order.order_number);
        // initiateAndRedirect auto-submits a form — execution won't reach here
        return;
      }

      toast.success("Order placed successfully! 🎉");
      router.push(`/orders/${order.order_number}`);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Checkout failed.");
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setPlacing(false);
    }
  };

  const discount = 0; // actual discount is applied server-side
  const total = subtotal;

  if (authLoading || cartLoading) {
    return (
      <>
        <div className="flex justify-center items-center h-96"><Spinner /></div>
      </>
    );
  }

  return (
    <>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-[#FFF6F8] mb-6">Checkout</h1>

        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
          {/* Left — Address + Payment */}
          <div className="flex-1 space-y-6">
            {/* Delivery address */}
            <section className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6">
              <h2 className="font-bold text-[#FFF6F8] mb-4">Delivery Address</h2>
              <div className="space-y-4">
                {(["street", "city", "state", "postal_code"] as const).map((field) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-[#F1C0CC] mb-1 capitalize">
                      {field.replace("_", " ")} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={address[field]}
                      onChange={setField(field)}
                      className={`w-full px-4 py-2.5 text-sm rounded-lg border transition-colors outline-none focus:ring-2 focus:ring-[#64263E] ${
                        errors[field] ? "border-red-400 bg-red-50" : "border-[#64263E] bg-[#2D0C19] focus:border-[#D15A7B]"
                      }`}
                      placeholder={
                        field === "street" ? "e.g. 45 Thamel Marg" :
                        field === "city" ? "e.g. Kathmandu" :
                        field === "state" ? "e.g. Bagmati" : "e.g. 44600"
                      }
                    />
                    {errors[field] && <p className="mt-1 text-xs text-red-600">{errors[field]}</p>}
                  </div>
                ))}
              </div>
            </section>

            {/* Payment method */}
            <section className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6">
              <h2 className="font-bold text-[#FFF6F8] mb-4">Payment Method</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-3 px-4 rounded-xl border text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                      paymentMethod === method
                        ? "border-[#761634] bg-[#1A0710] text-[#F1C0CC]"
                        : "border-[#64263E] text-[#FFF6F8] hover:border-[#64263E] hover:text-[#F1C0CC]"
                    }`}
                  >
                    {method === "ESEWA" && <span className="text-base">🟢</span>}
                    {PAYMENT_METHOD_LABELS[method]}
                  </button>
                ))}
              </div>
              {paymentMethod === "ESEWA" && (
                <div className="mt-3 p-3 rounded-xl bg-green-50 border border-green-200">
                  <p className="text-xs text-green-700 font-medium mb-1">eSewa Sandbox</p>
                  <p className="text-xs text-green-600">
                    You will be redirected to eSewa&apos;s test payment page.
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    Test ID: <strong>9806800001</strong> &nbsp;|&nbsp; Password: <strong>Nepal@123</strong> &nbsp;|&nbsp; MPIN: <strong>1122</strong>
                  </p>
                </div>
              )}
              {paymentMethod !== "COD" && paymentMethod !== "ESEWA" && (
                <p className="mt-3 text-xs text-[#C59BA8]">
                  Payment record only — no real transaction is processed.
                </p>
              )}
            </section>
          </div>

          {/* Right — Order summary */}
          <div className="lg:w-80 shrink-0">
            <div className="bg-[#2D0C19] rounded-2xl border border-[#4B1A2F] p-6 sticky top-20">
              <h2 className="font-bold text-[#FFF6F8] mb-4">Order Summary</h2>

              {/* Items */}
              <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm text-[#FFF6F8]">
                    <span className="truncate mr-2">{item.product.name} ×{item.quantity}</span>
                    <span className="shrink-0">Rs. {parseFloat(item.line_total).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#4B1A2F] pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-[#FFF6F8]">
                  <span>Subtotal</span>
                  <span>Rs. {total.toLocaleString()}</span>
                </div>
                {couponCode && (
                  <div className="flex justify-between text-green-600 text-xs">
                    <span>Coupon: {couponCode}</span>
                    <span>Applied at checkout</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-[#FFF6F8] text-base pt-2 border-t border-[#4B1A2F]">
                  <span>Total</span>
                  <span>Rs. {total.toLocaleString()}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={placing}
                className="w-full mt-5 py-3 bg-[#12040A] hover:bg-[#10040A] disabled:bg-[#4B1A2F] text-[#FFF6F8] font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {placing ? (
                  <>
                    <Spinner className="h-4 w-4" />
                    Placing order…
                  </>
                ) : (
                  "Place Order"
                )}
              </button>
            </div>
          </div>
        </form>
      </main>
      <Footer />
    </>
  );
}
