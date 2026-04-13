import { useState, useEffect, useRef } from "react";

const API = "http://localhost:4000/api";

// ─── Styles ──────────────────────────────────────────────────────────────────
const S = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #0d0d1a 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "2rem 1rem",
    fontFamily: "'Syne', sans-serif",
    position: "relative",
    overflow: "hidden",
  },
  glow1: {
    position: "fixed",
    top: "-20%",
    left: "-10%",
    width: "50vw",
    height: "50vw",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  glow2: {
    position: "fixed",
    bottom: "-20%",
    right: "-10%",
    width: "50vw",
    height: "50vw",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  card: {
    position: "relative",
    zIndex: 1,
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "24px",
    padding: "2.5rem 2rem",
    width: "100%",
    maxWidth: "480px",
    backdropFilter: "blur(20px)",
    boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
  },
  headerBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(139,92,246,0.15)",
    border: "1px solid rgba(139,92,246,0.3)",
    borderRadius: "100px",
    padding: "4px 12px",
    fontSize: "12px",
    color: "#a78bfa",
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    marginBottom: "1rem",
  },
  h1: {
    fontSize: "clamp(1.8rem, 5vw, 2.4rem)",
    fontWeight: 800,
    color: "#fff",
    margin: "0 0 0.4rem",
    lineHeight: 1.1,
    letterSpacing: "-0.03em",
  },
  subtitle: {
    fontSize: "14px",
    color: "rgba(255,255,255,0.45)",
    margin: "0 0 2rem",
    lineHeight: 1.5,
  },
  label: {
    display: "block",
    fontSize: "12px",
    fontWeight: 600,
    color: "rgba(255,255,255,0.5)",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    marginBottom: "6px",
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "12px",
    color: "#fff",
    fontSize: "15px",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
    fontFamily: "'Syne', sans-serif",
  },
  field: { marginBottom: "1.2rem" },
  passRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginBottom: "1.2rem",
  },
  passCard: (selected) => ({
    padding: "14px",
    borderRadius: "12px",
    cursor: "pointer",
    textAlign: "center",
    transition: "all 0.2s",
    background: selected ? "rgba(139,92,246,0.2)" : "rgba(255,255,255,0.04)",
    border: selected
      ? "1px solid rgba(139,92,246,0.6)"
      : "1px solid rgba(255,255,255,0.1)",
  }),
  passNum: (selected) => ({
    fontSize: "22px",
    fontWeight: 800,
    color: selected ? "#a78bfa" : "rgba(255,255,255,0.4)",
    lineHeight: 1,
  }),
  passLabel: (selected) => ({
    fontSize: "11px",
    fontWeight: 600,
    color: selected ? "rgba(167,139,250,0.7)" : "rgba(255,255,255,0.25)",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    marginTop: "4px",
  }),
  btn: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(135deg, #7c3aed, #ec4899)",
    border: "none",
    borderRadius: "12px",
    color: "#fff",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    letterSpacing: "0.02em",
    transition: "opacity 0.2s, transform 0.1s",
    fontFamily: "'Syne', sans-serif",
    marginTop: "0.5rem",
  },
  btnDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
  btnSecondary: {
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.15)",
    color: "rgba(255,255,255,0.5)",
    fontSize: "13px",
    borderRadius: "8px",
    padding: "8px 16px",
    cursor: "pointer",
    fontFamily: "'Syne', sans-serif",
    transition: "all 0.2s",
  },
  error: {
    background: "rgba(239,68,68,0.1)",
    border: "1px solid rgba(239,68,68,0.3)",
    borderRadius: "10px",
    padding: "10px 14px",
    color: "#fca5a5",
    fontSize: "13px",
    marginBottom: "1rem",
  },
  otpRow: {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
    marginBottom: "1.5rem",
  },
  otpInput: {
    width: "52px",
    height: "62px",
    textAlign: "center",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "12px",
    color: "#fff",
    fontSize: "24px",
    fontWeight: 700,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "'Syne', sans-serif",
  },
  timer: {
    textAlign: "center",
    fontSize: "13px",
    color: "rgba(255,255,255,0.35)",
    marginBottom: "1rem",
  },
  timerWarn: {
    color: "#f97316",
  },
  successIcon: {
    width: "72px",
    height: "72px",
    background: "linear-gradient(135deg, #7c3aed, #ec4899)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 1.5rem",
    fontSize: "32px",
  },
  successTitle: {
    fontSize: "1.6rem",
    fontWeight: 800,
    color: "#fff",
    textAlign: "center",
    margin: "0 0 0.5rem",
  },
  successSub: {
    fontSize: "14px",
    color: "rgba(255,255,255,0.4)",
    textAlign: "center",
    margin: "0 0 1.5rem",
    lineHeight: 1.6,
  },
  detailRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 0",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    fontSize: "14px",
  },
  detailLabel: {
    color: "rgba(255,255,255,0.35)",
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },
  detailVal: { color: "#fff", fontWeight: 600 },
  divider: {
    borderTop: "1px solid rgba(255,255,255,0.08)",
    margin: "1.5rem 0",
  },
};

// ─── OTP Input Component ─────────────────────────────────────────────────────
function OTPInput({ value, onChange }) {
  const ref0 = useRef();
  const ref1 = useRef();
  const ref2 = useRef();
  const ref3 = useRef();
  const ref4 = useRef();
  const ref5 = useRef();
  const refs = [ref0, ref1, ref2, ref3, ref4, ref5];
  const digits = value.padEnd(6, " ").split("").slice(0, 6);

  function handleKey(i, e) {
    if (e.key === "Backspace") {
      const next = [...digits];
      if (next[i] && next[i] !== " ") {
        next[i] = " ";
        onChange(next.join(""));
      } else if (i > 0) {
        next[i - 1] = " ";
        onChange(next.join(""));
        refs[i - 1].current.focus();
      }
    }
  }
  function handleChange(i, e) {
    const ch = e.target.value.replace(/\D/g, "").slice(-1);
    if (!ch) return;
    const next = [...digits];
    next[i] = ch;
    onChange(next.join(""));
    if (i < 5) refs[i + 1].current.focus();
  }
  function handlePaste(e) {
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const next = pasted.padEnd(6, " ").split("").slice(0, 6);
    onChange(next.join(""));
    refs[Math.min(pasted.length, 5)].current.focus();
    e.preventDefault();
  }

  return (
    <div style={S.otpRow}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={refs[i]}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d === " " ? "" : d}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          style={{
            ...S.otpInput,
            borderColor:
              d && d !== " "
                ? "rgba(139,92,246,0.6)"
                : "rgba(255,255,255,0.12)",
          }}
        />
      ))}
    </div>
  );
}

// ─── Timer ───────────────────────────────────────────────────────────────────
function Timer({ expiresAt, onExpire }) {
  const [left, setLeft] = useState(Math.max(0, expiresAt - Date.now()));

  useEffect(() => {
    const t = setInterval(() => {
      const rem = Math.max(0, expiresAt - Date.now());
      setLeft(rem);
      if (rem === 0) {
        clearInterval(t);
        onExpire();
      }
    }, 500);
    return () => clearInterval(t);
  }, [expiresAt]);

  const secs = Math.ceil(left / 1000);
  const m = Math.floor(secs / 60),
    s = secs % 60;
  const warn = secs < 60;
  return (
    <p style={{ ...S.timer, ...(warn ? S.timerWarn : {}) }}>
      OTP expires in {m}:{String(s).padStart(2, "0")}
    </p>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState("form"); // form | otp | success
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    passes: "",
  });
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [expiresAt, setExpiresAt] = useState(null);
  const [expired, setExpired] = useState(false);
  const [registration, setRegistration] = useState(null);

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleRegister() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      setExpiresAt(data.expiresAt);
      setExpired(false);
      setStep("otp");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify() {
    if (otp.replace(/\s/g, "").length < 6) {
      setError("Enter all 6 digits.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: form.phone, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      setRegistration(data.registration);
      setStep("success");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: form.phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      setExpiresAt(data.expiresAt);
      setExpired(false);
      setOtp("");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&display=swap"
        rel="stylesheet"
      />
      <div style={S.page}>
        <div style={S.glow1} />
        <div style={S.glow2} />

        <div style={S.card}>
          {/* ── FORM ── */}
          {step === "form" && (
            <>
              <div style={S.headerBadge}>
                <span>🎵</span> Live Event
              </div>
              <h1 style={S.h1}>Register Now</h1>
              <p style={S.subtitle}>
                Secure your spot for the biggest concert of the year.
              </p>

              {error && <div style={S.error}>{error}</div>}

              <div style={S.field}>
                <label style={S.label}>Full Name</label>
                <input
                  style={S.input}
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </div>
              <div style={S.field}>
                <label style={S.label}>Email Address</label>
                <input
                  style={S.input}
                  placeholder="john@example.com"
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                />
              </div>
              <div style={S.field}>
                <label style={S.label}>Phone Number</label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <div
                    style={{
                      ...S.input,
                      width: "64px",
                      flexShrink: 0,
                      color: "#a78bfa",
                      fontWeight: 700,
                      textAlign: "center",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    +91
                  </div>
                  <input
                    style={{ ...S.input, flex: 1 }}
                    placeholder="9876543210"
                    type="tel"
                    maxLength={10}
                    value={form.phone.replace("+91", "")}
                    onChange={(e) => {
                      const digits = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10);
                      set("phone", "+91" + digits);
                    }}
                  />
                </div>
              </div>
              <label style={S.label}>Number of Passes</label>
              <div style={S.passRow}>
                {["1", "2"].map((n) => (
                  <div
                    key={n}
                    style={S.passCard(form.passes === n)}
                    onClick={() => set("passes", n)}
                  >
                    <div style={S.passNum(form.passes === n)}>{n}</div>
                    <div style={S.passLabel(form.passes === n)}>
                      {n === "1" ? "Pass" : "Passes"}
                    </div>
                  </div>
                ))}
              </div>

              <button
                style={{ ...S.btn, ...(loading ? S.btnDisabled : {}) }}
                onClick={handleRegister}
                disabled={loading}
              >
                {loading ? "Sending OTP…" : "Get OTP & Continue →"}
              </button>
            </>
          )}

          {/* ── OTP ── */}
          {step === "otp" && (
            <>
              <div style={S.headerBadge}>
                <span>🔐</span> Verify OTP
              </div>
              <h1 style={{ ...S.h1, fontSize: "1.8rem" }}>Check your phone</h1>
              <p style={S.subtitle}>
                We sent a 6-digit code to
                <br />
                <strong style={{ color: "rgba(255,255,255,0.7)" }}>
                  {form.phone}
                </strong>{" "}
                &amp;{" "}
                <strong style={{ color: "rgba(255,255,255,0.7)" }}>
                  {form.email}
                </strong>
              </p>

              {error && <div style={S.error}>{error}</div>}

              <OTPInput value={otp} onChange={setOtp} />

              {expiresAt && !expired && (
                <Timer
                  expiresAt={expiresAt}
                  onExpire={() => setExpired(true)}
                />
              )}
              {expired && (
                <p style={{ ...S.timer, color: "#ef4444" }}>OTP expired.</p>
              )}

              <button
                style={{
                  ...S.btn,
                  ...(loading || expired ? S.btnDisabled : {}),
                }}
                onClick={handleVerify}
                disabled={loading || expired}
              >
                {loading ? "Verifying…" : "Verify & Register →"}
              </button>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "12px",
                  justifyContent: "center",
                }}
              >
                <button
                  style={S.btnSecondary}
                  onClick={() => {
                    setStep("form");
                    setError("");
                    setOtp("");
                  }}
                >
                  ← Back
                </button>
                <button
                  style={S.btnSecondary}
                  onClick={handleResend}
                  disabled={loading}
                >
                  Resend OTP
                </button>
              </div>
            </>
          )}

          {/* ── SUCCESS ── */}
          {step === "success" && registration && (
            <>
              <div style={S.successIcon}>🎉</div>
              <h2 style={S.successTitle}>You're In!</h2>
              <p style={S.successSub}>
                Your registration is confirmed. A confirmation has been sent to
                your phone and email.
              </p>

              <div
                style={{
                  background: "rgba(139,92,246,0.08)",
                  border: "1px solid rgba(139,92,246,0.2)",
                  borderRadius: "16px",
                  padding: "1.2rem 1.4rem",
                }}
              >
                {[
                  ["Name", registration.name],
                  ["Email", registration.email],
                  ["Phone", registration.phone],
                  [
                    "Passes",
                    `${registration.passes} Pass${registration.passes > 1 ? "es" : ""}`,
                  ],
                ].map(([k, v]) => (
                  <div key={k} style={S.detailRow}>
                    <span style={S.detailLabel}>{k}</span>
                    <span style={S.detailVal}>{v}</span>
                  </div>
                ))}
              </div>

              <div style={{ ...S.divider }} />
              <p
                style={{ ...S.subtitle, textAlign: "center", fontSize: "12px" }}
              >
                Show this confirmation at the venue entrance. See you there! 🎵
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
