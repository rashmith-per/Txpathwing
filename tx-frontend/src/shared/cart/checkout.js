/** Pays for the cart through Razorpay. The server sets the amount and confirms the payment. */
import { apiRequest } from "../apiClient.js";
import { announceEnrollment } from "./enrollments.js";

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("Could not load the payment window. Check your connection and try again."));
    };
    document.body.appendChild(script);
  });

/** Resolves true once the courses are the student's, false if they closed the payment window. */
export async function checkout(courseIds) {
  const order = await apiRequest("/student/checkout/", { method: "POST", body: { course_ids: courseIds } });

  if (!order.enrolled) {
    await loadRazorpay();
    const paid = await new Promise((resolve, reject) => {
      new window.Razorpay({
        key: order.key_id,
        order_id: order.order_id,
        amount: order.amount,
        currency: order.currency,
        name: "TX Pathwing",
        handler: (response) =>
          apiRequest("/student/checkout/verify/", { method: "POST", body: response })
            .then(() => resolve(true))
            .catch(reject),
        modal: { ondismiss: () => resolve(false) },
      }).open();
    });
    if (!paid) return false;
  }

  announceEnrollment();
  return true;
}
