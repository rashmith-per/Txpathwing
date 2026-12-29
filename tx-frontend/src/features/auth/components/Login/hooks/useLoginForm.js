import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../../../../../shared/apiClient.js";
import { useAuth } from "../../../../../shared/authContext.jsx";
import { toLoginPortal, validateAuthForm } from "../../../services/authService";

const EMPTY_FORM = { full_name: "", email: "", phone: "", college: "", password: "", confirm_password: "" };

export function useLoginForm({
  isOpen,
  selectedRole,
  initialView,
  onClose,
  onLoginSuccess,
  onSwitchView,
  onAdminLogin,
  redirectTo,
}) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const portal = toLoginPortal(selectedRole);
  // Management accounts are created by an admin, so there is nothing to sign up for.
  const canSignUp = portal === "student";
  const startsOnLogin = initialView === "login" || !canSignUp;

  const [isLogin, setIsLogin] = useState(startsOnLogin);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const resetFeedback = () => {
    setErrors({});
    setMessage("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    setIsLogin(startsOnLogin);
    resetFeedback();
  }, [isOpen, startsOnLogin, selectedRole]);

  const changeView = () => {
    const next = !isLogin;
    setIsLogin(next);
    if (onSwitchView) onSwitchView(next ? "login" : "signup");
    resetFeedback();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  };

  const signIn = async () => {
    const data = await login({ email: form.email.trim(), password: form.password, portal });
    setForm(EMPTY_FORM);
    if (onClose) onClose();
    if (onLoginSuccess) onLoginSuccess();
    if (onAdminLogin && data.user.role === "admin") onAdminLogin();
    navigate(redirectTo ?? data.target_dashboard);
  };

  const signUp = async () => {
    await apiRequest("/auth/register/student/", {
      method: "POST",
      body: {
        email: form.email.trim(),
        password: form.password,
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        college: form.college.trim(),
      },
    });
    setMessage("Account created successfully! Please sign in with your credentials.");
    setMessageType("success");
    setIsLogin(true);
    if (onSwitchView) onSwitchView("login");
    setForm((prev) => ({ ...prev, password: "", confirm_password: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isBusy) return;

    const invalid = validateAuthForm(form, isLogin);
    setErrors(invalid);
    if (Object.keys(invalid).length) return;

    setIsBusy(true);
    try {
      await (isLogin ? signIn() : signUp());
    } catch (error) {
      setErrors({ ...error.fields, general: error.message });
    } finally {
      setIsBusy(false);
    }
  };

  return {
    canSignUp,
    isLogin,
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
