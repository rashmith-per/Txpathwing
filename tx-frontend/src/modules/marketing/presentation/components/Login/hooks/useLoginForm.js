import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../services/authContext";
import {
  normalizeRole,
  getDashboardRouteForRole,
} from "../../../../services/authService";

export function useLoginForm({
  isOpen,
  selectedRole,
  initialView,
  roleConfig,
  onClose,
  onLoginSuccess,
  onSwitchView,
  onAdminLogin,
}) {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const normalizedRole = normalizeRole(selectedRole);
  const canSignUp = normalizedRole !== "admin";

  const [isLogin, setIsLogin] = useState(!canSignUp || initialView === "login");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLogin(!canSignUp || initialView === "login");
      setErrors({});
      setMessage("");
      setShowPassword(false);
      setShowConfirmPassword(false);
    }
  }, [isOpen, initialView, selectedRole, canSignUp]);

  const changeView = () => {
    if (!canSignUp) return;
    setIsLogin((prev) => {
      const next = !prev;
      if (onSwitchView) onSwitchView(next ? "login" : "signup");
      return next;
    });
    setErrors({});
    setMessage("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!isLogin) {
      if (!form.full_name.trim()) {
        newErrors.full_name = "Full name is required";
      } else if (form.full_name.trim().length < 2) {
        newErrors.full_name = "Please enter a valid full name";
      }
    }

    const email = form.email.trim();
    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!isLogin) {
      const phone = form.phone.trim();
      if (!phone) {
        newErrors.phone = "Mobile number is required";
      } else if (!/^[6-9]\d{9}$/.test(phone)) {
        newErrors.phone = "Please enter a valid 10-digit mobile number";
      }
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (!isLogin && form.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!isLogin) {
      if (!form.confirm_password) {
        newErrors.confirm_password = "Please confirm your password";
      } else if (form.password !== form.confirm_password) {
        newErrors.confirm_password = "Passwords do not match";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || !validateForm()) return;

    const email = form.email.trim().toLowerCase();
    setIsSubmitting(true);
    setErrors({});
    setMessage("");

    try {
      if (isLogin) {
        const result = await login({
          email,
          password: form.password,
          portalRole: normalizedRole,
        });

        if (!result.success) {
          setErrors({
            general:
              result.error ||
              "Invalid email or password. Please verify your credentials.",
          });
          return;
        }

        const userRole = normalizeRole(result.user?.role);
        if (onClose) onClose();
        if (onLoginSuccess) onLoginSuccess(result.user);
        if (onAdminLogin && userRole === "admin") onAdminLogin();

        const targetRoute =
          result.targetDashboard ||
          roleConfig.route ||
          getDashboardRouteForRole(userRole);
        navigate(targetRoute, { replace: true });
        return;
      }

      const regResult = await register({
        full_name: form.full_name.trim(),
        email,
        phone: form.phone.trim(),
        password: form.password,
        confirm_password: form.confirm_password,
        role: normalizedRole,
      });

      if (!regResult.success) {
        setErrors({
          ...(regResult.fieldErrors || {}),
          general:
            regResult.error ||
            "Could not create account. Please verify your details.",
        });
        return;
      }

      setMessage(
        regResult.message ||
          "Account created successfully! Please sign in with your credentials."
      );
      setMessageType("success");
      setIsLogin(true);
      if (onSwitchView) onSwitchView("login");

      setForm((prev) => ({
        ...prev,
        password: "",
        confirm_password: "",
      }));
    } catch {
      setErrors({
        general:
          "Cannot reach the backend server. Make sure Django is running on port 8000.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isLogin,
    canSignUp,
    isSubmitting,
    form,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    errors,
    message,
    messageType,
    handleChange,
    handleSubmit,
    changeView,
  };
}
