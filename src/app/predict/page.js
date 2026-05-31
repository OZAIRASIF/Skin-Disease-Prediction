"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import axios from "axios";
import Link from "next/link";
import API_URL from "../../../lib/api";

export default function PredictPage() {
  const router = useRouter();
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const token = Cookies.get("auth-token");
    if (!token) router.replace("/login");
  }, [router]);

  const handleFile = (f) => {
    if (!f || !f.type.startsWith("image/")) { setError("Please upload an image file."); return; }
    setFile(f);
    setError("");
    setResult(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file) { setError("Please select an image first."); return; }
    setLoading(true); setError(""); setResult(null);
    const token = Cookies.get("auth-token");
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await axios.post(`${API_URL}/predict`, formData, {
        headers: { Authorization: `Bearer ${token}`, "ngrok-skip-browser-warning": "true", "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Prediction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setFile(null); setPreview(null); setResult(null); setError(""); };

  const getBarColor = (conf) => conf >= 80 ? "#059669" : conf >= 50 ? "#d97706" : "#dc2626";
  const getRiskLabel = (conf) => conf >= 80 ? "HIGH CONFIDENCE" : conf >= 50 ? "MODERATE" : "LOW CONFIDENCE";

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", fontFamily: "'DM Mono', 'Fira Code', monospace", color: "#1e293b" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .logo-text { font-family: 'Syne', sans-serif; font-weight: 800; letter-spacing: -0.02em; }
        .nav-link:hover { color: #0d9488 !important; }
        .upload-zone { transition: all 0.3s ease; }
        .upload-zone:hover { border-color: rgba(13,148,136,0.5) !important; background: rgba(13,148,136,0.02) !important; }
        .score-bar { animation: growBar 0.8s ease forwards; transform-origin: left; }
        @keyframes growBar { from { width: 0 } }
        .result-appear { animation: slideUp 0.4s ease; }
        @keyframes slideUp { from { opacity:0; transform: translateY(16px) } to { opacity:1; transform: translateY(0) } }
        @keyframes spin { to { transform: rotate(360deg) } }
        .upload-btn { transition: all 0.2s; }
        .upload-btn:hover { background: rgba(13,148,136,0.14) !important; }
        .score-row { transition: background 0.15s; }
        .score-row:hover { background: rgba(13,148,136,0.04); }
      `}</style>

      {/* Navbar */}
      <nav style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(20px)", borderBottom: "1px solid #e2e8f0", padding: "0 32px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 12px rgba(0,0,0,0.06)" }}>
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #0d9488, #0284c7)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 16 }}>🔬</span>
          </div>
          <span className="logo-text" style={{ fontSize: 15, color: "#0f172a" }}>DermaScan</span>
        </Link>
        <div style={{ display: "flex", gap: 4 }}>
          {[{ href: "/dashboard", label: "DASHBOARD" }, { href: "/cv-operations", label: "CV OPS" }].map(({ href, label }) => (
            <Link key={href} href={href} className="nav-link" style={{ fontSize: 11, color: "#64748b", padding: "6px 14px", borderRadius: 6, textDecoration: "none", letterSpacing: "0.08em" }}>
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "48px 32px" }}>
        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 11, color: "#0d9488", letterSpacing: "0.2em", marginBottom: 8 }}>◈ AI DIAGNOSTIC ENGINE</p>
          <h1 className="logo-text" style={{ fontSize: 40, color: "#0f172a", lineHeight: 1.1, marginBottom: 10 }}>
            Skin Disease<br /><span style={{ color: "#0d9488" }}>Classifier</span>
          </h1>
          <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.8 }}>
            Upload a dermoscopic or clinical skin image. ResNet50 will classify the condition and return confidence scores.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: result ? "1fr 1fr" : "1fr", gap: 24 }}>
          {/* Upload Panel */}
          <div>
            {!preview ? (
              <div
                className="upload-zone"
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
                style={{
                  border: `2px dashed ${dragOver ? "rgba(13,148,136,0.5)" : "#cbd5e1"}`,
                  borderRadius: 16, padding: "56px 32px", textAlign: "center", cursor: "pointer",
                  background: dragOver ? "rgba(13,148,136,0.03)" : "#ffffff",
                  marginBottom: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.05)"
                }}
              >
                <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.5 }}>🩻</div>
                <p className="logo-text" style={{ fontSize: 16, color: "#475569", marginBottom: 8 }}>Drop image here</p>
                <p style={{ fontSize: 12, color: "#94a3b8", marginBottom: 20 }}>or click to browse · JPG, PNG, WebP</p>
                <span style={{ fontSize: 11, color: "#0d9488", background: "rgba(13,148,136,0.08)", border: "1px solid rgba(13,148,136,0.25)", padding: "8px 20px", borderRadius: 8, letterSpacing: "0.08em" }}>
                  SELECT IMAGE
                </span>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
              </div>
            ) : (
              <div style={{ marginBottom: 20 }}>
                <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", marginBottom: 12, boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
                  <img src={preview} alt="Uploaded" style={{ width: "100%", maxHeight: 320, objectFit: "cover", display: "block" }} />
                  <div style={{ position: "absolute", top: 10, right: 10 }}>
                    <button onClick={reset} style={{ background: "rgba(255,255,255,0.92)", border: "1px solid #e2e8f0", color: "#64748b", padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontSize: 11 }}>
                      ✕ CLEAR
                    </button>
                  </div>
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "12px 16px", background: "linear-gradient(transparent, rgba(15,23,42,0.7))" }}>
                    <p style={{ fontSize: 11, color: "#e2e8f0" }}>{file?.name}</p>
                    <p style={{ fontSize: 10, color: "#94a3b8" }}>{(file?.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>

                {error && (
                  <div style={{ background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)", borderRadius: 8, padding: "10px 16px", fontSize: 12, color: "#dc2626", marginBottom: 12 }}>
                    ⚠ {error}
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="upload-btn"
                  style={{
                    width: "100%", padding: "14px", borderRadius: 12,
                    background: loading ? "rgba(13,148,136,0.05)" : "rgba(13,148,136,0.08)",
                    border: "1px solid rgba(13,148,136,0.25)", color: "#0d9488",
                    cursor: loading ? "not-allowed" : "pointer", fontSize: 12, letterSpacing: "0.12em",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                  }}
                >
                  {loading ? (
                    <>
                      <div style={{ width: 14, height: 14, border: "2px solid #0d9488", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                      ANALYSING IMAGE...
                    </>
                  ) : "RUN CLASSIFICATION →"}
                </button>
              </div>
            )}

            {!preview && error && (
              <div style={{ background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)", borderRadius: 8, padding: "10px 16px", fontSize: 12, color: "#dc2626" }}>
                ⚠ {error}
              </div>
            )}

            {/* Info box */}
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "16px 20px", marginTop: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
              <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.12em", marginBottom: 12 }}>◈ ACCEPTED CONDITIONS</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {["Melanoma", "Nevus", "BCC", "AK", "BKL", "DF", "VASC", "SCC", "UNK"].map((c) => (
                  <span key={c} style={{ fontSize: 10, color: "#475569", background: "#f1f5f9", border: "1px solid #e2e8f0", padding: "3px 8px", borderRadius: 4 }}>{c}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Results Panel */}
          {result && (
            <div className="result-appear">
              {/* Primary Result */}
              <div style={{ background: "linear-gradient(135deg, #f0fdf9, #eff6ff)", border: "1px solid rgba(13,148,136,0.25)", borderRadius: 16, padding: 24, marginBottom: 16, boxShadow: "0 2px 12px rgba(13,148,136,0.08)" }}>
                <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.15em", marginBottom: 12 }}>◈ DIAGNOSIS RESULT</p>
                <h2 className="logo-text" style={{ fontSize: 26, color: "#0f172a", marginBottom: 6, lineHeight: 1.2 }}>
                  {result.predicted_class}
                </h2>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                  <span style={{ fontSize: 32, fontWeight: 700, color: "#0d9488", fontFamily: "'Syne', sans-serif" }}>
                    {result.confidence.toFixed(1)}%
                  </span>
                  <span style={{ fontSize: 10, color: "#0d9488", background: "rgba(13,148,136,0.1)", border: "1px solid rgba(13,148,136,0.2)", padding: "4px 10px", borderRadius: 20, letterSpacing: "0.1em" }}>
                    {getRiskLabel(result.confidence)}
                  </span>
                </div>
                {/* Confidence meter */}
                <div style={{ height: 6, background: "#e2e8f0", borderRadius: 3, overflow: "hidden" }}>
                  <div className="score-bar" style={{ height: "100%", width: `${result.confidence}%`, background: `linear-gradient(90deg, ${getBarColor(result.confidence)}, ${getBarColor(result.confidence)}99)`, borderRadius: 3 }} />
                </div>
                <p style={{ fontSize: 10, color: "#94a3b8", marginTop: 8 }}>
                  Predicted at {new Date(result.predicted_at).toLocaleTimeString()}
                </p>
              </div>

              {/* All Scores */}
              <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "20px", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.15em", marginBottom: 16 }}>◈ ALL CLASS SCORES</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[...result.all_scores]
                    .sort((a, b) => b.confidence - a.confidence)
                    .map((score, i) => (
                      <div key={i} className="score-row" style={{ borderRadius: 6, padding: "6px 8px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                          <span style={{ fontSize: 11, color: score.class_name === result.predicted_class ? "#0d9488" : "#64748b" }}>
                            {score.class_name === result.predicted_class ? "▶ " : "  "}{score.class_name}
                          </span>
                          <span style={{ fontSize: 11, color: getBarColor(score.confidence), minWidth: 48, textAlign: "right" }}>
                            {score.confidence.toFixed(2)}%
                          </span>
                        </div>
                        <div style={{ height: 3, background: "#e2e8f0", borderRadius: 2, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${score.confidence}%`, background: score.class_name === result.predicted_class ? "#0d9488" : "#cbd5e1", borderRadius: 2, transition: "width 0.8s ease" }} />
                        </div>
                      </div>
                    ))}
                </div>

                <button
                  onClick={reset}
                  style={{ width: "100%", marginTop: 16, padding: "10px", borderRadius: 8, background: "transparent", border: "1px solid #e2e8f0", color: "#94a3b8", cursor: "pointer", fontSize: 11, letterSpacing: "0.1em" }}
                >
                  ANALYSE ANOTHER IMAGE
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}