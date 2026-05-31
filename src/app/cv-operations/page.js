"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import axios from "axios";
import Link from "next/link";
import API_URL from "../../../lib/api";

const ALL_OPS = [
  { id: "rgb_channels",          label: "RGB Channels",          icon: "🎨", desc: "Splits into R, G, B components" },
  { id: "hsv_color_space",        label: "HSV Colour Space",       icon: "🌈", desc: "Hue, Saturation, Value analysis" },
  { id: "histogram_equalization", label: "Histogram Equalization", icon: "📊", desc: "Global contrast enhancement" },
  { id: "clahe",                  label: "CLAHE",                  icon: "⬡", desc: "Adaptive local contrast" },
  { id: "gaussian_blur",          label: "Gaussian Blur",          icon: "〰", desc: "Noise reduction (7×7 kernel)" },
  { id: "sharpening",             label: "Sharpening",             icon: "◈", desc: "Laplacian edge enhancement" },
  { id: "canny_edges",            label: "Canny Edges",            icon: "▦", desc: "Multi-stage edge detection" },
  { id: "sobel_edges",            label: "Sobel X & Y",            icon: "↔", desc: "Gradient direction analysis" },
  { id: "laplacian",              label: "Laplacian",              icon: "◎", desc: "Second-derivative operator" },
  { id: "threshold_segmentation", label: "Threshold Segmentation", icon: "◑", desc: "Binary lesion segmentation" },
];

export default function CVOperationsPage() {
  const router = useRouter();
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [selectedOps, setSelectedOps] = useState(new Set(ALL_OPS.map((o) => o.id)));
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeOp, setActiveOp] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const token = Cookies.get("auth-token");
    if (!token) router.replace("/login");
  }, [router]);

  const handleFile = (f) => {
    if (!f || !f.type.startsWith("image/")) { setError("Please upload a valid image."); return; }
    setFile(f); setError(""); setResults(null); setActiveOp(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  };

  const toggleOp = (id) => {
    setSelectedOps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) { if (next.size > 1) next.delete(id); }
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelectedOps(new Set(ALL_OPS.map((o) => o.id)));
  const clearAll = () => setSelectedOps(new Set([ALL_OPS[0].id]));

  const handleSubmit = async () => {
    if (!file) { setError("Please select an image first."); return; }
    setLoading(true); setError(""); setResults(null); setActiveOp(null);
    const token = Cookies.get("auth-token");
    const formData = new FormData();
    formData.append("image", file);
    const opsParam = [...selectedOps].join(",");
    try {
      const res = await axios.post(`${API_URL}/cv-operations?ops=${opsParam}`, formData, {
        headers: { Authorization: `Bearer ${token}`, "ngrok-skip-browser-warning": "true", "Content-Type": "multipart/form-data" },
      });
      setResults(res.data);
      setActiveOp(res.data.operations[0]?.id ?? null);
    } catch (err) {
      setError(err.response?.data?.detail || "CV operations failed.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setFile(null); setPreview(null); setResults(null); setError(""); setActiveOp(null); };

  const activeResult = results?.operations?.find((op) => op.id === activeOp);
  const activeOpMeta = ALL_OPS.find((o) => o.id === activeOp);

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", fontFamily: "'DM Mono', 'Fira Code', monospace", color: "#1e293b" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .logo-text { font-family: 'Syne', sans-serif; font-weight: 800; letter-spacing: -0.02em; }
        .nav-link:hover { color: #0d9488 !important; }
        .op-chip { transition: all 0.15s; cursor: pointer; }
        .op-chip:hover { border-color: rgba(13,148,136,0.4) !important; background: rgba(13,148,136,0.03) !important; }
        .op-tab { transition: all 0.2s; cursor: pointer; }
        .op-tab:hover { background: rgba(13,148,136,0.06) !important; }
        .op-tab.active-tab { background: rgba(13,148,136,0.09) !important; border-color: rgba(13,148,136,0.35) !important; color: #0d9488 !important; }
        .upload-zone:hover { border-color: rgba(13,148,136,0.45) !important; background: rgba(13,148,136,0.02) !important; }
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: translateY(0) } }
        .img-appear { animation: fadeIn 0.3s ease; }
        .run-btn { transition: all 0.2s; }
        .run-btn:hover:not(:disabled) { background: rgba(13,148,136,0.14) !important; box-shadow: 0 0 20px rgba(13,148,136,0.12); }
        .thumb-card { transition: border-color 0.2s; }
        .thumb-card:hover { border-color: rgba(13,148,136,0.4) !important; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: #e2e8f0; }
        ::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 2px; }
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
          {[{ href: "/dashboard", label: "DASHBOARD" }, { href: "/predict", label: "PREDICT" }].map(({ href, label }) => (
            <Link key={href} href={href} className="nav-link" style={{ fontSize: 11, color: "#64748b", padding: "6px 14px", borderRadius: 6, textDecoration: "none", letterSpacing: "0.08em" }}>
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 32px" }}>
        <div style={{ marginBottom: 40 }}>
          <p style={{ fontSize: 11, color: "#6366f1", letterSpacing: "0.2em", marginBottom: 8 }}>◈ COMPUTER VISION PIPELINE</p>
          <h1 className="logo-text" style={{ fontSize: 40, color: "#0f172a", lineHeight: 1.1, marginBottom: 10 }}>
            CV Operations<br /><span style={{ color: "#6366f1" }}>Visualizer</span>
          </h1>
          <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.8, maxWidth: 520 }}>
            Apply and visualize all 10 image processing operations used in the diagnostic pipeline. Select operations, upload an image, and inspect each transformation.
          </p>
        </div>

        {/* Layout: Left controls + Right viewer */}
        <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 24, alignItems: "start" }}>

          {/* LEFT: Upload + Op selector */}
          <div>
            {/* Upload */}
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, marginBottom: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
              <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.12em", marginBottom: 14 }}>◈ INPUT IMAGE</p>

              {!preview ? (
                <div
                  className="upload-zone"
                  style={{ border: `2px dashed ${dragOver ? "rgba(13,148,136,0.5)" : "#cbd5e1"}`, borderRadius: 10, padding: "32px 20px", textAlign: "center", cursor: "pointer", background: "#f8fafc", transition: "all 0.3s" }}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
                >
                  <div style={{ fontSize: 32, opacity: 0.4, marginBottom: 10 }}>🩻</div>
                  <p style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>Drop or click to upload</p>
                  <p style={{ fontSize: 10, color: "#94a3b8" }}>JPG · PNG · WebP</p>
                  <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
                </div>
              ) : (
                <div>
                  <div style={{ position: "relative", borderRadius: 8, overflow: "hidden", marginBottom: 10 }}>
                    <img src={preview} alt="Input" style={{ width: "100%", height: 160, objectFit: "cover", display: "block" }} />
                    <button onClick={reset} style={{ position: "absolute", top: 6, right: 6, background: "rgba(255,255,255,0.92)", border: "1px solid #e2e8f0", color: "#64748b", padding: "3px 8px", borderRadius: 5, cursor: "pointer", fontSize: 10 }}>
                      ✕
                    </button>
                  </div>
                  <p style={{ fontSize: 10, color: "#64748b", marginBottom: 2 }}>{file?.name}</p>
                  <p style={{ fontSize: 10, color: "#94a3b8" }}>{(file?.size / 1024).toFixed(1)} KB</p>
                </div>
              )}
            </div>

            {/* Operation Selector */}
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, marginBottom: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.12em" }}>◈ SELECT OPERATIONS ({selectedOps.size}/10)</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={selectAll} style={{ fontSize: 9, color: "#0d9488", background: "none", border: "none", cursor: "pointer", letterSpacing: "0.08em" }}>ALL</button>
                  <span style={{ color: "#cbd5e1" }}>|</span>
                  <button onClick={clearAll} style={{ fontSize: 9, color: "#94a3b8", background: "none", border: "none", cursor: "pointer", letterSpacing: "0.08em" }}>CLEAR</button>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {ALL_OPS.map((op) => {
                  const active = selectedOps.has(op.id);
                  return (
                    <div
                      key={op.id}
                      className="op-chip"
                      onClick={() => toggleOp(op.id)}
                      style={{
                        display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 8,
                        border: `1px solid ${active ? "rgba(13,148,136,0.3)" : "#e2e8f0"}`,
                        background: active ? "rgba(13,148,136,0.05)" : "#f8fafc",
                      }}
                    >
                      <span style={{ fontSize: 14 }}>{op.icon}</span>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 11, color: active ? "#0d9488" : "#475569", marginBottom: 1 }}>{op.label}</p>
                        <p style={{ fontSize: 9, color: "#94a3b8" }}>{op.desc}</p>
                      </div>
                      <div style={{ width: 14, height: 14, borderRadius: 4, border: `1px solid ${active ? "#0d9488" : "#cbd5e1"}`, background: active ? "#0d9488" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        {active && <span style={{ fontSize: 9, color: "#ffffff", fontWeight: 700 }}>✓</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {error && (
              <div style={{ background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.18)", borderRadius: 8, padding: "10px 14px", fontSize: 11, color: "#dc2626", marginBottom: 14 }}>
                ⚠ {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading || !file}
              className="run-btn"
              style={{
                width: "100%", padding: "14px", borderRadius: 10,
                background: !file ? "rgba(13,148,136,0.03)" : "rgba(13,148,136,0.07)",
                border: `1px solid ${!file ? "#e2e8f0" : "rgba(13,148,136,0.25)"}`,
                color: !file ? "#94a3b8" : "#0d9488",
                cursor: loading || !file ? "not-allowed" : "pointer",
                fontSize: 11, letterSpacing: "0.12em",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8
              }}
            >
              {loading ? (
                <>
                  <div style={{ width: 14, height: 14, border: "2px solid #0d9488", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  PROCESSING {selectedOps.size} OPERATIONS...
                </>
              ) : `RUN ${selectedOps.size} OPERATIONS →`}
            </button>
          </div>

          {/* RIGHT: Results Viewer */}
          <div>
            {!results && !loading && (
              <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: "80px 40px", textAlign: "center", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.25 }}>🔭</div>
                <p className="logo-text" style={{ fontSize: 18, color: "#94a3b8", marginBottom: 8 }}>No results yet</p>
                <p style={{ fontSize: 12, color: "#cbd5e1" }}>Upload an image and run operations to see visualizations</p>
              </div>
            )}

            {loading && (
              <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: "80px 40px", textAlign: "center", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                <div style={{ width: 48, height: 48, border: "3px solid rgba(13,148,136,0.15)", borderTopColor: "#0d9488", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 20px" }} />
                <p className="logo-text" style={{ fontSize: 16, color: "#0d9488", marginBottom: 6 }}>Processing Pipeline</p>
                <p style={{ fontSize: 12, color: "#94a3b8" }}>Applying {selectedOps.size} computer vision operations...</p>
              </div>
            )}

            {results && (
              <div className="img-appear">
                {/* Tab Strip */}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
                  <button
                    className={`op-tab ${activeOp === "__original__" ? "active-tab" : ""}`}
                    onClick={() => setActiveOp("__original__")}
                    style={{
                      fontSize: 10, padding: "6px 14px", borderRadius: 6, border: "1px solid #e2e8f0",
                      background: activeOp === "__original__" ? "rgba(13,148,136,0.09)" : "#ffffff",
                      color: activeOp === "__original__" ? "#0d9488" : "#64748b",
                      letterSpacing: "0.08em", cursor: "pointer"
                    }}
                  >
                    ORIGINAL
                  </button>
                  {results.operations.map((op) => {
                    const meta = ALL_OPS.find((o) => o.id === op.id);
                    return (
                      <button
                        key={op.id}
                        className={`op-tab ${activeOp === op.id ? "active-tab" : ""}`}
                        onClick={() => setActiveOp(op.id)}
                        style={{
                          fontSize: 10, padding: "6px 14px", borderRadius: 6, border: "1px solid #e2e8f0",
                          background: activeOp === op.id ? "rgba(13,148,136,0.09)" : "#ffffff",
                          color: activeOp === op.id ? "#0d9488" : "#64748b",
                          letterSpacing: "0.08em", cursor: "pointer"
                        }}
                      >
                        {meta?.icon} {op.label.toUpperCase().slice(0, 12)}
                      </button>
                    );
                  })}
                </div>

                {/* Active Image View */}
                <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                  <div style={{ padding: "16px 20px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.12em", marginBottom: 4 }}>
                        {activeOp === "__original__" ? "◈ ORIGINAL INPUT" : `◈ ${activeOpMeta?.icon ?? ""} ${activeOpMeta?.label?.toUpperCase() ?? ""}`}
                      </p>
                      <p style={{ fontSize: 12, color: "#64748b" }}>
                        {activeOp === "__original__" ? "Uploaded image before processing" : activeResult?.description ?? ""}
                      </p>
                    </div>
                    <span style={{ fontSize: 10, color: "#94a3b8", background: "#f1f5f9", border: "1px solid #e2e8f0", padding: "4px 10px", borderRadius: 4 }}>
                      {activeOp === "__original__" ? "INPUT" : `OP ${results.operations.findIndex((o) => o.id === activeOp) + 1}/${results.operations.length}`}
                    </span>
                  </div>

                  <div style={{ padding: 20 }}>
                    <img
                      key={activeOp}
                      className="img-appear"
                      src={activeOp === "__original__" ? results.original : activeResult?.image}
                      alt={activeOp}
                      style={{ width: "100%", borderRadius: 8, display: "block", border: "1px solid #e2e8f0" }}
                    />
                  </div>
                </div>

                {/* Thumbnail Grid */}
                <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 16, marginTop: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                  <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.12em", marginBottom: 12 }}>◈ ALL OPERATIONS OVERVIEW</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
                    <div
                      className="thumb-card"
                      onClick={() => setActiveOp("__original__")}
                      style={{ cursor: "pointer", borderRadius: 6, overflow: "hidden", border: `1px solid ${activeOp === "__original__" ? "rgba(13,148,136,0.45)" : "#e2e8f0"}` }}
                    >
                      <img src={results.original} alt="original" style={{ width: "100%", height: 60, objectFit: "cover", display: "block" }} />
                      <p style={{ fontSize: 8, color: "#94a3b8", padding: "4px 6px", textAlign: "center", background: "#f8fafc", letterSpacing: "0.06em" }}>ORIGINAL</p>
                    </div>
                    {results.operations.map((op) => (
                      <div
                        key={op.id}
                        className="thumb-card"
                        onClick={() => setActiveOp(op.id)}
                        style={{ cursor: "pointer", borderRadius: 6, overflow: "hidden", border: `1px solid ${activeOp === op.id ? "rgba(13,148,136,0.45)" : "#e2e8f0"}` }}
                      >
                        <img src={op.image} alt={op.label} style={{ width: "100%", height: 60, objectFit: "cover", display: "block" }} />
                        <p style={{ fontSize: 8, color: "#94a3b8", padding: "4px 6px", textAlign: "center", background: "#f8fafc", letterSpacing: "0.06em", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
                          {op.label.toUpperCase()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}