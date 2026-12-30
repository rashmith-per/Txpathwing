import { useState } from "react";
import { usePublicCourses } from "../courses/publicCourses.js";
import { formatPaise, priceInPaise, removeFromCart, useCart } from "./cartStore.js";
import "./Cart.css";

/** The cart, on the website and in the student portal. `onCheckout` receives the course ids. */
export default function CartView({ onBrowse, onCheckout, checkoutLabel = "Proceed to Checkout" }) {
  const ids = useCart();
  const { data, error } = usePublicCourses();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [bought, setBought] = useState(false);

  const courses = (data ?? []).filter((course) => ids.includes(course.id));
  const total = courses.reduce((sum, course) => sum + (priceInPaise(course.price) ?? 0), 0);

  const pay = async () => {
    setBusy(true);
    setProblem("");
    try {
      const chosen = courses.map((course) => course.id);
      if (await onCheckout(chosen)) {
        removeFromCart(...chosen);
        setBought(true);
      }
    } catch (failure) {
      setProblem(failure.message);
    } finally {
      setBusy(false);
    }
  };

  const browse = (
    <button type="button" className="continue-shopping-button" onClick={onBrowse}>
      Continue Shopping
    </button>
  );

  if (!courses.length) {
    const loading = data === null && !error && ids.length > 0;
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <div className="cart-empty-icon">{bought ? "\u2705" : "\ud83d\uded2"}</div>
          <h1>{bought ? "You are enrolled" : loading ? "Loading your cart..." : "Your cart is empty"}</h1>
          <p>{error || (bought ? "Your new courses are in My Courses." : "Add a course to continue.")}</p>
          {browse}
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-header">
          <div>
            <span className="cart-label">YOUR SELECTION</span>
            <h1>Your Cart</h1>
            <p>
              {courses.length} {courses.length === 1 ? "course" : "courses"} added to your cart
            </p>
          </div>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {courses.map((course) => (
              <article key={course.id} className="cart-course-card">
                <div className="cart-course-details">
                  <span className="cart-course-category">{course.category}</span>
                  <h2>{course.title}</h2>
                  {course.instructor && <p className="cart-instructor">Instructor: {course.instructor}</p>}
                  <div className="cart-course-meta">
                    <span>{[course.duration, course.level].filter(Boolean).join(" \u2022 ")}</span>
                  </div>
                  <div className="cart-course-price">
                    <span className="cart-current-price">{course.price || "Free"}</span>
                  </div>
                </div>
                <button type="button" className="remove-cart-button" onClick={() => removeFromCart(course.id)}>
                  Remove
                </button>
              </article>
            ))}
          </div>

          <aside className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Courses</span>
              <span>{courses.length}</span>
            </div>
            <div className="summary-divider" />
            <div className="summary-total">
              <span>Total</span>
              <strong>{formatPaise(total)}</strong>
            </div>
            {problem && <p className="cart-problem" role="alert">{problem}</p>}
            <button type="button" className="checkout-button" onClick={pay} disabled={busy}>
              {busy ? "Please wait..." : checkoutLabel}
            </button>
            {browse}
          </aside>
        </div>
      </div>
    </div>
  );
}
