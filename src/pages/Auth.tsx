import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight } from "lucide-react";
import OnboardingProgressBar from "@/components/onboarding/OnboardingProgressBar";
import OnboardingRewardBanner from "@/components/onboarding/OnboardingRewardBanner";
import { throttleLoginAttempt, recordLoginFailure } from "@/lib/security/authGuard";
import { emailSchema, passwordSchema } from "@/lib/security/schemas";
import { safeRedirect } from "@/lib/security/redirectGuard";

const onboardingRoutes: Record<string, string> = {
  welcome: "/onboarding",
  demographics_intro: "/onboarding/demographics-intro",
  user_type: "/onboarding/user-type",
  journey_discovery: "/onboarding/demographics",
  educational_status: "/onboarding/education",
  consent: "/onboarding/consent",
};

const getOnboardingRoute = (status?: string | null) => {
  const step = status || "welcome";
  if (step === "intent" || step === "guided") return "/onboarding/education";
  return onboardingRoutes[step] || "/onboarding";
};

// Published site URL — used for email confirmation redirects so users land on the
// real published app instead of the preview (which gates with Lovable project access).
const PUBLIC_SITE_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_PUBLIC_SITE_URL ||
  "https://myraaha.lovable.app";

// Classify Supabase auth errors so we can show precise UX.
// Returns { kind, message, retryAfter (seconds) }.
function parseAuthError(error: { message?: string; status?: number } | null | undefined): { kind: 'rate_limited' | 'failed'; message: string; retryAfter: number } {
  const raw = String(error?.message || '').trim();
  const lower = raw.toLowerCase();
  // Supabase rate-limit signatures
  const isRate =
    error?.status === 429 ||
    lower.includes('rate limit') ||
    lower.includes('rate-limit') ||
    lower.includes('too many') ||
    lower.includes('over_email_send_rate_limit') ||
    lower.includes('email rate limit');
  if (isRate) {
    // Try to extract "after N seconds" / "in N minutes" / Retry-After header style
    let secs = 0;
    const sMatch = raw.match(/(\d+)\s*second/i);
    const mMatch = raw.match(/(\d+)\s*minute/i);
    const hMatch = raw.match(/(\d+)\s*hour/i);
    if (sMatch) secs = parseInt(sMatch[1], 10);
    else if (mMatch) secs = parseInt(mMatch[1], 10) * 60;
    else if (hMatch) secs = parseInt(hMatch[1], 10) * 3600;
    else secs = 3600; // built-in SMTP cap is ~3-4/hour; default to 1h
    const mins = Math.ceil(secs / 60);
    return {
      kind: 'rate_limited',
      retryAfter: secs,
      message: `Verification email is rate-limited. Try again in ~${mins} minute${mins === 1 ? '' : 's'}.`,
    };
  }
  return { kind: 'failed', retryAfter: 0, message: raw || 'Could not send verification email. Please try again.' };
}

const Auth = () => {
  // Default to login. Landing-page "Sign Up" links pass ?mode=signup, "Sign In" → ?mode=signin.
  const initialIsLogin = (() => {
    if (typeof window === "undefined") return true;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    if (mode === "signup") return false;
    if (mode === "signin" || mode === "login") return true;
    return true;
  })();
  const [isLogin, setIsLogin] = useState(initialIsLogin);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  // verification UX state: 'idle' | 'sent' | 'rate_limited' | 'failed'
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'sent' | 'rate_limited' | 'failed'>('idle');
  const [verifyMessage, setVerifyMessage] = useState<string>('');
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const [retrySecs, setRetrySecs] = useState<number>(0);
  const [resending, setResending] = useState(false);
  const { signIn, user, profile } = useAuth();
  const navigate = useNavigate();

  // Detect email verification + pre-fill email (from ?email= query, hash, or saved pending email)
  useEffect(() => {
    const hash = window.location.hash;
    const params = new URLSearchParams(window.location.search);
    const verifiedParam = params.get("verified");
    const emailParam = params.get("email");

    if (hash && (hash.includes("type=signup") || hash.includes("type=email"))) {
      setEmailVerified(true);
      setIsLogin(true);
    }
    if (verifiedParam === "1") {
      setEmailVerified(true);
      setIsLogin(true);
    }

    const pending = (() => {
      try { return localStorage.getItem("myraaha_pending_email"); } catch { return null; }
    })();
    const prefill = emailParam || pending;
    if (prefill) setEmail(prefill);

    if (hash || verifiedParam || emailParam) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (user && profile) {
      if (profile.onboarding_status === "complete") {
        let last: string | null = null;
        try { last = localStorage.getItem("myraaha_last_route"); } catch (e) { void e; }
        // SECURITY: safeRedirect blocks open redirects, javascript:/data:/CRLF,
        // and protocol-relative URLs that could land users on a third-party origin.
        const target = safeRedirect(last && last.startsWith("/dashboard") ? last : "/dashboard", "/dashboard");
        try { localStorage.removeItem("myraaha_pending_email"); } catch (e) { void e; }
        navigate(target, { replace: true });
      } else {
        navigate(getOnboardingRoute(profile.onboarding_status), { replace: true });
      }
    }
  }, [user, profile, navigate]);

  // Tick down rate-limit countdown
  useEffect(() => {
    if (!retryAt) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setRetrySecs(left);
      if (left <= 0) {
        setRetryAt(null);
        clearInterval(id);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [retryAt]);


  const formatPhone = (value: string) => {
    // Only allow digits after +91
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 2) return "+91 ";
    const remaining = digits.slice(2, 12);
    if (remaining.length <= 5) return `+91 ${remaining}`;
    return `+91 ${remaining.slice(0, 5)} ${remaining.slice(5)}`;
  };

  const handlePhoneChange = (value: string) => {
    if (!value.startsWith("+91")) {
      setPhone("+91 ");
      return;
    }
    setPhone(formatPhone(value));
  };

  const getCleanPhone = () => {
    return "+" + phone.replace(/\D/g, "");
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSubmitting(true);

    // SECURITY: defensive input validation. Mirrors what the form already
    // accepts, just enforces caps & shapes so injection-shaped strings are
    // rejected before they reach the network.
    const emailCheck = emailSchema.safeParse(email);
    if (!emailCheck.success) {
      toast.error(emailCheck.error.issues[0]?.message || "Invalid email");
      setSubmitting(false);
      return;
    }
    if (!isLogin) {
      const pwCheck = passwordSchema.safeParse(password);
      if (!pwCheck.success) {
        toast.error(pwCheck.error.issues[0]?.message || "Weak password");
        setSubmitting(false);
        return;
      }
    }

    if (isLogin) {
      // SECURITY: progressive backoff against credential stuffing / brute force.
      await throttleLoginAttempt();
      const { error } = await signIn(email, password);
      if (error) {
        recordLoginFailure();
        toast.error(error.message);
      }
    } else {
      if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        setSubmitting(false);
        return;
      }

      // Use Lovable's built-in email verification. Keep emailRedirectTo simple
      // (origin-based, no query params) so it always matches the project's
      // redirect allow-list and the built-in SMTP accepts the send.
      try { localStorage.setItem("myraaha_pending_email", email); } catch (e) { void e; }
      const verifyRedirect = `${window.location.origin}/auth`;
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: verifyRedirect,
          data: { full_name: email.split("@")[0] },
        },
      });
      if (error) {
        const parsed = parseAuthError(error);
        if (parsed.kind === 'rate_limited') {
          setVerifyStatus('rate_limited');
          setVerifyMessage(parsed.message);
          const until = Date.now() + parsed.retryAfter * 1000;
          setRetryAt(until);
          setRetrySecs(parsed.retryAfter);
          toast.error(parsed.message);
        } else {
          setVerifyStatus('failed');
          setVerifyMessage(parsed.message);
          toast.error(parsed.message);
        }
      } else {
        setVerifyStatus('sent');
        setVerifyMessage(`Verification email sent to ${email}. Check your inbox (and spam folder) — the link confirms your account.`);
        toast.success('Verification email sent! Check your inbox and spam folder.');
        setIsLogin(true);
        toast.success('Verification code sent to your email!');
        navigate("/verify-email", { state: { email } });
      }

    }
    setSubmitting(false);
  };



  // Resend verification — re-triggers Lovable's built-in verification email
  const handleResendVerification = async () => {
    const target = (email || '').trim();
    const emailCheck = emailSchema.safeParse(target);
    if (!emailCheck.success) {
      toast.error('Enter your email above first');
      return;
    }
    if (retryAt && Date.now() < retryAt) {
      toast.error(`Please wait ${retrySecs}s before resending`);
      return;
    }
    setResending(true);
    try { localStorage.setItem('myraaha_pending_email', target); } catch (e) { void e; }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: target,
      options: { emailRedirectTo: `${window.location.origin}/auth` },
    });
    if (error) {
      const parsed = parseAuthError(error);
      if (parsed.kind === 'rate_limited') {
        setVerifyStatus('rate_limited');
        setVerifyMessage(parsed.message);
        const until = Date.now() + parsed.retryAfter * 1000;
        setRetryAt(until);
        setRetrySecs(parsed.retryAfter);
        toast.error(parsed.message);
      } else {
        setVerifyStatus('failed');
        setVerifyMessage(parsed.message);
        toast.error(parsed.message);
      }
    } else {
      setVerifyStatus('sent');
      setVerifyMessage(`Verification email re-sent to ${target}. Check your inbox and spam folder.`);
      toast.success('Verification email re-sent!');
    }
    setResending(false);
  };

  const handleGoogleSignIn = async () => {
    const { error } = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (error) toast.error("Google sign-in failed. Please try again.");
  };

  const handleAppleSignIn = async () => {
    const { error } = await lovable.auth.signInWithOAuth("apple", {
      redirect_uri: window.location.origin,
    });
    if (error) toast.error("Apple sign-in failed. Please try again.");
  };

  const handleFacebookUnavailable = () => {
    toast.info("Facebook sign-in isn't supported yet. Please use Google, Apple, or email.");
  };


  if (user) return null;



  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto">
      <div className="w-full max-w-md space-y-4">
        {/* Email verification banner */}
        <AnimatePresence>
          {emailVerified && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 rounded-xl bg-primary/10 border border-primary/20"
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">✅</span>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm font-bold text-primary">Email verified successfully!</p>
                  <p className="font-body text-xs text-primary/70 mt-0.5">
                    Please login with the same email and password you used during sign up.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Verification status banner — sent / rate-limited / failed */}
          <AnimatePresence>
            {verifyStatus !== 'idle' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-4 p-4 rounded-xl border ${
                  verifyStatus === 'sent'
                    ? 'bg-emerald-50 border-emerald-200'
                    : verifyStatus === 'rate_limited'
                    ? 'bg-amber-50 border-amber-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl">
                    {verifyStatus === 'sent' ? '📨' : verifyStatus === 'rate_limited' ? '⏳' : '⚠️'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-display text-sm font-bold ${
                      verifyStatus === 'sent' ? 'text-emerald-800'
                      : verifyStatus === 'rate_limited' ? 'text-amber-800'
                      : 'text-red-800'
                    }`}>
                      {verifyStatus === 'sent' && 'Verification email sent'}
                      {verifyStatus === 'rate_limited' && 'Email rate-limited'}
                      {verifyStatus === 'failed' && 'Could not send verification email'}
                    </p>
                    <p className="font-body text-xs text-foreground/70 mt-0.5 break-words">{verifyMessage}</p>
                    {verifyStatus === 'rate_limited' && retrySecs > 0 && (
                      <p className="font-body text-xs text-amber-900 mt-1 font-semibold">
                        You can resend in {Math.floor(retrySecs / 60)}m {retrySecs % 60}s
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleResendVerification}
                        disabled={resending || (!!retryAt && retrySecs > 0)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary text-white disabled:opacity-50"
                      >
                        {resending ? 'Resending…' : retrySecs > 0 ? `Resend in ${retrySecs}s` : 'Resend verification email'}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setVerifyStatus('idle'); setVerifyMessage(''); }}
                        className="text-xs px-3 py-1.5 rounded-full bg-muted text-foreground/70"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          
          <div className="relative mb-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? "login" : "signup"}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="relative"
              >
                <div className="flex items-center">
                  <h1 className="onboarding-welcome-headline text-primary flex-1 z-10 !text-left">
                    {isLogin ? (
                      <>Hey, Login Now</>
                    ) : (
                      <>Begin your journey!</>
                    )}
                  </h1>
                  <div className="w-[28%] sm:w-[25%] ml-2">
                    <img
                      src={isLogin ? loginIllustration : signupIllustration}
                      alt=""
                      className="w-full h-auto object-contain"
                      width={768}
                      height={896}
                    />
                <button onClick={() => setEmailVerified(false)} className="text-primary/70 ml-auto shrink-0">✕</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Verification status banner — sent / rate-limited / failed */}
        <AnimatePresence>
          {verifyStatus !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-4 rounded-xl border ${
                verifyStatus === 'sent'
                  ? 'bg-emerald-50 border-emerald-200'
                  : verifyStatus === 'rate_limited'
                  ? 'bg-amber-50 border-amber-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">
                  {verifyStatus === 'sent' ? '📨' : verifyStatus === 'rate_limited' ? '⏳' : '⚠️'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className={`font-display text-sm font-bold ${
                    verifyStatus === 'sent' ? 'text-emerald-800'
                    : verifyStatus === 'rate_limited' ? 'text-amber-800'
                    : 'text-red-800'
                  }`}>
                    {verifyStatus === 'sent' && 'Verification email sent'}
                    {verifyStatus === 'rate_limited' && 'Email rate-limited'}
                    {verifyStatus === 'failed' && 'Could not send verification email'}
                  </p>
                  <p className="font-body text-xs text-foreground/70 mt-0.5 break-words">{verifyMessage}</p>
                  {verifyStatus === 'rate_limited' && retrySecs > 0 && (
                    <p className="font-body text-xs text-amber-900 mt-1 font-semibold">
                      You can resend in {Math.floor(retrySecs / 60)}m {retrySecs % 60}s
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      disabled={resending || (!!retryAt && retrySecs > 0)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#5500cb] text-white disabled:opacity-50"
                    >
                      {resending ? 'Resending…' : retrySecs > 0 ? `Resend in ${retrySecs}s` : 'Resend verification email'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setVerifyStatus('idle'); setVerifyMessage(''); }}
                      className="text-xs px-3 py-1.5 rounded-full bg-muted text-foreground/70"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col gap-6 my-auto relative"
        >
          {/* Back arrow to landing */}
          <button
            onClick={() => navigate("/")}
            className="absolute left-2 top-2 sm:left-6 sm:top-6 w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors text-gray-600"
            aria-label="Back to home"
          >
            <ArrowLeft size={20} />
          </button>

          {/* Logo illustration */}
          <div className="flex flex-col items-center text-center mt-10 sm:mt-2">
            <img
              src="/myraaha-logo.png"
              alt="MyRaaha Logo"
              className="h-28 w-auto object-contain mb-1"
            />
            <h1 className="text-3xl font-black text-[#5500cb] tracking-tight">
              MyRaaha
            </h1>
            <p className="text-[13px] font-bold text-gray-800 tracking-wide mt-1">
              Your Dream, <span className="italic">Reimagined</span>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="w-full px-4 py-4 rounded-xl border border-gray-200 bg-gray-50/50 focus-visible:ring-2 focus-visible:ring-[#5500cb] font-body text-base placeholder:text-gray-400 outline-none transition-all"
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              minLength={6}
              className="w-full px-4 py-4 rounded-xl border border-gray-200 bg-gray-50/50 focus-visible:ring-2 focus-visible:ring-[#5500cb] font-body text-base placeholder:text-gray-400 outline-none transition-all"
            />

            {!isLogin && (
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                required
                minLength={6}
                className="w-full px-4 py-4 rounded-xl border border-gray-200 bg-gray-50/50 focus-visible:ring-2 focus-visible:ring-[#5500cb] font-body text-base placeholder:text-gray-400 outline-none transition-all"
              />
            )}

            {isLogin ? (
              <div className="flex items-center justify-between px-1 mt-1">
                {/* Remember me check */}
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4.5 h-4.5 rounded border-gray-300 text-[#5500cb] focus:ring-[#5500cb]"
                  />
                  <label htmlFor="rememberMe" className="text-[13px] font-semibold text-gray-700 select-none">
                    Remember me
                  </label>
                </div>

                {/* Forgot password */}
                <button
                  type="button"
                  onClick={async () => {
                    const target = email.trim();
                    if (!target) { toast.error("Enter your registered email above first"); return; }
                    const { error } = await supabase.auth.resetPasswordForEmail(target, {
                      redirectTo: `${window.location.origin}/reset-password`,
                    });
                    if (error) toast.error(error.message);
                    else toast.success(`Reset link sent to ${target}. Check your inbox.`);
                  }}
                  className="text-[13px] font-semibold text-[#5500cb] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 px-1 mt-1">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4.5 h-4.5 rounded border-gray-300 text-[#5500cb] focus:ring-[#5500cb]"
                />
                <label htmlFor="rememberMe" className="text-[13px] font-semibold text-gray-700 select-none">
                  Remember me
                </label>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] text-white py-4 rounded-2xl font-bold tracking-wider text-xs sm:text-sm transition-all shadow-lg shadow-purple-600/20 disabled:opacity-50 mt-4 h-12 flex items-center justify-center"
            >
              {submitting ? (isLogin ? "LOGGING IN..." : "VERIFYING...") : (isLogin ? "LOGIN" : "VERIFY MY EMAIL")}
            </button>
          </form>

          {/* Social login divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="flex-shrink mx-4 text-xs font-semibold text-gray-500">
              Or Login with
            </span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          {/* Social buttons */}
          <div className="grid grid-cols-3 gap-4">
            {/* Facebook */}
            <button
              onClick={handleFacebookUnavailable}
              className="flex items-center justify-center py-3.5 border border-gray-200 bg-white hover:bg-gray-50 rounded-2xl transition-colors shadow-sm"
              aria-label="Facebook"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="#1877F2">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </button>

            {/* Google */}
            <button
              onClick={handleGoogleSignIn}
              className="flex items-center justify-center py-3.5 border border-gray-200 bg-white hover:bg-gray-50 rounded-2xl transition-colors shadow-sm"
              aria-label="Google"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            </button>

            {/* Apple */}
            <button
              onClick={handleAppleSignIn}
              className="flex items-center justify-center py-3.5 border border-gray-200 bg-white hover:bg-gray-50 rounded-2xl transition-colors shadow-sm"
              aria-label="Apple"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
                <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
              </svg>
            </button>
          </div>

          {/* Toggle to Signup/Login */}
          <div className="flex items-center justify-center mt-2 font-body text-sm text-gray-500">
            {isLogin ? (
              <>
                New here?&nbsp;
                <button
                  type="button"
                  onClick={() => setIsLogin(false)}
                  className="text-[#5500cb] font-bold hover:underline"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?&nbsp;
                <button
                  type="button"
                  onClick={() => setIsLogin(true)}
                  className="text-[#5500cb] font-bold hover:underline"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
