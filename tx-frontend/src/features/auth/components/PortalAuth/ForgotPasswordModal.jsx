import React, { useState } from "react";
import { Mail, X, AlertCircle, ArrowRight } from "lucide-react";
import "./ForgotPasswordModal.css";

export default function ForgotPasswordModal({ isOpen = false, onClose, initialEmail = "" }) {
  const [email, setEmail] = useState(initialEmail);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setIsSubmitted(true);
  };

  return (
    <div className="forgot-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="forgot-modal-box" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="forgot-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <h2 className="forgot-title">Reset Your Password</h2>
        <p className="forgot-subtitle">
          Enter the email address you registered with.
        </p>

        {error && (
          <div className="forgot-alert error">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {isSubmitted ? (
          <div className="forgot-success-box">
            <AlertCircle size={36} className="forgot-success-icon" />
            <h3>Email reset isn't available yet</h3>
            <p>
              No email has been sent to <strong>{email}</strong>. Please contact TX Pathwing support to reset your password.
            </p>
            <button type="button" className="forgot-primary-btn" onClick={onClose}>
              Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="forgot-form">
            <div className="forgot-field">
              <label htmlFor="forgot-email">Email Address</label>
              <div className="forgot-input-box">
                <Mail size={16} className="forgot-icon" />
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <button type="submit" className="forgot-primary-btn">
              <span>Continue</span>
              <ArrowRight size={15} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
