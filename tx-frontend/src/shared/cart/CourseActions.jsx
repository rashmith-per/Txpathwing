import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { NOT_CONNECTED } from "../offline.js";
import { addToCart, priceInPaise, useCart } from "./cartStore.js";

/** Enroll or add to cart. */
export default function CourseActions({ course }) {
  const navigate = useNavigate();
  const inCart = useCart().includes(course.id);
  const [error, setError] = useState("");

  const price = priceInPaise(course.price);
  if (price === null) return null;

  const toCart = () => (inCart ? navigate("/cart") : addToCart(course.id));

  return (
    <div className="course-view-actions">
      {price === 0 ? (
        <button type="button" onClick={() => setError(NOT_CONNECTED)}>Enroll for free</button>
      ) : (
        <button type="button" onClick={toCart}>{inCart ? "Go to cart" : "Add to cart"}</button>
      )}
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
