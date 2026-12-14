import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, RefreshCw, Mail } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const EMAIL_VERIFIED_EVENT_KEY = "myraaha_email_verified_event";
const AUTH_EVENTS_CHANNEL = "myraaha_auth_events";
const PUBLIC_SITE_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_PUBLIC_SITE_URL ||
  "https://myraaha.lovable.app";

const getStoredPendingEmail = () => {
  try { return localStorage.getItem("myraaha_pending_email"); } catch { return null; }
};

const getAuthEmailRedirect = (targetEmail: string) => {
  const origin = window.location.origin.includes("id-preview--") ? PUBLIC_SITE_URL : window.location.origin;
  return `${origin}/auth?email=${encodeURIComponent(targetEmail)}`;
};

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const stateEmail = ((location.state as { email?: string }) || {}).email;
  const queryEmail = new URLSearchParams(location.search).get("email") || undefined;
  const email = stateEmail || queryEmail || getStoredPendingEmail() || "";

  const [resendTimer, setResendTimer] = useState(30);
  const [resending, setResending] = useState(false);

  const goToVerifiedLogin = () => {
    if (email) {
      try { localStorage.setItem("myraaha_pending_email", email); } catch { /* noop */ }
    }
    navigate(`/auth?mode=signin${email ? `&email=${encodeURIComponent(email)}` : ""}&verified=1`, { replace: true });
  };

  useEffect(() => {
    if (!email) navigate("/auth", { replace: true });
  }, [email, navigate]);

  // Once the real auth session is established in this tab, move to login.
  useEffect(() => {
    if (user) {
      goToVerifiedLogin();
    }
  }, [user]);

  // The confirmation link opens a second tab. That tab broadcasts this event,
  // so the original waiting tab can update immediately instead of staying stuck.
  useEffect(() => {
    const onVerified = (incomingEmail?: string) => {
      if (!email || !incomingEmail || incomingEmail.toLowerCase() === email.toLowerCase()) {
        goToVerifiedLogin();
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key !== EMAIL_VERIFIED_EVENT_KEY || !event.newValue) return;
      try { onVerified(JSON.parse(event.newValue)?.email); } catch { onVerified(); }
    };

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(AUTH_EVENTS_CHANNEL);
      channel.onmessage = (event) => {
        if (event.data?.type === "email_verified") onVerified(event.data.email);
      };
    } catch { /* BroadcastChannel may be unavailable in some webviews */ }

    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      channel?.close();
    };
  }, [email]);

  // Poll this tab as a fallback. This covers preview → published redirects too,
  // where browser cross-origin rules block tab-to-tab events.
  useEffect(() => {
    const id = setInterval(async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) goToVerifiedLogin();
      if (email) {
        const { data: verified } = await supabase.rpc("is_email_verified", { _email: email });
        if (verified) goToVerifiedLogin();
      }
    }, 1200);
    return () => clearInterval(id);
  }, [email]);

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  const handleResend = async () => {
    if (resendTimer > 0 || !email) return;
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: getAuthEmailRedirect(email) },
      });
      if (error) {
        toast.error(error.message || "Could not resend the verification email");
      } else {
        toast.success("Verification email sent again — check your inbox.");
        setResendTimer(30);
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col gap-6 my-auto relative"
      >
        <button
          onClick={() => navigate("/auth?mode=signup")}
          className="absolute left-2 top-2 sm:left-6 sm:top-6 w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors text-gray-600"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="flex flex-col items-center text-center mt-6">
          <img
            src="/myraaha-logo.png"
            alt="myRaaha Logo"
            className="h-28 w-auto object-contain mb-1"
          />
          <h1 className="text-3xl font-black text-[#5500cb] tracking-tight">myRaaha</h1>
          <p className="text-[13px] font-bold text-gray-800 tracking-wide mt-1">
            Your Dream, <span className="italic">Reimagined</span>
          </p>
        </div>

        <div className="text-center mt-2 space-y-3">
          <div className="mx-auto w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center">
            <Mail size={28} className="text-[#5500cb]" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Check your inbox</h2>
          <p className="text-[13px] text-gray-500 max-w-[300px] mx-auto leading-relaxed">
            We sent a verification link to{" "}
            <span className="font-semibold text-gray-800 break-all">{email}</span>.
            Tap the link in that email to confirm your account — this page will
            update automatically once you're verified.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 mt-2">
          <div className="flex items-center gap-2 font-body text-sm text-gray-500">
            <span>Didn't get the email?</span>
            <button
              onClick={handleResend}
              disabled={resendTimer > 0 || resending}
              className={`font-bold flex items-center gap-1.5 ${
                resendTimer > 0 || resending
                  ? "text-gray-400"
                  : "text-[#5500cb] hover:underline"
              }`}
            >
              <RefreshCw size={14} className={resending ? "animate-spin" : ""} />
              {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend link"}
            </button>
          </div>
          <p className="font-body text-[11px] text-gray-400 text-center mt-2 leading-relaxed">
            💡 Don't see it? Check spam/promotions folder.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default VerifyEmail;
