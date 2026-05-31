"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import axios from "axios";
import Link from "next/link";
import API_URL from "../../../lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [history, setHistory] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get("auth-token");
    if (!token) { router.replace("/login"); return; }
    setUsername(Cookies.get("username") || "User");

    Promise.all([
      axios.get(`${API_URL}/predictions/history`, {
        headers: { Authorization: `Bearer ${token}`, "ngrok-skip-browser-warning": "true" },
      }),
      axios.get(`${API_URL}/metadata`, {
        headers: { Authorization: `Bearer ${token}`, "ngrok-skip-browser-warning": "true" },
      }),
    ])
      .then(([histRes, metaRes]) => {
        setHistory(histRes.data?.predictions || []);
        setMetadata(metaRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = () => {
    Cookies.remove("auth-token");
    Cookies.remove("username");
    Cookies.remove("userId");
    router.replace("/login");
  };

  const getConfidenceColor = (conf) => {
    if (conf >= 80) return "#059669";
    if (conf >= 50) return "#d97706";
    return "#dc2626";
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", fontFamily: "'DM Mono', 'Fira Code', monospace", color: "#1e293b" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #e2e8f0; } ::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 2px; }
        .nav-link { transition: all 0.2s; }
        .nav-link:hover { color: #0d9488 !important; }
        .card-hover { transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
        .card-hover:hover { transform: translateY(-3px); box-shadow: 0 20px 40px rgba(13,148,136,0.1); }
        .action-card { transition: all 0.3s ease; cursor: pointer; }
        .action-card:hover { transform: translateY(-4px); }
        .scan-line { position: relative; overflow: hidden; }
        .scan-line::after { content: ''; position: absolute; top: -100%; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, #0d9488, transparent); animation: scan 3s ease-in-out infinite; }
        @keyframes scan { 0%{top:-5%} 100%{top:105%} }
        .badge { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 0.1em; }
        .table-row:hover { background: rgba(13,148,136,0.04); }
        .logo-text { font-family: 'Syne', sans-serif; font-weight: 800; letter-spacing: -0.02em; }
        .stat-number { font-family: 'Syne', sans-serif; font-weight: 700; }
      `}</style>

      {/* Navbar */}
      <nav style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(20px)", borderBottom: "1px solid #e2e8f0", padding: "0 32px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 12px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #0d9488, #0284c7)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 16 }}>🔬</span>
          </div>
          <div>
            <span className="logo-text" style={{ fontSize: 15, color: "#0f172a" }}>DermaScan</span>
            <span style={{ marginLeft: 8, fontSize: 10, background: "rgba(13,148,136,0.1)", color: "#0d9488", padding: "2px 8px", borderRadius: 20, border: "1px solid rgba(13,148,136,0.25)" }} className="badge">AI · ResNet50</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {[
            { href: "/predict", label: "PREDICT" },
            { href: "/cv-operations", label: "CV OPS" },
          ].map(({ href, label }) => (
            <Link key={href} href={href} className="nav-link" style={{ fontSize: 11, color: "#64748b", padding: "6px 14px", borderRadius: 6, textDecoration: "none", letterSpacing: "0.08em" }}>
              {label}
            </Link>
          ))}
          <button onClick={handleLogout} style={{ fontSize: 11, color: "#dc2626", padding: "6px 14px", borderRadius: 6, background: "rgba(220,38,38,0.07)", border: "1px solid rgba(220,38,38,0.18)", cursor: "pointer", letterSpacing: "0.08em", marginLeft: 4 }}>
            LOGOUT
          </button>
        </div>
      </nav>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 32px" }}>

        {/* Hero */}
        <div style={{ marginBottom: 48 }}>
          <p style={{ fontSize: 11, color: "#0d9488", letterSpacing: "0.2em", marginBottom: 8 }}>◈ DIAGNOSTIC DASHBOARD</p>
          <h1 className="logo-text" style={{ fontSize: 42, color: "#0f172a", lineHeight: 1.1, marginBottom: 12 }}>
            Welcome back,<br />
          </h1>
          <p style={{ fontSize: 13, color: "#64748b", maxWidth: 480, lineHeight: 1.8 }}>
            ResNet50-based skin disease classifier. Upload dermatological images for AI-powered diagnosis and computer vision analysis.
          </p>
        </div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
          {[
            { label: "TOTAL SCANS", value: loading ? "—" : history.length, icon: "⬡", color: "#0d9488" },
            { label: "AVG CONFIDENCE", icon: "◎", color: "#6366f1",
              value: loading ? "—" : history.length ? `${(history.reduce((s, h) => s + h.confidence, 0) / history.length).toFixed(1)}%` : "—" },
            { label: "MODEL", value: metadata?.base_architecture?.split(/[\s(]/)[0] || "ResNet50", icon: "◈", color: "#d97706" },
            { label: "CLASSES", value: metadata?.num_classes ?? "—", icon: "▦", color: "#dc2626" },
          ].map((stat) => (
            <div key={stat.label} className="card-hover" style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "20px 22px", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <span style={{ fontSize: 11, color: "#94a3b8", letterSpacing: "0.1em" }}>{stat.label}</span>
                <span style={{ fontSize: 18, color: stat.color }}>{stat.icon}</span>
              </div>
              <p className="stat-number" style={{ fontSize: 28, color: stat.color }}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Action Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 32 }}>
          <Link href="/predict" style={{ textDecoration: "none" }}>
            <div className="action-card scan-line" style={{ background: "linear-gradient(135deg, #0f766e 0%, #0369a1 100%)", border: "1px solid rgba(13,148,136,0.3)", borderRadius: 16, padding: 28, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, right: 0, width: 120, height: 120, background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)", borderRadius: "50%" }} />
              <div style={{ position: "relative" }}>
                <div style={{ fontSize: 32, marginBottom: 16 }}>🩺</div>
                <h2 className="logo-text" style={{ fontSize: 20, color: "#ffffff", marginBottom: 8 }}>Classify Disease</h2>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", lineHeight: 1.7, marginBottom: 20 }}>
                  Upload a skin lesion image for instant AI classification across {metadata?.num_classes ?? 9} disease categories.
                </p>
                <span style={{ fontSize: 11, color: "#ffffff", background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.35)", padding: "6px 16px", borderRadius: 20, letterSpacing: "0.1em" }}>
                  START SCAN →
                </span>
              </div>
            </div>
          </Link>

          <Link href="/cv-operations" style={{ textDecoration: "none" }}>
            <div className="action-card" style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 28, position: "relative", overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
              <div style={{ position: "absolute", top: 0, right: 0, width: 120, height: 120, background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)", borderRadius: "50%" }} />
              <div style={{ position: "relative" }}>
                <div style={{ fontSize: 32, marginBottom: 16 }}>🔭</div>
                <h2 className="logo-text" style={{ fontSize: 20, color: "#0f172a", marginBottom: 8 }}>CV Operations</h2>
                <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.7, marginBottom: 20 }}>
                  Visualize 10 computer vision operations: edge detection, HSV, CLAHE, Sobel, Canny, and more.
                </p>
                <span style={{ fontSize: 11, color: "#6366f1", background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.25)", padding: "6px 16px", borderRadius: 20, letterSpacing: "0.1em" }}>
                  EXPLORE →
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Model Info */}
        {metadata && (
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "20px 24px", marginBottom: 32, boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
            <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.15em", marginBottom: 16 }}>◈ MODEL METADATA</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
              {[
                { k: "Architecture", v: metadata.base_architecture },
                { k: "Framework", v: metadata.framework },
                { k: "Task", v: metadata.task },
                { k: "Input", v: `${metadata.input_shape?.join("×")}` },
                { k: "Preprocessing", v: metadata.preprocessing },
              ].map(({ k, v }) => (
                <div key={k}>
                  <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.1em", marginBottom: 4 }}>{k}</p>
                  <p style={{ fontSize: 13, color: "#334155", fontWeight: 500 }}>{v}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disease Classes */}
        {metadata?.classes && (
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "20px 24px", marginBottom: 32, boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
            <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.15em", marginBottom: 16 }}>◈ DETECTABLE CONDITIONS</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {metadata.classes.map((cls, i) => (
                <span key={i} style={{ fontSize: 11, color: "#475569", background: "#f1f5f9", border: "1px solid #e2e8f0", padding: "5px 12px", borderRadius: 6, letterSpacing: "0.04em" }}>
                  {cls}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Recent Predictions */}
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "24px", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div>
              <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.15em", marginBottom: 4 }}>◈ SCAN HISTORY</p>
              <h2 className="logo-text" style={{ fontSize: 16, color: "#0f172a" }}>Recent Predictions</h2>
            </div>
            <Link href="/predict" style={{ fontSize: 11, color: "#0d9488", textDecoration: "none", background: "rgba(13,148,136,0.07)", border: "1px solid rgba(13,148,136,0.2)", padding: "5px 14px", borderRadius: 6, letterSpacing: "0.08em" }}>
              + NEW SCAN
            </Link>
          </div>

          {loading ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", padding: "40px 0", color: "#94a3b8", fontSize: 13 }}>
              <div style={{ width: 16, height: 16, border: "2px solid #0d9488", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              Loading scan history...
            </div>
          ) : history.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 0" }}>
              <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.3 }}>🔬</div>
              <p style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>No scans yet</p>
              <p style={{ fontSize: 12, color: "#94a3b8", marginBottom: 20 }}>Your diagnostic history will appear here</p>
              <Link href="/predict" style={{ fontSize: 11, color: "#0d9488", background: "rgba(13,148,136,0.07)", border: "1px solid rgba(13,148,136,0.2)", padding: "8px 20px", borderRadius: 8, textDecoration: "none", letterSpacing: "0.08em" }}>
                FIRST SCAN →
              </Link>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                    {["DATE", "DIAGNOSIS", "CONFIDENCE", "FILE"].map((h) => (
                      <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontSize: 10, color: "#94a3b8", letterSpacing: "0.12em", fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 10).map((item, i) => (
                    <tr key={i} className="table-row" style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px", fontSize: 11, color: "#94a3b8" }}>
                        {new Date(item.predicted_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" })}
                      </td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ fontSize: 12, color: "#1e293b", fontWeight: 500 }}>{item.predicted_class}</span>
                      </td>
                      <td style={{ padding: "12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 80, height: 4, background: "#e2e8f0", borderRadius: 2, overflow: "hidden" }}>
                            <div style={{ width: `${item.confidence}%`, height: "100%", background: getConfidenceColor(item.confidence), borderRadius: 2 }} />
                          </div>
                          <span style={{ fontSize: 11, color: getConfidenceColor(item.confidence), minWidth: 40 }}>
                            {item.confidence.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: "12px", fontSize: 11, color: "#94a3b8" }}>
                        {item.image_filename ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}