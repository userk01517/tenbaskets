/**
 * TenBaskets eSewa Service
 *
 * Handles the client-side eSewa v2 payment flow:
 * 1. Call the backend to get signed form fields
 * 2. Dynamically build a hidden HTML form
 * 3. Auto-submit it to eSewa's payment page
 *
 * eSewa then redirects to success_url / failure_url with a base64 data param.
 */

import api from "@/lib/api";

interface EsewaFormData {
  amount: string;
  tax_amount: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  product_service_charge: string;
  product_delivery_charge: string;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string;
  payment_url: string;
}

export const esewaService = {
  /**
   * Fetch signed eSewa form fields from the backend, then
   * build + auto-submit a hidden form to redirect the user to eSewa.
   *
   * This function never returns normally — it redirects the page.
   */
  async initiateAndRedirect(orderNumber: string): Promise<never> {
    const res = await api.post<{ success: boolean; form_data: EsewaFormData }>(
      `/orders/${orderNumber}/esewa/initiate/`
    );

    const { payment_url, ...fields } = res.data.form_data;

    // Build a hidden form and submit it
    const form = document.createElement("form");
    form.method = "POST";
    form.action = payment_url;
    form.style.display = "none";

    Object.entries(fields).forEach(([key, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = String(value);
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();

    // This line is unreachable but satisfies TypeScript's never return type
    return new Promise(() => {}) as never;
  },

  /**
   * After eSewa redirects back, the frontend page calls this to verify
   * the payment with the backend.
   */
  async verifyPayment(base64Data: string): Promise<{
    success: boolean;
    message: string;
    order_number?: string;
    transaction_uuid?: string;
  }> {
    const res = await api.get(
      `/orders/esewa/verify/?data=${encodeURIComponent(base64Data)}`
    );
    return res.data;
  },
};
