import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../authContext.jsx";
import { addToCart, priceInPaise, useCart } from "./cartStore.js";
import { enrollFree, useEnrollments } from "./enrollments.js";

/** Enroll or add to cart. `onSignIn` is called when a visitor wants a free course. */
export default function CourseActions({ course, onSignIn }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isStudent = user?.role === "student";
  const { data: enrollments } = useEnrollments(isStudent);
  const inCart = useCart().includes(course.id);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const price = priceInPaise(course.price);
  if ((user && !isStudent) || price === null || enrollments === null) return null;

  if (enrollments.some((row) => row.course_id === course.id)) {
    return (
      <div className="course-view-actions">
        <span className="course-view-enrolled">You are enrolled in this course.</span>
      </div>
    );
  }

  const enroll = async () => {
    if (!user) return onSignIn();
    setBusy(true);
    setError("");
    try {
      await enrollFree(course.id);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  };

  const toCart = () => (inCart ? navigate(user ? "/student/cart" : "/cart") : addToCart(course.id));

  return (
    <div className="course-view-actions">
      {price === 0 ? (
        <button type="button" onClick={enroll} disabled={busy}>Enroll for free</button>
      ) : (
        <button type="button" onClick={toCart}>{inCart ? "Go to cart" : "Add to cart"}</button>
      )}
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
