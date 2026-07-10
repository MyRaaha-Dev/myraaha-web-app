import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { ChevronLeft, Timer, Trophy } from "lucide-react";

const DemographicsIntro = () => {
  const navigate = useNavigate();
  const { updateProfile } = useAuth();

  const handleContinue = async () => {
    const savedPath = localStorage.getItem("myraaha_initial_path");
    if (savedPath && (savedPath === "career" || savedPath === "entrepreneurship" || savedPath === "both")) {
      await updateProfile({ active_intent: savedPath as any, onboarding_status: "user_type" as any });
    } else {
      await updateProfile({ onboarding_status: "user_type" as any });
    }
    navigate("/onboarding/user-type");
  };

  const handleBack = async () => {
    await updateProfile({ onboarding_status: "welcome" as any });
    navigate("/onboarding");
  };

  return (
    <div className="min-h-screen w-full bg-white text-gray-900 flex flex-col justify-between overflow-x-hidden font-poppins">
      {/* Top Header / Back Navigation */}
      <header className="p-5 md:p-8 flex items-center justify-between z-10 w-full shrink-0">
        <button
          onClick={handleBack}
          className="text-gray-800 hover:text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-all duration-200 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-gray-200"
          aria-label="Back"
        >
          <ChevronLeft size={24} className="stroke-[2.5]" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col justify-center px-6 py-2 md:py-6 z-10 max-w-6xl w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center w-full">
          
          {/* Illustration Section (Top on Mobile, Left on Desktop) */}
          <div className="lg:col-span-6 flex justify-center items-center w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="w-full max-w-sm sm:max-w-md lg:max-w-full"
            >
              <img
                src="/images/rebrand/demographics_intro_illustration.png"
                alt="Creative Collaboration Illustration"
                className="w-full h-auto object-contain mx-auto max-h-[300px] sm:max-h-[380px] lg:max-h-[500px] !rounded-none"
              />
            </motion.div>
          </div>

          {/* Copy and Cards Section (Bottom on Mobile, Right on Desktop) */}
          <div className="lg:col-span-6 space-y-6 md:space-y-8 flex flex-col justify-center text-left">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-3"
            >
              <p className="text-xs font-semibold tracking-wider text-gray-500 uppercase flex items-center gap-1.5">
                SECTION 1 <span className="font-normal text-gray-400">OF</span> 3 
                <span className="text-gray-300">|</span> 
                <span className="text-gray-500 tracking-widest">DEMOGRAPHICS</span>
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-gray-900 leading-tight">
                Let's start with where you're standing
              </h1>
              <p className="text-gray-600 text-sm sm:text-base md:text-lg leading-relaxed font-normal">
                So nothing we show you ever feels generic or copy-pasted.
              </p>
            </motion.div>

            {/* Information Cards Stack */}
            <div className="space-y-4 w-full">
              {/* Card 1: What will you do? */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="w-full bg-[#f1f1f1]/70 border border-[#e5e5e5] rounded-3xl p-5 flex items-start gap-4"
              >
                <div className="p-1 text-gray-800 shrink-0">
                  <Timer size={24} className="stroke-[1.75]" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-gray-600 font-medium text-xs uppercase tracking-wider">
                    What will you do?
                  </h3>
                  <p className="text-gray-800 font-semibold italic text-sm leading-relaxed">
                    10 quick questions about your subjects, your setup, who you turn to. Mostly taps. About 2 minutes.
                  </p>
                </div>
              </motion.div>

              {/* Card 2: What will you unlock? */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="w-full bg-gradient-to-r from-[#7c3aed] to-[#5500cb] text-white rounded-3xl p-5 flex items-start gap-4 shadow-md shadow-purple-900/10"
              >
                <div className="p-1 text-white shrink-0">
                  <Trophy size={24} className="stroke-[1.75]" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-white/80 font-medium text-xs uppercase tracking-wider">
                    What will you unlock?
                  </h3>
                  <p className="text-white font-semibold italic text-sm leading-relaxed">
                    You essentially drop your first pin and begin drawing your own career map!
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Desktop Continue Button */}
            <div className="hidden lg:block pt-2">
              <motion.button
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                onClick={handleContinue}
                className="w-full bg-[#5500cb] hover:bg-[#4400a3] text-white font-semibold text-sm tracking-wider uppercase py-4 rounded-full shadow-lg shadow-purple-950/20 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2"
              >
                Continue
              </motion.button>
            </div>
          </div>

        </div>
      </main>

      {/* Mobile Continue Button (Sticky at Bottom) */}
      <footer className="p-6 md:p-8 z-10 w-full flex justify-center lg:hidden">
        <motion.button
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          onClick={handleContinue}
          className="w-full bg-[#5500cb] hover:bg-[#4400a3] text-white font-semibold text-sm tracking-wider uppercase py-4 rounded-full shadow-lg shadow-purple-950/20 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2"
        >
          Continue
        </motion.button>
      </footer>
    </div>
  );
};

export default DemographicsIntro;
