import { useNavigate } from "react-router-dom";
import CartView from "../../../../shared/cart/CartView.jsx";

/** The visitor's cart. */
export default function Cart() {
  const navigate = useNavigate();
  return <CartView onBrowse={() => navigate("/marketplace")} />;
}
