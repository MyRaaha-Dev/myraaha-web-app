import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, Users, Eye, Lock, Check, ChevronLeft } from "lucide-react";
import OnboardingProgressBar from "@/components/onboarding/OnboardingProgressBar";
import OnboardingRewardBanner from "@/components/onboarding/OnboardingRewardBanner";
import { ONBOARDING_REWARDS } from "@/components/onboarding/OnboardingRewardBanner";
import OnboardingRewardCelebration from "@/components/onboarding/OnboardingRewardCelebration";
import UIDRevealCard from "@/components/onboarding/UIDRevealCard";
import { toast } from "sonner";

const ConsentStep = () => {
  const { user, profile, updateProfile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [consentData, setConsentData] = useState(false);
  const [consentMentor, setConsentMentor] = useState(false);
  const [showUID, setShowUID] = useState(false);
  const [generatedUid, setGeneratedUid] = useState(profile?.public_uid || "");
  const [submitting, setSubmitting] = useState(false);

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
    const key = "consent";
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
              section_id: 3,
              question_number: 5,
            }, { onConflict: "user_id,question_key" });
        }
      } catch (err) {
        console.error("Failed to persist review mark", err);
      }
    }
  };

  const createWelcomeNotifications = async () => {
    if (!user) return;
    const notifications = [
      {
        user_id: user.id,
        title: "Welcome to myRaaha! 🎉",
        message: "Your journey starts now. Begin with the Curiosity Compass to discover your path.",
        notification_type: "welcome",
        action_url: "/dashboard/curiosity-compass",
      },
      {
        user_id: user.id,
        title: "Discover your interests 🧭",
        message: "Use the Curiosity Compass to explore what drives you and find your direction.",
        notification_type: "nudge",
        action_url: "/dashboard/curiosity-compass",
      },
    ];
    await supabase.from("notifications").insert(notifications);
  };

  const handleContinue = async () => {
    if (submitting) return;
    setSubmitting(true);
    localStorage.setItem("myraaha_uid_reveal_pending", "true");

    let uid = profile?.public_uid || "";
    if (user && !uid) {
      const { data, error } = await (supabase as any).rpc("ensure_profile_public_uid");
      if (!error && data) uid = data;
    }
    setGeneratedUid(uid || "MR-XXXXXX");

    await updateProfile({
      onboarding_status: "complete",
      ...({
        consent_data_usage: consentData,
        consent_mentor_sharing: consentMentor,
      } as any),
    });

    if (user) {
      // Route reward claims through a SECURITY DEFINER function so the server
      // validates the reward_key against a fixed allow-list. Clients can no
      // longer write arbitrary reward records into onboarding_rewards.
      for (const r of ONBOARDING_REWARDS) {
        await (supabase as any).rpc("claim_onboarding_reward", { _reward_key: r.rewardKey });
      }
    }


    await createWelcomeNotifications();
    localStorage.removeItem("myraaha_initial_path");
    await refreshProfile();
    setShowUID(true);
    setSubmitting(false);
  };

  const handleEnterApp = () => {
    setShowUID(false);
    localStorage.removeItem("myraaha_uid_reveal_pending");
    // Always show the Curiosity Compass intro pages the first time the user
    // lands on the module straight from onboarding completion.
    localStorage.removeItem("myraaha_compass_intro_seen");
    navigate("/dashboard/curiosity-compass", { replace: true });
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto w-full">
      {showUID && profile && (
        <UIDRevealCard
          fullName={profile.full_name || "Explorer"}
          uid={generatedUid || profile.public_uid || "MR-XXXXXX"}
          rewards={ONBOARDING_REWARDS.map((reward) => reward.title)}
          onContinue={handleEnterApp}
          onBack={() => setShowUID(false)}
        />
      )}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full space-y-4 my-auto"
      >
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={() => navigate("/onboarding/preview")}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors flex items-center justify-center"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              type="button"
              onClick={() => navigate("/onboarding/preview", { state: { from: "/onboarding/consent" } })}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>
          <div className="text-center space-y-2">
            <p className="progress-step-label text-primary uppercase tracking-wider">Almost There!</p>
            <h1 className="onboarding-step-heading text-primary">Your Privacy Matters</h1>
            <p className="onboarding-step-desc text-muted-foreground mt-2">
              Your journey is personal. You control what you share and who sees your progress.
            </p>
          </div>

          <OnboardingRewardBanner currentProgress={90} showCelebration={!showUID} />

          <div className="space-y-4">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="bg-white rounded-xl border border-border p-5">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-primary/10"><Eye size={20} className="text-primary" /></div>
                <div className="flex-1">
                  <h3 className="choice-card-title text-foreground font-semibold">Personalized Experience</h3>
                  <p className="choice-card-desc text-muted-foreground mt-1 text-sm">
                    Allow myRaaha to use your interests, skills, and goals to provide personalized recommendations, AI insights, and tailored content.
                  </p>
                  <button onClick={() => setConsentData(!consentData)}
                    className={`mt-3.5 flex items-center gap-2.5 px-5 py-2.5 rounded-full font-body text-sm font-semibold transition-all border shadow-sm ${
                      consentData 
                        ? "bg-primary border-primary text-white" 
                        : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}>
                    <div className="relative w-4 h-4 flex items-center justify-center">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                        consentData ? "border-white bg-white/20 scale-110" : "border-gray-400 bg-transparent"
                      }`}>
                        {consentData && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 350, damping: 20 }}
                          >
                            <Check className="w-3 h-3 text-white" strokeWidth={3} />
                          </motion.div>
                        )}
                      </div>
                    </div>
                    {consentData ? "Enabled" : "Enable personalization"}
                  </button>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-border p-5">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-primary/10"><Users size={20} className="text-primary" /></div>
                <div className="flex-1">
                  <h3 className="choice-card-title text-foreground font-semibold">Mentor & Community Sharing</h3>
                  <p className="choice-card-desc text-muted-foreground mt-1 text-sm">
                    Allow your profile highlights and progress to be visible to matched mentors and community groups.
                  </p>
                  <button onClick={() => setConsentMentor(!consentMentor)}
                    className={`mt-3.5 flex items-center gap-2.5 px-5 py-2.5 rounded-full font-body text-sm font-semibold transition-all border shadow-sm ${
                      consentMentor 
                        ? "bg-primary border-primary text-white" 
                        : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}>
                    <div className="relative w-4 h-4 flex items-center justify-center">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                        consentMentor ? "border-white bg-white/20 scale-110" : "border-gray-400 bg-transparent"
                      }`}>
                        {consentMentor && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 350, damping: 20 }}
                          >
                            <Check className="w-3 h-3 text-white" strokeWidth={3} />
                          </motion.div>
                        )}
                      </div>
                    </div>
                    {consentMentor ? "Enabled" : "Enable sharing"}
                  </button>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="bg-white rounded-xl border border-border p-5">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-primary/10"><Lock size={20} className="text-primary" /></div>
                <div>
                  <h3 className="choice-card-title text-foreground font-semibold">Your Data, Your Control</h3>
                  <p className="choice-card-desc text-muted-foreground mt-1 text-sm">
                    You can change these preferences anytime in Settings. We never sell your data.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>


          <div className="flex flex-col items-center gap-4 mt-2 w-full">
            <Button
              onClick={handleContinue}
              disabled={submitting}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-4 rounded-2xl font-bold tracking-wider text-base transition-all shadow-lg shadow-purple-600/20 h-[56px] flex items-center justify-center uppercase border-none"
            >
              {submitting ? "Finalizing..." : "Generate My UID"}
            </Button>
            <button
              type="button"
              onClick={handleMarkForReview}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes("consent") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
    </div>
  );
};

export default ConsentStep;
