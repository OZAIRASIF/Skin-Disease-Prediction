"use client";
import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import API_URL from "../../../lib/api";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/forgot-password`, { email });
      setIsSuccess(true);
      setMessage(res.data.msg);
      setStep(2);
    } catch (err) {
      setIsSuccess(false);
      setMessage(err.response?.data?.detail || "Error sending OTP");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/reset-password`, {
        email,
        otp,
        new_password: newPassword,
      });
      setIsSuccess(true);
      setMessage(res.data.msg);
    } catch (err) {
      setIsSuccess(false);
      setMessage(err.response?.data?.detail || "Error resetting password");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", fontFamily: "'DM Mono', 'Fira Code', monospace", color: "#1e293b", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 16px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .logo-text { font-family: 'Syne', sans-serif; font-weight: 800; letter-spacing: -0.02em; }
        .auth-input {
          width: 100%;
          padding: 12px 16px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          color: #1e293b;
          outline: none;
          transition: all 0.2s;
        }
        .auth-input:focus {
          border-color: #0d9488;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(13,148,136,0.1);
        }
        .auth-input::placeholder { color: #94a3b8; }
        .auth-btn {
          width: 100%;
          padding: 13px;
          background: linear-gradient(135deg, #0f766e 0%, #0369a1 100%);
          color: #ffffff;
          border: none;
          border-radius: 8px;
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: all 0.2s;
        }
        .auth-btn:hover { opacity: 0.9; transform: translateY(-1px); box-shadow: 0 8px 20px rgba(13,148,136,0.25); }
        .auth-link { color: #0d9488; text-decoration: none; transition: opacity 0.2s; }
        .auth-link:hover { opacity: 0.75; text-decoration: underline; }
        .scan-line { position: relative; overflow: hidden; }
        .scan-line::after { content: ''; position: absolute; top: -100%; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent); animation: scan 3s ease-in-out infinite; }
        @keyframes scan { 0%{top:-5%} 100%{top:105%} }
        .step-dot { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-family: 'DM Mono', monospace; transition: all 0.3s; }
      `}</style>

      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 48, height: 48, background: "linear-gradient(135deg, #0d9488, #0284c7)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
            <span style={{ fontSize: 22 }}>🔬</span>
          </div>
          <span className="logo-text" style={{ fontSize: 22, color: "#0f172a" }}>DermaScan</span>
          <span style={{ display: "block", marginTop: 6, fontSize: 10, color: "#94a3b8", letterSpacing: "0.2em" }}>◈ AI DIAGNOSTIC PLATFORM</span>
        </div>

        {/* Card */}
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: "32px 28px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
          <div style={{ marginBottom: 24 }}>
            <p style={{ fontSize: 10, color: "#0d9488", letterSpacing: "0.2em", marginBottom: 6 }}>◈ ACCOUNT RECOVERY</p>
            <h2 className="logo-text" style={{ fontSize: 26, color: "#0f172a" }}>Forgot Password</h2>
            <p style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
              {step === 1 ? "Enter your email to receive a one-time code" : "Enter the OTP sent to your email"}
            </p>
          </div>

          {/* Step indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
            <div className="step-dot" style={{ background: "#0d9488", color: "#fff" }}>1</div>
            <div style={{ flex: 1, height: 1, background: step === 2 ? "#0d9488" : "#e2e8f0", transition: "background 0.3s" }} />
            <div className="step-dot" style={{ background: step === 2 ? "#0d9488" : "#f1f5f9", color: step === 2 ? "#fff" : "#94a3b8", border: step === 2 ? "none" : "1px solid #e2e8f0" }}>2</div>
            <div style={{ marginLeft: 4, fontSize: 10, color: "#94a3b8", letterSpacing: "0.08em" }}>
              {step === 1 ? "SEND OTP" : "RESET"}
            </div>
          </div>

          {step === 1 ? (
            <form onSubmit={handleSendOtp} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 10, color: "#64748b", letterSpacing: "0.1em", display: "block", marginBottom: 6 }}>EMAIL ADDRESS</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="auth-input"
                />
              </div>
              <button type="submit" className="auth-btn scan-line" style={{ marginTop: 6 }}>
                SEND OTP →
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 10, color: "#64748b", letterSpacing: "0.1em", display: "block", marginBottom: 6 }}>ONE-TIME CODE</label>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  className="auth-input"
                />
              </div>
              <div>
                <label style={{ fontSize: 10, color: "#64748b", letterSpacing: "0.1em", display: "block", marginBottom: 6 }}>NEW PASSWORD</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="auth-input"
                />
              </div>
              <button type="submit" className="auth-btn scan-line" style={{ marginTop: 6 }}>
                RESET PASSWORD →
              </button>
            </form>
          )}

          {message && (
            <div style={{ marginTop: 16, padding: "10px 14px", borderRadius: 8, background: isSuccess ? "rgba(13,148,136,0.07)" : "rgba(220,38,38,0.07)", border: `1px solid ${isSuccess ? "rgba(13,148,136,0.25)" : "rgba(220,38,38,0.2)"}` }}>
              <p style={{ fontSize: 12, color: isSuccess ? "#0d9488" : "#dc2626", textAlign: "center" }}>{message}</p>
            </div>
          )}

          <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #f1f5f9", textAlign: "center" }}>
            <p style={{ fontSize: 12, color: "#64748b" }}>
              Remember it?{" "}
              <Link href="/login" className="auth-link">Back to login →</Link>
            </p>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: 11, color: "#94a3b8", marginTop: 20, letterSpacing: "0.05em" }}>
          ResNet50 · Skin Disease Classifier · AI-Powered
        </p>
      </div>
    </div>
  );
}