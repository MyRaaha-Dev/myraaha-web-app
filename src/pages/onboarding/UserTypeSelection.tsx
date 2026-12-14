import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { GraduationCap, School, Briefcase, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import OnboardingProgressBar from "@/components/onboarding/OnboardingProgressBar";
import OnboardingRewardBanner from "@/components/onboarding/OnboardingRewardBanner";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const userTypes = [
  { value: "school", icon: School, title: "Student (School)", description: "Exploring interests, building early skills, and finding your spark." },
  { value: "college", icon: GraduationCap, title: "Student (College / Postgrad)", description: "Building expertise, creating projects, and preparing for your career or venture." },
  { value: "working_professional", icon: Briefcase, title: "Working Professional", description: "Upskilling, exploring lateral moves, or planning your next big career step." },
];

const UserTypeSelection = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const { updateProfile, user } = useAuth();
  const navigate = useNavigate();

  const [markedKeys, setMarkedKeys] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("myraaha_onboarding_marked") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!user || user.id === "00000000-0000-0000-0000-000000000000") return;
    (async () => {
      try {
        const { data } = await (supabase as any)
          .from("user_onboarding_review_marks")
          .select("question_key")
          .eq("user_id", user.id);
        if (data?.length) {
          const dbKeys = data.map((r: any) => r.question_key);
          const localKeys = JSON.parse(localStorage.getItem("myraaha_onboarding_marked") || "[]");
          const merged = Array.from(new Set([...localKeys, ...dbKeys]));
          setMarkedKeys(merged);
          localStorage.setItem("myraaha_onboarding_marked", JSON.stringify(merged));
        }
      } catch (e) {
        console.error("Failed to sync review marks from DB", e);
      }
    })();
  }, [user?.id]);

  const handleMarkForReview = async () => {
    const key = "user-type";
    const marked = JSON.parse(localStorage.getItem("myraaha_onboarding_marked") || "[]");
    let nextMarked;
    const isAlreadyMarked = marked.includes(key);
    if (isAlreadyMarked) {
      nextMarked = marked.filter((k: string) => k !== key);
      toast.success("Unmarked from review");
    } else {
      nextMarked = [...marked, key];
      toast.success("Marked for review");
    }
    localStorage.setItem("myraaha_onboarding_marked", JSON.stringify(nextMarked));
    setMarkedKeys(nextMarked);

    if (user && user.id !== "00000000-0000-0000-0000-000000000000") {
      try {
        if (isAlreadyMarked) {
          await (supabase as any)
            .from("user_onboarding_review_marks")
            .delete()
            .eq("user_id", user.id)
            .eq("question_key", key);
        } else {
          await (supabase as any)
            .from("user_onboarding_review_marks")
            .upsert({
              user_id: user.id,
              question_key: key,
              section_id: 1,
              question_number: 0,
            }, { onConflict: "user_id,question_key" });
        }
      } catch (err) {
        console.error("Failed to persist review mark", err);
      }
    }
  };

  const handleContinue = async () => {
    if (!selected) return;
    await updateProfile({ user_type: selected as any, onboarding_status: "journey_discovery" as any });
    navigate("/onboarding/demographics");
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto w-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-4 sm:p-8 flex flex-col gap-6 my-auto"
      >
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full">
            <button
              onClick={() => navigate("/onboarding/demographics-intro")}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              onClick={async () => {
                navigate("/onboarding/preview", { state: { from: "/onboarding/user-type" } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          {/* Heading */}
          <div className="text-left space-y-2">
            <p className="text-[11px] sm:text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
              STEP 1 OF 4 <span className="mx-1 text-muted-foreground/30">|</span> USER TYPE
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight leading-tight">
              Where are you in your journey?
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground font-medium font-body leading-relaxed mt-1">
              This helps us calibrate your experience.
            </p>
          </div>

          <OnboardingRewardBanner currentProgress={20} />

          {/* User Types Grid/List */}
          <div className="flex flex-col gap-3">
            {userTypes.map((type, i) => {
              const isSelected = selected === type.value;
              return (
                <motion.button
                  key={type.value}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => setSelected(type.value)}
                  className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-start gap-4 ${
                    isSelected 
                      ? "border-[#5500cb] bg-[#5500cb]/5 shadow-sm text-[#5500cb]" 
                      : "border-gray-200 bg-white text-gray-500 hover:border-[#5500cb]/30 hover:bg-gray-50"
                  }`}
                >
                  <div className={`p-2.5 rounded-xl transition-colors shrink-0 ${
                    isSelected ? "bg-[#5500cb] text-white" : "bg-gray-100 text-gray-600"
                  }`}>
                    <type.icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`choice-card-title font-bold text-base ${isSelected ? "text-[#5500cb]" : "text-gray-900"}`}>{type.title}</h3>
                    <p className={`choice-card-desc mt-1 text-sm leading-relaxed ${isSelected ? "text-[#5500cb]/80" : "text-gray-500"}`}>{type.description}</p>
                  </div>
                  {/* Radio indicator */}
                  <div className="relative flex items-center justify-center shrink-0 mt-1">
                    {isSelected ? (
                      <div className="w-5 h-5 rounded-full border-2 border-[#5500cb] flex items-center justify-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#5500cb]" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>


          {/* Action Button */}
          <div className="flex flex-col items-center gap-4 w-full mt-6">
            <Button
              onClick={handleContinue}
              disabled={!selected}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-4 rounded-2xl font-bold tracking-wider text-base transition-all shadow-lg shadow-purple-600/20 h-[56px] flex items-center justify-center uppercase border-none"
            >
              CONTINUE
            </Button>
            <button
              type="button"
              onClick={handleMarkForReview}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes("user-type") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
    </div>
  );
};

export default UserTypeSelection;
