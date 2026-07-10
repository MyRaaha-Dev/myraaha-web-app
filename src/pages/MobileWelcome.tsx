import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import Logo from "@/components/Logo";

/**
 * MobileWelcome — the pre-intro branded splash screen.
 *
 * MOBILE APK  : This is the very first screen the user sees every time the app
 *               opens (immediately after the native Android splash drawable).
 *               Tapping "Begin your journey" → /intro → /auth.
 *
 * WEB         : Shown as a pre-intro screen before /intro (reached via
 *               navigating to /welcome).  The standard landing site is still
 *               available at /.
 */
const MobileWelcome = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");

  // Auto-proceed is disabled — user taps the CTA.
  const handleBegin = () => {
    // Preserve any ?next= param for the intro slides to pass to auth
    const target = next ? `/intro?next=${next}` : "/intro";
    navigate(target);
  };

  // Preload intro slide assets to avoid jank on next screen
  useEffect(() => {
    const urls = [
      "/src/assets/intro-slide-1.png",
      "/src/assets/intro-slide-2.png",
      "/src/assets/intro-slide-3.png",
    ];
    urls.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  return (
    <div
      id="mobile-welcome-screen"
      className="relative w-full min-h-[100dvh] overflow-hidden flex flex-col"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* ── Full-bleed Background ── */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/myraaha-welcome-bg.png')" }}
        aria-hidden
      />

      {/* ── Dark gradient overlay — richer at bottom for readability ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.18) 40%, rgba(10,4,30,0.70) 72%, rgba(10,4,30,0.92) 100%)",
        }}
        aria-hidden
      />

      {/* ── Content Layer ── */}
      <div className="relative z-10 flex flex-col h-full min-h-[100dvh]">
        {/* Top bar — subtle logo mark */}
        <motion.div
          className="flex items-center px-6 pt-12 pb-0"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
        >
          <Logo to={null} size="sm" variant="inverted" />
        </motion.div>

        {/* Spacer — pushes content to bottom */}
        <div className="flex-1" />

        {/* ── Bottom branding + CTA panel ── */}
        <motion.div
          className="px-7 pb-14 pt-6 flex flex-col gap-6"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.45 }}
        >
          {/* Brand identity block */}
          <div className="flex items-center gap-4">
            {/* Logo icon mark */}
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{
                background: "rgba(255,255,255,0.12)",
                backdropFilter: "blur(12px)",
                border: "1.5px solid rgba(255,255,255,0.22)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              }}
            >
              {/* MyRaaha "mR" SVG mark — white version */}
              <svg
                width="34"
                height="34"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
              >
                {/* Person icon top */}
                <circle cx="20" cy="9" r="5" fill="white" />
                {/* Arms spread — wing shapes */}
                <path
                  d="M6 20 C6 16, 13 12, 20 16 C27 12, 34 16, 34 20"
                  stroke="white"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Body / legs */}
                <path
                  d="M14 20 L14 32 L20 28 L26 32 L26 20"
                  stroke="white"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </div>

            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 32,
                  fontWeight: 800,
                  color: "#ffffff",
                  letterSpacing: "-0.5px",
                  lineHeight: 1.1,
                  textShadow: "0 2px 12px rgba(0,0,0,0.4)",
                }}
              >
                MyRaaha
              </h1>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: 13,
                  fontWeight: 400,
                  color: "rgba(255,255,255,0.82)",
                  letterSpacing: "0.02em",
                  fontStyle: "italic",
                }}
              >
                Your Dream,{" "}
                <em style={{ fontStyle: "normal", color: "#c8b5ff", fontWeight: 600 }}>
                  Reimagined
                </em>
              </p>
            </div>
          </div>

          {/* Tagline / descriptor */}
          <p
            style={{
              margin: 0,
              fontSize: 15,
              color: "rgba(255,255,255,0.72)",
              lineHeight: 1.6,
              maxWidth: 300,
            }}
          >
            Navigate your career. Build your dreams. Find your direction — at your own pace.
          </p>

          {/* ── Primary CTA ── */}
          <motion.button
            id="mobile-welcome-begin-btn"
            onClick={handleBegin}
            whileTap={{ scale: 0.97 }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              width: "100%",
              padding: "17px 24px",
              borderRadius: 16,
              border: "none",
              cursor: "pointer",
              fontSize: 17,
              fontWeight: 700,
              color: "#1B0F40",
              letterSpacing: "-0.2px",
              background: "linear-gradient(135deg, #ffffff 0%, #e8ddff 100%)",
              boxShadow: "0 4px 32px rgba(101,60,255,0.35), 0 1px 0 rgba(255,255,255,0.6) inset",
              WebkitTapHighlightColor: "transparent",
              transition: "box-shadow 0.2s ease",
            }}
            aria-label="Begin your journey — go to intro screens"
          >
            Begin your journey
            {/* Arrow */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <path
                d="M4 10h12M11 5l5 5-5 5"
                stroke="#5500cb"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.button>

          {/* ── Already have account — subtle link ── */}
          <p
            style={{
              margin: "2px 0 0",
              textAlign: "center",
              fontSize: 13,
              color: "rgba(255,255,255,0.5)",
              letterSpacing: "0.01em",
            }}
          >
            Already a member?{" "}
            <button
              id="mobile-welcome-signin-link"
              onClick={() => navigate("/auth?mode=signin")}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                color: "#c8b5ff",
                fontWeight: 600,
                fontSize: 13,
                textDecoration: "underline",
                textUnderlineOffset: 2,
                WebkitTapHighlightColor: "transparent",
              }}
            >
              Sign in
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default MobileWelcome;
