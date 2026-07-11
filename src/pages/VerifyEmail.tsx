import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, RefreshCw, Mail } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { email } = (location.state as { email?: string }) || {};

  const [resendTimer, setResendTimer] = useState(30);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!email) navigate("/auth", { replace: true });
  }, [email, navigate]);

  // Once the real Supabase session is established (user clicked the email link
  // and landed back on the app), forward to the next onboarding step.
  useEffect(() => {
    if (user) {
      navigate("/register-phone", { replace: true });
    }
  }, [user, navigate]);

  // Also poll in case the auth state change fires in another tab.
  useEffect(() => {
    const id = setInterval(async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) navigate("/register-phone", { replace: true });
    }, 4000);
    return () => clearInterval(id);
  }, [navigate]);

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
        options: { emailRedirectTo: `${window.location.origin}/auth` },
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
            alt="MyRaaha Logo"
            className="h-28 w-auto object-contain mb-1"
          />
          <h1 className="text-3xl font-black text-[#5500cb] tracking-tight">MyRaaha</h1>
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
