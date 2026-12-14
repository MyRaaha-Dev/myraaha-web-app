import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Copy, Eye, Check } from "lucide-react";
import { toast } from "sonner";

interface UIDRevealCardProps {
  fullName: string;
  uid: string;
  rewards?: string[];
  onContinue: () => void;
  onBack?: () => void;
}

const UIDRevealCard = ({ fullName, uid, rewards = [], onContinue, onBack }: UIDRevealCardProps) => {
  const [copied, setCopied] = useState(false);
  const [confetti, setConfetti] = useState<{ id: number; x: number; delay: number; color: string }[]>([]);

  useEffect(() => {
    const items = Array.from({ length: 32 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.5,
      color: ["#FCD34D", "#5500cb", "#7c3aed", "#FFDE4D"][Math.floor(Math.random() * 4)],
    }));
    setConfetti(items);
  }, []);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(uid);
    setCopied(true);
    toast.success("UID copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const firstName = fullName ? fullName.split(" ")[0] : "Explorer";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 min-h-screen w-full bg-white text-gray-900 flex flex-col font-poppins justify-between p-6 md:p-12 overflow-y-auto">
        
        {/* Confetti celebration */}
        {confetti.map((c) => (
          <motion.div
            key={c.id}
            initial={{ y: -20, x: `${c.x}vw`, opacity: 1 }}
            animate={{ y: "110vh", opacity: 0, rotate: 360 }}
            transition={{ duration: 2.5 + Math.random() * 1.5, delay: c.delay, ease: "easeIn" }}
            className="fixed top-0 w-2.5 h-2.5 rounded-sm pointer-events-none z-55"
            style={{ backgroundColor: c.color, left: `${c.x}%` }}
          />
        ))}

        {/* Centered vertical container */}
        <div className="max-w-xl w-full mx-auto flex-grow flex flex-col justify-between gap-8 my-auto">
          
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full pb-2 shrink-0">
            <button
              type="button"
              onClick={onBack || onContinue}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors flex items-center justify-center"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
          </div>

          {/* Heading */}
          <div className="text-left space-y-2 shrink-0">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight">
              You’re all set, {firstName}!
            </h1>
            <p className="text-gray-600 text-sm font-medium leading-relaxed">
              Your myRaaha identity is ready.
            </p>
          </div>

          {/* Purple UID Card */}
          <div className="w-full bg-gradient-to-br from-[#7c3aed] to-[#5500cb] text-white p-6 rounded-[28px] shadow-lg flex flex-col gap-5 text-left shrink-0">
            <div>
              <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest">
                YOUR MYRAAHA UID
              </p>
              <div className="flex items-center justify-between mt-2.5">
                <code className="text-2xl sm:text-3.5xl font-extrabold tracking-tight">
                  {uid}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="bg-white hover:bg-zinc-100 text-[#5500cb] px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                >
                  {copied ? (
                    <>
                      <Check size={14} /> COPIED
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> COPY
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Privacy note */}
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-black/10 text-white/90">
              <Eye size={18} className="shrink-0 mt-0.5" />
              <p className="text-xs font-medium leading-relaxed">
                This is all anyone in myRaaha sees. Your email, phone, date of birth and location stay private, encrypted in the background.
              </p>
            </div>

            {/* Divider line */}
            <div className="border-t border-white/20 w-full" />

            {/* Display Name */}
            <div>
              <p className="text-sm font-bold italic text-white leading-relaxed">
                Display Name: {fullName}
              </p>
            </div>
          </div>

          {/* Rewards Section */}
          <div className="w-full text-left space-y-3.5 flex-grow flex flex-col justify-start">
            <h3 className="text-[11px] font-extrabold text-gray-500 tracking-wider uppercase">
              REWARDS UNLOCKED
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {rewards.map((reward) => (
                <span
                  key={reward}
                  className="px-5 py-3 rounded-full text-sm font-semibold bg-[#FCD34D] text-[#5500cb] shadow-sm select-none"
                >
                  {reward}
                </span>
              ))}
            </div>
          </div>

          {/* Action button */}
          <div className="w-full shrink-0 pt-4">
            <button
              type="button"
              onClick={onContinue}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-sm sm:text-base transition-all shadow-md h-auto uppercase"
            >
              GO TO HOME PAGE
            </button>
          </div>

        </div>
      </div>
    </AnimatePresence>
  );
};

export default UIDRevealCard;
