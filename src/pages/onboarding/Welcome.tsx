import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { ChevronLeft, Compass, Rocket, Sparkles } from "lucide-react";

const Welcome = () => {
  const navigate = useNavigate();
  const { profile, updateProfile, signOut } = useAuth();

  const handleContinue = async () => {
    await updateProfile({ onboarding_status: "demographics_intro" as any });
    navigate("/onboarding/demographics-intro");
  };

  const handleBack = async () => {
    await signOut();
  };

  const cardItems = [
    {
      icon: Compass,
      title: "Clarity",
      desc: "Understanding your strengths and giving you direction",
    },
    {
      icon: Rocket,
      title: "Action",
      desc: "Building your skills & validating paths for you.",
    },
    {
      icon: Sparkles,
      title: "Outcome",
      desc: "Presenting real results through AI guidance",
    },
  ];

  return (
    <div 
      className="min-h-screen w-full relative flex flex-col justify-between text-white bg-cover bg-center bg-no-repeat overflow-x-hidden"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.65) 100%), url('/images/rebrand/onboarding_welcome_bg.png')`
      }}
    >
      {/* Top Header / Back Navigation */}
      <header className="p-6 md:p-8 flex items-center justify-between z-10 w-full">
        <button
          onClick={handleBack}
          className="text-white hover:text-white/80 p-2.5 rounded-full hover:bg-white/10 transition-all duration-200 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-white/20"
          aria-label="Back"
        >
          <ChevronLeft size={24} className="stroke-[2.5]" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col justify-center px-6 py-4 md:py-8 z-10 max-w-6xl w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
          
          {/* Welcome Text Section (Left on Desktop, Top on Mobile) */}
          <div className="lg:col-span-5 space-y-4 md:space-y-6 text-left flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-3 md:space-y-4"
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-poppins font-bold tracking-tight text-white leading-tight">
                Welcome to myRaaha!
              </h1>
              <p className="text-white/80 text-sm sm:text-base md:text-lg leading-relaxed font-poppins max-w-xl">
                Congratulations{profile?.full_name ? ` ${profile.full_name}` : ""} on completing your registration! Continue your journey and help us understand you. Here’s what we have to offer:
              </p>
            </motion.div>
            
            {/* Desktop-only action button to keep split view balanced */}
            <div className="hidden lg:block pt-4">
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                onClick={handleContinue}
                className="w-full max-w-xs bg-[#5500cb] hover:bg-[#4400a3] text-white font-poppins font-semibold text-sm tracking-wider uppercase py-4 rounded-full shadow-lg shadow-purple-900/40 hover:shadow-purple-900/60 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-black"
              >
                LET US KNOW YOU BETTER
              </motion.button>
            </div>
          </div>

          {/* Cards Section (Right on Desktop, Bottom on Mobile) */}
          <div className="lg:col-span-7 flex flex-col gap-4 w-full">
            {cardItems.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 * i }}
                className="w-full bg-white/[0.08] backdrop-blur-md border border-white/[0.12] rounded-3xl p-5 md:p-6 flex items-start gap-4 transition-all duration-300 hover:bg-white/[0.12] hover:border-white/[0.2] hover:translate-y-[-2px] group"
              >
                <div className="p-3 rounded-2xl bg-white/[0.08] group-hover:bg-[#5500cb]/25 transition-colors duration-300 flex items-center justify-center text-white">
                  <item.icon size={24} className="stroke-[2]" />
                </div>
                <div className="space-y-1 text-left flex-1">
                  <h3 className="text-white font-poppins font-semibold text-lg">
                    {item.title}
                  </h3>
                  <p className="text-white/70 font-poppins text-sm leading-relaxed font-light">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </main>

      {/* Mobile-only Action Button (Fixed at Bottom / padding-safe on Mobile) */}
      <footer className="p-6 md:p-8 z-10 w-full flex justify-center lg:hidden">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          onClick={handleContinue}
          className="w-full bg-[#5500cb] hover:bg-[#4400a3] text-white font-poppins font-semibold text-sm tracking-wider uppercase py-4 rounded-full shadow-lg shadow-purple-900/40 hover:shadow-purple-900/60 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-black"
        >
          LET US KNOW YOU BETTER
        </motion.button>
      </footer>
    </div>
  );
};

export default Welcome;
