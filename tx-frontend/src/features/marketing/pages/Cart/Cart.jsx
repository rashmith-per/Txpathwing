import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Login from "../../../auth/components/Login/Login";
import CartView from "../../../../shared/cart/CartView.jsx";

/** The visitor's cart. Signed-in students are sent to the cart inside their portal. */
export default function Cart() {
  const navigate = useNavigate();
  const [signIn, setSignIn] = useState(false);

  // Paying needs an account; the cart is still there after signing in.
  const askToSignIn = async () => {
    setSignIn(true);
    return false;
  };

  return (
    <>
      <CartView onBrowse={() => navigate("/marketplace")} onCheckout={askToSignIn} checkoutLabel="Sign in to checkout" />
      {signIn && (
        <Login initialView="login" selectedRole="student" redirectTo="/student/cart" onClose={() => setSignIn(false)} />
      )}
    </>
  );
}
