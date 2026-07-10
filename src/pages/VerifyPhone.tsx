import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const CODE_LEN = 4;

const VerifyPhone = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { phone } = (location.state as { phone?: string }) || {};

  const [code, setCode] = useState<string[]>(Array(CODE_LEN).fill(""));
  const [resendTimer, setResendTimer] = useState(30);
  const [resending, setResending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  const handleChange = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[idx] = digit;
    setCode(next);
    if (digit && idx < CODE_LEN - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[idx] && idx > 0) {
      const next = [...code];
      next[idx - 1] = "";
      setCode(next);
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LEN);
    if (!pasted) return;
    e.preventDefault();
    const next = pasted.split("").concat(Array(CODE_LEN).fill("")).slice(0, CODE_LEN);
    setCode(next);
    inputsRef.current[Math.min(pasted.length, CODE_LEN - 1)]?.focus();
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullCode = code.join("");
    if (fullCode.length !== CODE_LEN) {
      toast.error("Please enter the complete 4-digit verification code");
      return;
    }

    setVerifying(true);
    // Simulate verification delay
    setTimeout(() => {
      toast.success("Phone number verified successfully! 🎉");
      navigate("/onboarding", { replace: true });
      setVerifying(false);
    }, 1000);
  };

  const handleResend = () => {
    if (resendTimer > 0) return;
    setResending(true);
    setTimeout(() => {
      setResending(false);
      setResendTimer(30);
      toast.success("A new verification code has been sent to your phone number!");
      setCode(Array(CODE_LEN).fill(""));
      inputsRef.current[0]?.focus();
    }, 800);
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col gap-8 my-auto relative"
      >
        {/* Back arrow */}
        <button
          onClick={() => navigate("/register-phone")}
          className="absolute left-2 top-2 sm:left-6 sm:top-6 w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors text-gray-600"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>

        {/* Content */}
        <div className="flex flex-col gap-6 mt-10 sm:mt-6">
          <div className="space-y-3">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight">
              OTP Verification
            </h1>
            <p className="text-[15px] text-gray-500 font-body leading-relaxed">
              Enter the verification code we just sent on your entered phone number{phone ? <span className="font-semibold text-gray-800 break-all"> ({phone})</span> : ""}.
            </p>
          </div>

          <form onSubmit={handleVerify} className="flex flex-col gap-8">
            {/* OTP Input slots */}
            <div className="flex items-center justify-start gap-4" onPaste={handlePaste}>
              {code.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => (inputsRef.current[i] = el)}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={d}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  disabled={verifying}
                  className={`w-14 h-16 sm:w-16 sm:h-20 text-center font-display text-3xl font-bold rounded-2xl border outline-none transition-all disabled:opacity-50 ${
                    d
                      ? "border-[#5500cb] ring-1 ring-[#5500cb] bg-white"
                      : "border-gray-200 bg-gray-50/50 focus-visible:ring-2 focus-visible:ring-[#5500cb] focus-visible:border-transparent"
                  }`}
                />
              ))}
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={verifying || code.some((d) => !d)}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] text-white py-4 rounded-2xl font-bold tracking-wider text-xs sm:text-sm transition-all shadow-lg shadow-purple-600/20 disabled:opacity-50 h-12 flex items-center justify-center"
            >
              {verifying ? "VERIFYING..." : "VERIFY PHONE NO."}
            </button>
          </form>

          {/* Resend link */}
          <div className="flex items-center justify-center gap-1.5 font-body text-sm text-gray-500 mt-2">
            <span>Didn't receive a code?</span>
            <button
              onClick={handleResend}
              disabled={resendTimer > 0 || resending}
              className={`font-bold flex items-center gap-1.5 ${
                resendTimer > 0 || resending
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-[#5500cb] hover:underline"
              }`}
            >
              {resending && <RefreshCw size={14} className="animate-spin" />}
              {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default VerifyPhone;
