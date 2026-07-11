import { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowRight, ArrowLeft, User, Users,
  Calendar, GraduationCap, BookOpen, Monitor, Zap,
  Bot, Clock, Timer, MapPin, Languages, CheckCircle2,
  Trophy, ChevronLeft, Contact, Heart, Target, Brain, Compass, PencilRuler, Gift
} from "lucide-react";
import OnboardingProgressBar from "@/components/onboarding/OnboardingProgressBar";
import OnboardingRewardBanner from "@/components/onboarding/OnboardingRewardBanner";
import discoveryIntroImg from "@/assets/discovery-intro.png";
import { toast } from "@/hooks/use-toast";

interface DemographicQuestion {
  id: string;
  section: string;
  question: string;
  icon: any;
  iconColor: string;
  type: "text" | "single" | "multi";
  placeholder?: string;
  options?: { label: string; value: string }[];
  maxSelect?: number;
  required: boolean;
  inputType?: string;
}

const demographicQuestions: DemographicQuestion[] = [
  {
    id: "full_name",
    section: "Basic Identification",
    question: "What should we call you? 👋",
    icon: User,
    iconColor: "text-blue",
    type: "text",
    placeholder: "Your full name",
    required: true,
  },
  {
    id: "gender_identity",
    section: "Basic Identification",
    question: "How do you identify? 🌈",
    icon: Users,
    iconColor: "text-accent-foreground",
    type: "single",
    options: [
      { label: "Female", value: "female" },
      { label: "Male", value: "male" },
      { label: "Non-binary", value: "non_binary" },
      { label: "Prefer not to say", value: "prefer_not_to_say" },
    ],
    required: true,
  },
  {
    id: "age_group",
    section: "Age & Life Stage",
    question: "Which age group do you fall into? 🎂",
    icon: Calendar,
    iconColor: "text-blue",
    type: "single",
    options: [
      { label: "15–16", value: "15-16" },
      { label: "17–18", value: "17-18" },
      { label: "19–23", value: "19-23" },
    ],
    required: true,
  },
  {
    id: "date_of_birth",
    section: "Geography & Language",
    question: "When were you born? 🎂",
    icon: Calendar,
    iconColor: "text-blue",
    type: "text",
    placeholder: "YYYY-MM-DD",
    inputType: "date",
    required: true,
  },
  {
    id: "location_type",
    section: "Geography & Language",
    question: "What type of area do you currently live in? 📍",
    icon: MapPin,
    iconColor: "text-primary",
    type: "single",
    options: [
      { label: "Metro city", value: "metro" },
      { label: "Tier 1 city", value: "tier_1" },
      { label: "Tier 2 city", value: "tier_2" },
      { label: "Tier 3 city", value: "tier_3" },
      { label: "Rural area", value: "rural" },
    ],
    required: true,
  },

  {
    id: "digital_comfort",
    section: "Access & Digital Comfort",
    question: "How comfortable are you using digital tools for learning? 🖥️",
    icon: Zap,
    iconColor: "text-primary",
    type: "single",
    options: [
      { label: "Very comfortable", value: "very_comfortable" },
      { label: "Comfortable", value: "comfortable" },
      { label: "Somewhat unsure", value: "somewhat_unsure" },
      { label: "Not very comfortable", value: "not_comfortable" },
    ],
    required: true,
  },
  {
    id: "ai_comfort",
    section: "Access & Digital Comfort",
    question: "How comfortable are you using AI-based tools for learning or guidance? 🤖",
    icon: Bot,
    iconColor: "text-accent-foreground",
    type: "single",
    options: [
      { label: "Very comfortable", value: "very_comfortable" },
      { label: "Somewhat comfortable", value: "somewhat_comfortable" },
      { label: "Curious but unsure", value: "curious_unsure" },
      { label: "Uncomfortable", value: "uncomfortable" },
    ],
    required: true,
  },
  {
    id: "time_commitment",
    section: "Time & Responsibility",
    question: "Which best describes your current weekly schedule? ⏰",
    icon: Clock,
    iconColor: "text-blue",
    type: "single",
    options: [
      { label: "Mostly free / flexible", value: "flexible" },
      { label: "Regular classes", value: "regular_classes" },
      { label: "Classes + part-time work", value: "classes_parttime" },
      { label: "Full-time work", value: "fulltime_work" },
      { label: "Irregular / unpredictable", value: "irregular" },
    ],
    required: true,
  },
  {
    id: "weekly_hours",
    section: "Time & Responsibility",
    question: "How much time can you realistically dedicate per week right now? ⏱️",
    icon: Timer,
    iconColor: "text-indigo",
    type: "single",
    options: [
      { label: "Less than 3 hrs", value: "less_3" },
      { label: "3–6 hrs", value: "3_6" },
      { label: "6–10 hrs", value: "6_10" },
      { label: "10+ hrs", value: "10_plus" },
    ],
    required: true,
  },
];

const DEMOGRAPHICS_STEPS = [
  "intro",
  "name",
  "gender",
  "age",
  "birth-date",
  "area-type",
  "digital-comfort",
  "ai-comfort",
  "weekly-schedule",
  "weekly-hours",
  "congrats"
];

const convertDMYtoYMD = (val: string) => {
  if (!val) return "";
  const parts = val.split("/");
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    const year = parts[2];
    if (day && month && year && year.length === 4) {
      return `${year}-${month}-${day}`;
    }
  }
  return val;
};

const convertYMDtoDMY = (val: string) => {
  if (!val) return "";
  const parts = val.split("-");
  if (parts.length === 3) {
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    if (day && month && year) {
      return `${day}/${month}/${year}`;
    }
  }
  return val;
};

const JourneyDiscovery = () => {
  const { profile, updateProfile, user } = useAuth();
  const navigate = useNavigate();
  const { stepName } = useParams<{ stepName?: string }>();
  const activeStepName = stepName || "intro";
  const stepIndex = DEMOGRAPHICS_STEPS.indexOf(activeStepName);
  const showIntro = stepIndex <= 0;
  const step = stepIndex > 0 ? stepIndex - 1 : 0;

  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (profile?.full_name) initial.full_name = profile.full_name;
    if (profile?.gender_identity) initial.gender_identity = profile.gender_identity;
    if (profile?.age_group) initial.age_group = profile.age_group;
    if (profile?.date_of_birth) initial.date_of_birth = profile.date_of_birth;
    if (profile?.location) initial.location = profile.location;
    if (profile?.location_type) initial.location_type = profile.location_type;
    if (profile?.primary_device) initial.primary_device = profile.primary_device;
    if (profile?.digital_comfort) initial.digital_comfort = profile.digital_comfort;
    if (profile?.ai_comfort) initial.ai_comfort = profile.ai_comfort;
    if (profile?.time_commitment) initial.time_commitment = profile.time_commitment;
    if (profile?.weekly_hours) initial.weekly_hours = profile.weekly_hours;

    const existingAnswers = (profile?.journey_responses as any)?.demographic_answers;
    if (existingAnswers) {
      Object.assign(initial, existingAnswers);
    }
    return initial;
  });

  const [dobInput, setDobInput] = useState(() => convertYMDtoDMY(answers.date_of_birth || ""));

  useEffect(() => {
    if (answers.date_of_birth) {
      setDobInput(convertYMDtoDMY(answers.date_of_birth));
    }
  }, [answers.date_of_birth]);

  const handleDobChange = (val: string) => {
    let cleaned = val.replace(/\D/g, "");
    if (cleaned.length > 8) cleaned = cleaned.slice(0, 8);
    
    let formatted = cleaned;
    if (cleaned.length > 4) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4)}`;
    } else if (cleaned.length > 2) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    }
    
    setDobInput(formatted);

    if (formatted.length === 10) {
      const ymd = convertDMYtoYMD(formatted);
      const d = new Date(ymd);
      if (!isNaN(d.getTime())) {
        setAnswers(prev => ({ ...prev, date_of_birth: ymd }));
      }
    } else {
      setAnswers(prev => ({ ...prev, date_of_birth: "" }));
    }
  };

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

  useEffect(() => {
    if (profile) {
      setAnswers(prev => {
        const initial = { ...prev };
        if (profile.full_name) initial.full_name = profile.full_name;
        if (profile.gender_identity) initial.gender_identity = profile.gender_identity;
        if (profile.age_group) initial.age_group = profile.age_group;
        if (profile.date_of_birth) initial.date_of_birth = profile.date_of_birth;
        if (profile.location) initial.location = profile.location;
        if (profile.location_type) initial.location_type = profile.location_type;
        if (profile.primary_device) initial.primary_device = profile.primary_device;
        if (profile.digital_comfort) initial.digital_comfort = profile.digital_comfort;
        if (profile.ai_comfort) initial.ai_comfort = profile.ai_comfort;
        if (profile.time_commitment) initial.time_commitment = profile.time_commitment;
        if (profile.weekly_hours) initial.weekly_hours = profile.weekly_hours;

        const existingAnswers = (profile.journey_responses as any)?.demographic_answers;
        if (existingAnswers) {
          Object.assign(initial, existingAnswers);
        }
        return initial;
      });
    }
  }, [profile]);

  const toggleMarkedForReview = async (key: string) => {
    const marked = JSON.parse(localStorage.getItem("myraaha_onboarding_marked") || "[]");
    let nextMarked;
    const isAlreadyMarked = marked.includes(key);
    if (isAlreadyMarked) {
      nextMarked = marked.filter((k: string) => k !== key);
      toast({ description: "Unmarked from review" });
    } else {
      nextMarked = [...marked, key];
      toast({ description: "Marked for review" });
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
          const sectionMatch = key.match(/^([a-z]+)-q(\d+)$/);
          const sectionMap: Record<string, number> = {
            discovery: 1, performance: 2, psychographics: 3, everything: 4,
          };
          await (supabase as any)
            .from("user_onboarding_review_marks")
            .upsert({
              user_id: user.id,
              question_key: key,
              section_id: sectionMap[sectionMatch?.[1] || ""] || 1,
              question_number: parseInt(sectionMatch?.[2] || "1", 10),
            }, { onConflict: "user_id,question_key" });
        }
      } catch (err) {
        console.error("Failed to persist review mark", err);
      }
    }
  };

  const currentQ = demographicQuestions[step] || demographicQuestions[0];
  const totalSteps = demographicQuestions.length;
  const progressPercent = 25 + Math.round((step / totalSteps) * 30);

  const canNext = activeStepName === "intro"
    ? true
    : step === 0
      ? (!!answers.full_name?.trim() && !!answers.preferred_name?.trim())
      : activeStepName === "birth-date"
        ? (!!answers.date_of_birth && /^\d{4}-\d{2}-\d{2}$/.test(answers.date_of_birth) && !!answers.location?.trim())
        : !!answers[currentQ?.id]?.trim();

  const handleFieldChange = (field: string, value: string) => {
    setAnswers(prev => ({ ...prev, [field]: value }));
  };

  const handleTextChange = (value: string) => {
    setAnswers(prev => ({ ...prev, [currentQ.id]: value }));
  };

  const handleSelect = (value: string) => {
    setAnswers(prev => ({ ...prev, [currentQ.id]: value }));
  };

  const saveProgress = async (currentAnswers: Record<string, string>) => {
    if (!user) return;
    const dob = currentAnswers.date_of_birth || null;
    let computedAge: number | null = null;
    if (dob) {
      const d = new Date(dob);
      if (!isNaN(d.getTime())) {
        const diff = Date.now() - d.getTime();
        computedAge = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
      }
    }
    await updateProfile({
      full_name: currentAnswers.full_name || profile?.full_name || null,
      age: computedAge,
      ...({ date_of_birth: dob } as any),
      gender_identity: currentAnswers.gender_identity || null,
      age_group: currentAnswers.age_group || null,
      primary_device: currentAnswers.primary_device || null,
      digital_comfort: currentAnswers.digital_comfort || null,
      ai_comfort: currentAnswers.ai_comfort || null,
      time_commitment: currentAnswers.time_commitment || null,
      weekly_hours: currentAnswers.weekly_hours || null,
      location_type: currentAnswers.location_type || null,
      location: currentAnswers.location || null,
      journey_responses: {
        demographic_answers: currentAnswers,
        user_type: profile?.user_type,
      },
    } as any);
  };

  const handleNext = async () => {
    if (!canNext) return;
    await saveProgress(answers);
    if (stepIndex < DEMOGRAPHICS_STEPS.length - 1) {
      navigate(`/onboarding/demographics/${DEMOGRAPHICS_STEPS[stepIndex + 1]}`);
    } else {
      await handleFinish();
    }
  };

  const handleBack = async () => {
    await saveProgress(answers);
    if (stepIndex > 0) {
      navigate(`/onboarding/demographics/${DEMOGRAPHICS_STEPS[stepIndex - 1]}`);
    }
  };

  const handleFinish = async () => {
    const dob = answers.date_of_birth || null;
    let computedAge: number | null = null;
    if (dob) {
      const d = new Date(dob);
      if (!isNaN(d.getTime())) {
        const diff = Date.now() - d.getTime();
        computedAge = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
      }
    }
    await updateProfile({
      full_name: answers.full_name || profile?.full_name || null,
      age: computedAge,
      ...({ date_of_birth: dob } as any),
      gender_identity: answers.gender_identity || null,
      age_group: answers.age_group || null,
      primary_device: answers.primary_device || null,
      digital_comfort: answers.digital_comfort || null,
      ai_comfort: answers.ai_comfort || null,
      time_commitment: answers.time_commitment || null,
      weekly_hours: answers.weekly_hours || null,
      location_type: answers.location_type || null,
      location: answers.location || null,
      journey_responses: {
        demographic_answers: answers,
        user_type: profile?.user_type,
      },
      onboarding_status: "educational_status" as any,
    } as any);
    navigate("/onboarding/preview");
  };

  const sectionLabel = currentQ.section;

  if (showIntro) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col gap-6"
        >
          {/* Top section: Back button & Illustration */}
          <div className="relative w-full text-center">
            <button
              onClick={() => navigate("/onboarding/user-type")}
              className="absolute left-0 top-0 p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors z-10"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <div className="pt-6 pb-2">
              <img
                src={discoveryIntroImg}
                alt="Discovery Intro Illustration"
                className="w-full max-w-[260px] sm:max-w-[280px] aspect-square object-contain mx-auto select-none"
                draggable={false}
              />
            </div>
          </div>

          {/* Text content */}
          <div className="space-y-3">
            <p className="text-[11px] sm:text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
              MODULE 1 OF 3 <span className="mx-1 text-muted-foreground/30">|</span> DEMOGRAPHICS
            </p>
            <h1 className="text-2xl sm:text-3.5xl font-extrabold text-foreground tracking-tight leading-tight">
              Let's start with where you're standing
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground font-medium font-body leading-relaxed mt-1">
              So nothing we show you ever feels generic or copy-pasted.
            </p>
          </div>

          {/* Cards */}
          <div className="space-y-3.5">
            {/* Card 1: What will you do */}
            <div className="flex gap-4 p-4 sm:p-5 rounded-2xl bg-[#f1f1f1] border border-transparent text-left items-start">
              <div className="p-1 rounded-lg text-gray-900 shrink-0 mt-0.5">
                <Timer size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-gray-900 leading-none">
                  What will you do?
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 font-semibold italic leading-relaxed mt-1">
                  10 quick questions about your subjects, your setup, who you turn to. Mostly taps. About 2 minutes.
                </p>
              </div>
            </div>

            {/* Card 2: What will you unlock */}
            <div className="flex gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#5500cb] to-[#7c3aed] text-white shadow-md shadow-purple-600/10 text-left items-start">
              <div className="p-1 rounded-lg text-white shrink-0 mt-0.5">
                <Trophy size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-white leading-none">
                  What will you unlock?
                </h3>
                <p className="text-xs sm:text-sm text-white/95 font-semibold italic leading-relaxed mt-1">
                  You essentially drop your first pin and begin drawing your own career map!
                </p>
              </div>
            </div>
          </div>

          {/* Continue button */}
          <div className="pt-2">
            <Button
              onClick={handleNext}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] active:scale-[0.99] text-white py-6 rounded-xl font-bold tracking-wider text-sm sm:text-base transition-all shadow-lg shadow-purple-600/20 h-auto"
            >
              CONTINUE
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (step === 0) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col gap-6"
        >
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full">
            <button
              onClick={handleBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              onClick={async () => {
                await saveProgress(answers);
                navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          {/* Timeline progress indicator */}
          <div className="w-full relative py-6 flex items-center justify-between px-1">
            {/* Connecting Line background */}
            <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
            {/* Active connecting line */}
            <div className="absolute top-1/2 left-[5%] w-[10%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
            
            {/* Circle 1 */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Contact size={20} />
            </div>

            {/* Circle 2 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <Heart size={20} />
            </div>

            {/* Circle 3 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <BookOpen size={20} />
            </div>

            {/* Circle 4 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <PencilRuler size={20} />
            </div>

            {/* Circle 5 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <Target size={20} />
            </div>
          </div>

          {/* Form area */}
          <div className="flex flex-col gap-8 text-left mt-4">
            {/* Section 1 */}
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2.5xl font-extrabold text-foreground tracking-tight leading-tight">
                Let us know your full name
              </h2>
              <Input
                type="text"
                placeholder="Full Name"
                value={answers.full_name || ""}
                onChange={(e) => handleFieldChange("full_name", e.target.value)}
                className="w-full px-4 py-6 rounded-xl border border-gray-300 bg-transparent focus-visible:ring-2 focus-visible:ring-[#5500cb] font-body text-base mt-2"
                onKeyDown={(e) => e.key === "Enter" && canNext && handleNext()}
              />
            </div>

            {/* Section 2 */}
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2.5xl font-extrabold text-foreground tracking-tight leading-tight">
                What should we call you?
              </h2>
              <Input
                type="text"
                placeholder="Preffered name for addressal"
                value={answers.preferred_name || ""}
                onChange={(e) => handleFieldChange("preferred_name", e.target.value)}
                className="w-full px-4 py-6 rounded-xl border border-gray-300 bg-transparent focus-visible:ring-2 focus-visible:ring-[#5500cb] font-body text-base mt-2"
                onKeyDown={(e) => e.key === "Enter" && canNext && handleNext()}
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col items-center gap-4 mt-8">
            <Button
              onClick={handleNext}
              disabled={!canNext}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-6 rounded-xl font-bold tracking-wider text-sm sm:text-base transition-all shadow-lg shadow-purple-600/20 h-auto"
            >
              CONTINUE
            </Button>
            
            <button
              onClick={() => {
                toggleMarkedForReview("discovery-q1");
              }}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes("discovery-q1") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (step === 1) {
    const selectedGender = answers.gender_identity || "";

    const genderOptions = [
      { label: "Male", value: "male" },
      { label: "Female", value: "female" },
      { label: "Non-Binary", value: "non_binary" },
      { label: "Prefer not to say", value: "prefer_not_to_say" }
    ];

    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col gap-6"
        >
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full">
            <button
              onClick={handleBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              onClick={async () => {
                await saveProgress(answers);
                navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          {/* Timeline progress indicator */}
          <div className="w-full relative py-6 flex items-center justify-between px-1">
            {/* Connecting Line background */}
            <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
            {/* Active connecting line */}
            <div className="absolute top-1/2 left-[5%] w-[35%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
            
            {/* Circle 1 */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Contact size={20} />
            </div>

            {/* Circle 2 */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Heart size={20} />
            </div>

            {/* Circle 3 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <BookOpen size={20} />
            </div>

            {/* Circle 4 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <PencilRuler size={20} />
            </div>

            {/* Circle 5 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <Target size={20} />
            </div>
          </div>

          {/* Heading */}
          <div className="text-left">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight mt-4">
              How do you identify
            </h1>
          </div>

          {/* Options List */}
          <div className="flex flex-col gap-3">
            {genderOptions.map((opt) => {
              const isSelected = selectedGender === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => handleFieldChange("gender_identity", opt.value)}
                  className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                    isSelected
                      ? "border-[#5500cb] bg-[#5500cb]/5 text-[#5500cb]"
                      : "border-gray-200 bg-white text-gray-500 hover:border-[#5500cb]/30"
                  }`}
                >
                  {/* Radio indicator */}
                  <div className="relative flex items-center justify-center shrink-0">
                    {isSelected ? (
                      <div className="w-5 h-5 rounded-full border-2 border-[#5500cb] flex items-center justify-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#5500cb]" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                    )}
                  </div>
                  <span className={`text-[15px] font-semibold ${isSelected ? "text-[#5500cb]" : "text-gray-500"}`}>
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col items-center gap-4 mt-6">
            <Button
              onClick={handleNext}
              disabled={!selectedGender}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-6 rounded-xl font-bold tracking-wider text-sm sm:text-base transition-all shadow-lg shadow-purple-600/20 h-auto"
            >
              CONTINUE
            </Button>
            
            <button
              onClick={() => {
                toggleMarkedForReview("discovery-q2");
              }}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes("discovery-q2") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (step === 2) {
    const selectedAge = answers.age_group || "";

    const ageOptions = [
      { label: "15 - 16 yrs", value: "15-16" },
      { label: "17 - 18yrs", value: "17-18" },
      { label: "19 - 23 yrs", value: "19-23" }
    ];

    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-between p-4 sm:p-8 md:p-12 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col justify-between min-h-[85vh] sm:min-h-0 gap-10"
        >
          {/* Top portion containing Header, Progress, Title, Options */}
          <div className="flex flex-col gap-8 w-full">
            {/* Top navigation */}
            <div className="flex items-center justify-between w-full">
              <button
                onClick={handleBack}
                className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
                aria-label="Go back"
              >
                <ChevronLeft size={24} className="text-gray-800" />
              </button>
              <button
                onClick={async () => {
                  await saveProgress(answers);
                  navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
                }}
                className="px-5 py-2.5 bg-[#E5E5E5] hover:bg-gray-300 text-[#7E7E7E] font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
              >
                PREVIEW
              </button>
            </div>

            {/* Timeline progress indicator */}
            <div className="w-full relative py-4 flex items-center justify-between px-1">
              {/* Connecting Line background */}
              <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
              {/* Active connecting line */}
              <div className="absolute top-1/2 left-[5%] w-[35%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
              
              {/* Circle 1 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Contact size={20} />
              </div>

              {/* Circle 2 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Heart size={20} />
              </div>

              {/* Circle 3 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <BookOpen size={20} />
              </div>

              {/* Circle 4 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <PencilRuler size={20} />
              </div>

              {/* Circle 5 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <Target size={20} />
              </div>
            </div>

            {/* Heading */}
            <div className="text-left mt-2">
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight leading-tight">
                What is your age?
              </h1>
            </div>

            {/* Options List */}
            <div className="flex flex-col gap-4">
              {ageOptions.map((opt) => {
                const isSelected = selectedAge === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleFieldChange("age_group", opt.value)}
                    className={`w-full text-left p-5 py-6 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                      isSelected
                        ? "border-[#5500cb] bg-[#EAE4FC] text-[#5500cb]"
                        : "border-gray-200 bg-white text-[#7E7E7E] hover:border-[#5500cb]/30"
                    }`}
                  >
                    {/* Radio indicator */}
                    <div className="relative flex items-center justify-center shrink-0">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full border-2 border-[#5500cb] flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#5500cb]" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                      )}
                    </div>
                    <span className={`text-[16px] font-bold ${isSelected ? "text-[#5500cb]" : "text-[#7E7E7E]"}`}>
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom portion containing Continue, Mark for Review */}
          <div className="flex flex-col items-center gap-4 w-full mt-8 sm:mt-0">
            <Button
              onClick={handleNext}
              disabled={!selectedAge}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-4 rounded-2xl font-bold tracking-wider text-base transition-all shadow-lg shadow-purple-600/20 h-[56px] flex items-center justify-center uppercase border-none"
            >
              CONTINUE
            </Button>
            
            <button
              onClick={() => {
                toggleMarkedForReview("discovery-q3");
              }}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline py-2"
            >
              {markedKeys.includes("discovery-q3") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (activeStepName === "birth-date") {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col overflow-hidden">
        <OnboardingProgressBar progress={progressPercent} />
        <OnboardingRewardBanner currentProgress={progressPercent} />
        <div className="flex-1 onboarding-scroll-safe onboarding-page-inner flex flex-col items-center justify-center p-4 sm:p-6 py-4 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-4 sm:p-8 flex flex-col gap-6"
          >
            {/* Top portion containing Header, Progress, Title, Options */}
            <div className="flex flex-col gap-6 w-full">
              {/* Top navigation */}
              <div className="flex items-center justify-between w-full">
                <button
                  onClick={handleBack}
                  className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
                  aria-label="Go back"
                >
                  <ChevronLeft size={24} className="text-gray-800" />
                </button>
                <button
                  onClick={async () => {
                    await saveProgress(answers);
                    navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
                  }}
                  className="px-5 py-2.5 bg-[#E5E5E5] hover:bg-gray-300 text-[#7E7E7E] font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
                >
                  PREVIEW
                </button>
              </div>

              {/* Timeline progress indicator */}
              <div className="w-full relative py-4 flex items-center justify-between px-1">
                {/* Connecting Line background */}
                <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
                {/* Active connecting line */}
                <div className="absolute top-1/2 left-[5%] w-[35%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
                
                {/* Circle 1 */}
                <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                  <Contact size={20} />
                </div>

                {/* Circle 2 */}
                <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                  <Heart size={20} />
                </div>

                {/* Circle 3 */}
                <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                  <BookOpen size={20} />
                </div>

                {/* Circle 4 */}
                <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                  <PencilRuler size={20} />
                </div>

                {/* Circle 5 */}
                <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                  <Target size={20} />
                </div>
              </div>

              {/* Form Fields Stack */}
              <div className="flex flex-col gap-6 text-left w-full">
                {/* Question 4: DOB */}
                <div className="space-y-2">
                  <p className="text-[11px] sm:text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
                    QUESTION 4 OF 10
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight leading-tight">
                    When were you born?
                  </h2>
                  <Input
                    type="text"
                    placeholder="DD/MM/YYYY"
                    value={dobInput}
                    onChange={(e) => handleDobChange(e.target.value)}
                    className="w-full px-4 py-6 rounded-2xl border border-gray-300 bg-transparent focus-visible:ring-2 focus-visible:ring-[#5500cb] font-body text-base mt-2"
                  />
                </div>

                {/* Question 5: Location */}
                <div className="space-y-2">
                  <p className="text-[11px] sm:text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
                    QUESTION 5 OF 10
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight leading-tight">
                    Where are you located?
                  </h2>
                  <Input
                    type="text"
                    placeholder="City, State"
                    value={answers.location || ""}
                    onChange={(e) => handleFieldChange("location", e.target.value)}
                    className="w-full px-4 py-6 rounded-2xl border border-gray-300 bg-transparent focus-visible:ring-2 focus-visible:ring-[#5500cb] font-body text-base mt-2"
                    onKeyDown={(e) => e.key === "Enter" && canNext && handleNext()}
                  />
                </div>
              </div>
            </div>

            {/* Bottom portion containing Continue, Mark for Review */}
            <div className="flex flex-col items-center gap-4 w-full mt-6">
              <Button
                onClick={handleNext}
                disabled={!canNext}
                className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-4 rounded-2xl font-bold tracking-wider text-base transition-all shadow-lg shadow-purple-600/20 h-[56px] flex items-center justify-center uppercase border-none"
              >
                CONTINUE
              </Button>
              
              <button
                onClick={() => {
                  toggleMarkedForReview("discovery-q4");
                }}
                className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline py-2"
              >
                {markedKeys.includes("discovery-q4") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (activeStepName === "area-type") {
    const selectedArea = answers.location_type || "";

    const areaOptions = [
      { label: "Metro City", value: "metro" },
      { label: "Tier 1 City", value: "tier_1" },
      { label: "Tier 2 City", value: "tier_2" },
      { label: "Tier 3 City", value: "tier_3" },
      { label: "Rural Area", value: "rural" }
    ];

    return (
      <div className="min-h-[100dvh] bg-background flex flex-col overflow-hidden">
        <OnboardingProgressBar progress={progressPercent} />
        <OnboardingRewardBanner currentProgress={progressPercent} />
        
        <div className="flex-1 onboarding-scroll-safe onboarding-page-inner flex flex-col items-center justify-center p-4 sm:p-6 py-4 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-4 sm:p-8 flex flex-col gap-6"
          >
            {/* Top portion containing Header, Progress, Title, Options */}
            <div className="flex flex-col gap-6 w-full">
              {/* Top navigation */}
              <div className="flex items-center justify-between w-full">
                <button
                  onClick={handleBack}
                  className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
                  aria-label="Go back"
                >
                  <ChevronLeft size={24} className="text-gray-800" />
                </button>
                <button
                  onClick={async () => {
                    await saveProgress(answers);
                    navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
                  }}
                  className="px-5 py-2.5 bg-[#E5E5E5] hover:bg-gray-300 text-[#7E7E7E] font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
                >
                  PREVIEW
                </button>
              </div>

              {/* Timeline progress indicator */}
              <div className="w-full relative py-4 flex items-center justify-between px-1">
                {/* Connecting Line background */}
                <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
                {/* Active connecting line */}
                <div className="absolute top-1/2 left-[5%] w-[35%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
                
                {/* Circle 1 */}
                <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                  <Contact size={20} />
                </div>

                {/* Circle 2 */}
                <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                  <Heart size={20} />
                </div>

                {/* Circle 3 */}
                <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                  <BookOpen size={20} />
                </div>

                {/* Circle 4 */}
                <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                  <PencilRuler size={20} />
                </div>

                {/* Circle 5 */}
                <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                  <Target size={20} />
                </div>
              </div>

              {/* Heading */}
              <div className="text-left">
                <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                  QUESTION 6 OF 11
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight leading-tight mt-1">
                  What type of area do you currently live in?
                </h1>
              </div>

              {/* Options List */}
              <div className="flex flex-col gap-3">
                {areaOptions.map((opt) => {
                  const isSelected = selectedArea === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => handleFieldChange("location_type", opt.value)}
                      className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                        isSelected
                          ? "border-[#5500cb] bg-[#EAE4FC] text-[#5500cb]"
                          : "border-gray-200 bg-white text-[#7E7E7E] hover:border-[#5500cb]/30"
                      }`}
                    >
                      {/* Radio indicator */}
                      <div className="relative flex items-center justify-center shrink-0">
                        {isSelected ? (
                          <div className="w-5 h-5 rounded-full border-2 border-[#5500cb] flex items-center justify-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-[#5500cb]" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                        )}
                      </div>
                      <span className={`text-[15px] font-semibold ${isSelected ? "text-[#5500cb]" : "text-[#7E7E7E]"}`}>
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom portion containing Continue, Mark for Review */}
            <div className="flex flex-col items-center gap-4 w-full mt-6">
              <Button
                onClick={handleNext}
                disabled={!selectedArea}
                className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-4 rounded-2xl font-bold tracking-wider text-base transition-all shadow-lg shadow-purple-600/20 h-[56px] flex items-center justify-center uppercase border-none"
              >
                CONTINUE
              </Button>
              
              <button
                onClick={() => {
                  toggleMarkedForReview("discovery-q5");
                }}
                className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline py-2"
              >
                {markedKeys.includes("discovery-q5") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (activeStepName === "digital-comfort") {
    const selectedComfort = answers.digital_comfort || "";

    const comfortOptions = [
      { label: "Very comfortable", value: "very_comfortable" },
      { label: "Comfortable", value: "comfortable" },
      { label: "Somewhat unsure", value: "somewhat_unsure" },
      { label: "Not very comfortable", value: "not_comfortable" }
    ];

    return (
      <div className="min-h-screen w-full bg-white text-gray-900 flex flex-col font-poppins overflow-x-hidden">
        {/* Top navigation */}
        <header className="w-full max-w-xl mx-auto px-6 py-6 md:py-8 flex items-center justify-between shrink-0">
          <button
            onClick={handleBack}
            className="p-2 text-foreground hover:bg-gray-100 rounded-full transition-colors flex items-center justify-center"
            aria-label="Go back"
          >
            <ChevronLeft size={24} className="text-gray-800 stroke-[2.5]" />
          </button>
          <button
            onClick={async () => {
              await saveProgress(answers);
              navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
            }}
            className="px-6 py-2.5 bg-[#D6D6D6] hover:bg-gray-300 text-[#7E7E7E] font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
          >
            PREVIEW
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col justify-center px-6 py-4 md:py-8 max-w-xl w-full mx-auto">
          <div className="flex flex-col gap-6 w-full">
            
            {/* Timeline progress indicator */}
            <div className="w-full relative py-2 flex items-center justify-between">
              {/* Connecting Line background */}
              <div className="absolute top-1/2 left-[5%] right-[5%] h-[3px] bg-gray-200 -translate-y-1/2 z-0" />
              {/* Active connecting line */}
              <div className="absolute top-1/2 left-[5%] w-[38%] h-[3px] bg-[#5500cb] -translate-y-1/2 z-0" />
              
              {/* Circle 1 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Contact size={20} className="stroke-[2.5]" />
              </div>

              {/* Circle 2 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Heart size={20} className="stroke-[2.5]" />
              </div>

              {/* Circle 3 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <BookOpen size={20} className="stroke-[1.5]" />
              </div>

              {/* Circle 4 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <PencilRuler size={20} className="stroke-[1.5]" />
              </div>

              {/* Circle 5 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <Target size={20} className="stroke-[1.5]" />
              </div>
            </div>

            {/* Gold/Yellow Reward Card */}
            <div className="w-full bg-[#E5C55F] p-4 sm:p-5 rounded-3xl flex items-center gap-4 text-white shadow-sm">
              <div className="bg-white p-2.5 rounded-2xl flex items-center justify-center shrink-0 shadow-sm animate-pulse">
                <Gift className="text-[#E5C55F]" size={24} />
              </div>
              <div className="flex flex-col text-left">
                <span className="font-bold italic text-[15px] sm:text-base leading-tight">
                  Unlock the Discovery Test for free
                </span>
                <span className="text-white/95 text-[11px] sm:text-xs font-semibold leading-relaxed mt-0.5 font-body">
                  Worth ₹2,999 · All yours when you finish this module!
                </span>
              </div>
            </div>

            {/* Question Header */}
            <div className="space-y-2 mt-2 text-left">
              <span className="text-xs font-black tracking-widest text-gray-500 uppercase">
                QUESTION 8 OF 11
              </span>
              <h1 className="text-3xl sm:text-4.5xl font-black text-gray-900 tracking-tight leading-tight">
                How comfortable are you using digital tools for learning?
              </h1>
            </div>

            {/* Options List */}
            <div className="flex flex-col gap-3.5 mt-2">
              {comfortOptions.map((opt) => {
                const isSelected = selectedComfort === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleFieldChange("digital_comfort", opt.value)}
                    className={`w-full text-left p-5 rounded-3xl border-2 transition-all flex items-center gap-4 ${
                      isSelected
                        ? "border-[#5500cb] bg-[#EAE4FC] text-[#5500cb]"
                        : "border-gray-200 bg-white text-[#7E7E7E] hover:border-[#5500cb]/30"
                    }`}
                  >
                    {/* Radio Indicator */}
                    <div className="relative flex items-center justify-center shrink-0">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full border-2 border-[#5500cb] flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#5500cb]" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                      )}
                    </div>
                    <span className={`text-[16px] font-bold ${isSelected ? "text-[#5500cb]" : "text-[#7E7E7E]"}`}>
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col items-center gap-4 w-full mt-4">
              <button
                onClick={handleNext}
                disabled={!selectedComfort}
                className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-base transition-all shadow-xl shadow-purple-600/20 h-[58px] flex items-center justify-center uppercase border-none"
              >
                CONTINUE
              </button>
              
              <button
                onClick={() => toggleMarkedForReview("discovery-q6")}
                className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline py-2"
              >
                {markedKeys.includes("discovery-q6") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
              </button>
            </div>

          </div>
        </main>
      </div>
    );
  }

  if (activeStepName === "ai-comfort") {
    const selectedComfort = answers.ai_comfort || "";

    const comfortOptions = [
      { label: "Very comfortable", value: "very_comfortable" },
      { label: "Comfortable", value: "comfortable" },
      { label: "Somewhat unsure", value: "somewhat_unsure" },
      { label: "Not very comfortable", value: "not_comfortable" }
    ];

    return (
      <div className="min-h-screen w-full bg-white text-gray-900 flex flex-col font-poppins overflow-x-hidden">
        {/* Top navigation */}
        <header className="w-full max-w-xl mx-auto px-6 py-6 md:py-8 flex items-center justify-between shrink-0">
          <button
            onClick={handleBack}
            className="p-2 text-foreground hover:bg-gray-100 rounded-full transition-colors flex items-center justify-center"
            aria-label="Go back"
          >
            <ChevronLeft size={24} className="text-gray-800 stroke-[2.5]" />
          </button>
          <button
            onClick={async () => {
              await saveProgress(answers);
              navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
            }}
            className="px-6 py-2.5 bg-[#D6D6D6] hover:bg-gray-300 text-[#7E7E7E] font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
          >
            PREVIEW
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col justify-center px-6 py-4 md:py-8 max-w-xl w-full mx-auto">
          <div className="flex flex-col gap-6 w-full">
            
            {/* Timeline progress indicator */}
            <div className="w-full relative py-2 flex items-center justify-between">
              {/* Connecting Line background */}
              <div className="absolute top-1/2 left-[5%] right-[5%] h-[3px] bg-gray-200 -translate-y-1/2 z-0" />
              {/* Active connecting line */}
              <div className="absolute top-1/2 left-[5%] w-[38%] h-[3px] bg-[#5500cb] -translate-y-1/2 z-0" />
              
              {/* Circle 1 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Contact size={20} className="stroke-[2.5]" />
              </div>

              {/* Circle 2 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Heart size={20} className="stroke-[2.5]" />
              </div>

              {/* Circle 3 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <BookOpen size={20} className="stroke-[1.5]" />
              </div>

              {/* Circle 4 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <PencilRuler size={20} className="stroke-[1.5]" />
              </div>

              {/* Circle 5 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <Target size={20} className="stroke-[1.5]" />
              </div>
            </div>

            {/* Gold/Yellow Reward Card */}
            <div className="w-full bg-[#E5C55F] p-4 sm:p-5 rounded-3xl flex items-center gap-4 text-white shadow-sm">
              <div className="bg-white p-2.5 rounded-2xl flex items-center justify-center shrink-0 shadow-sm animate-pulse">
                <Gift className="text-[#E5C55F]" size={24} />
              </div>
              <div className="flex flex-col text-left">
                <span className="font-bold italic text-[15px] sm:text-base leading-tight">
                  Unlock the Discovery Test for free
                </span>
                <span className="text-white/95 text-[11px] sm:text-xs font-semibold leading-relaxed mt-0.5 font-body">
                  Worth ₹2,999 · All yours when you finish this module!
                </span>
              </div>
            </div>

            {/* Question Header */}
            <div className="space-y-2 mt-2 text-left">
              <span className="text-xs font-black tracking-widest text-gray-500 uppercase">
                QUESTION 9 OF 11
              </span>
              <h1 className="text-3xl sm:text-4.5xl font-black text-gray-900 tracking-tight leading-tight">
                How comfortable are you using AI-based tools for learning or guidance?
              </h1>
            </div>

            {/* Options List */}
            <div className="flex flex-col gap-3.5 mt-2">
              {comfortOptions.map((opt) => {
                const isSelected = selectedComfort === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleFieldChange("ai_comfort", opt.value)}
                    className={`w-full text-left p-5 rounded-3xl border-2 transition-all flex items-center gap-4 ${
                      isSelected
                        ? "border-[#5500cb] bg-[#EAE4FC] text-[#5500cb]"
                        : "border-gray-200 bg-white text-[#7E7E7E] hover:border-[#5500cb]/30"
                    }`}
                  >
                    {/* Radio Indicator */}
                    <div className="relative flex items-center justify-center shrink-0">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full border-2 border-[#5500cb] flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#5500cb]" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                      )}
                    </div>
                    <span className={`text-[16px] font-bold ${isSelected ? "text-[#5500cb]" : "text-[#7E7E7E]"}`}>
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col items-center gap-4 w-full mt-4">
              <button
                onClick={handleNext}
                disabled={!selectedComfort}
                className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-base transition-all shadow-xl shadow-purple-600/20 h-[58px] flex items-center justify-center uppercase border-none"
              >
                CONTINUE
              </button>
              
              <button
                onClick={() => toggleMarkedForReview("discovery-q7")}
                className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline py-2"
              >
                {markedKeys.includes("discovery-q7") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
              </button>
            </div>

          </div>
        </main>
      </div>
    );
  }

  if (activeStepName === "weekly-schedule") {
    const selectedSchedule = answers.time_commitment || "";

    const scheduleOptions = [
      { label: "Mostly free / flexible", value: "flexible" },
      { label: "Regular classes", value: "regular_classes" },
      { label: "Classes + part time work", value: "classes_parttime" },
      { label: "Full time work", value: "fulltime_work" },
      { label: "Irregular / unpredictable", value: "irregular" }
    ];

    return (
      <div className="min-h-screen w-full bg-white text-gray-900 flex flex-col font-poppins overflow-x-hidden">
        {/* Top navigation */}
        <header className="w-full max-w-xl mx-auto px-6 py-6 md:py-8 flex items-center justify-between shrink-0">
          <button
            onClick={handleBack}
            className="p-2 text-foreground hover:bg-gray-100 rounded-full transition-colors flex items-center justify-center"
            aria-label="Go back"
          >
            <ChevronLeft size={24} className="text-gray-800 stroke-[2.5]" />
          </button>
          <button
            onClick={async () => {
              await saveProgress(answers);
              navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
            }}
            className="px-6 py-2.5 bg-[#D6D6D6] hover:bg-gray-300 text-[#7E7E7E] font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
          >
            PREVIEW
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col justify-center px-6 py-4 md:py-8 max-w-xl w-full mx-auto">
          <div className="flex flex-col gap-6 w-full">
            
            {/* Timeline progress indicator */}
            <div className="w-full relative py-2 flex items-center justify-between">
              {/* Connecting Line background */}
              <div className="absolute top-1/2 left-[5%] right-[5%] h-[3px] bg-gray-200 -translate-y-1/2 z-0" />
              {/* Active connecting line */}
              <div className="absolute top-1/2 left-[5%] w-[38%] h-[3px] bg-[#5500cb] -translate-y-1/2 z-0" />
              
              {/* Circle 1 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Contact size={20} className="stroke-[2.5]" />
              </div>

              {/* Circle 2 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Heart size={20} className="stroke-[2.5]" />
              </div>

              {/* Circle 3 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <BookOpen size={20} className="stroke-[1.5]" />
              </div>

              {/* Circle 4 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <PencilRuler size={20} className="stroke-[1.5]" />
              </div>

              {/* Circle 5 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <Target size={20} className="stroke-[1.5]" />
              </div>
            </div>

            {/* Gold/Yellow Reward Card */}
            <div className="w-full bg-[#E5C55F] p-4 sm:p-5 rounded-3xl flex items-center gap-4 text-white shadow-sm">
              <div className="bg-white p-2.5 rounded-2xl flex items-center justify-center shrink-0 shadow-sm animate-pulse">
                <Gift className="text-[#E5C55F]" size={24} />
              </div>
              <div className="flex flex-col text-left">
                <span className="font-bold italic text-[15px] sm:text-base leading-tight">
                  Unlock the Discovery Test for free
                </span>
                <span className="text-white/95 text-[11px] sm:text-xs font-semibold leading-relaxed mt-0.5 font-body">
                  Worth ₹2,999 · All yours when you finish this module!
                </span>
              </div>
            </div>

            {/* Question Header */}
            <div className="space-y-2 mt-2 text-left">
              <span className="text-xs font-black tracking-widest text-gray-500 uppercase">
                QUESTION 10 OF 11
              </span>
              <h1 className="text-3xl sm:text-4.5xl font-black text-gray-900 tracking-tight leading-tight">
                Which best describes your current weekly schedule?
              </h1>
            </div>

            {/* Options List */}
            <div className="flex flex-col gap-3.5 mt-2">
              {scheduleOptions.map((opt) => {
                const isSelected = selectedSchedule === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleFieldChange("time_commitment", opt.value)}
                    className={`w-full text-left p-5 rounded-3xl border-2 transition-all flex items-center gap-4 ${
                      isSelected
                        ? "border-[#5500cb] bg-[#EAE4FC] text-[#5500cb]"
                        : "border-gray-200 bg-white text-[#7E7E7E] hover:border-[#5500cb]/30"
                    }`}
                  >
                    {/* Radio Indicator */}
                    <div className="relative flex items-center justify-center shrink-0">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full border-2 border-[#5500cb] flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#5500cb]" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                      )}
                    </div>
                    <span className={`text-[16px] font-bold ${isSelected ? "text-[#5500cb]" : "text-[#7E7E7E]"}`}>
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col items-center gap-4 w-full mt-4">
              <button
                onClick={handleNext}
                disabled={!selectedSchedule}
                className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-base transition-all shadow-xl shadow-purple-600/20 h-[58px] flex items-center justify-center uppercase border-none"
              >
                CONTINUE
              </button>
              
              <button
                onClick={() => toggleMarkedForReview("discovery-q8")}
                className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline py-2"
              >
                {markedKeys.includes("discovery-q8") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
              </button>
            </div>

          </div>
        </main>
      </div>
    );
  }

  if (activeStepName === "weekly-hours") {
    const selectedHours = answers.weekly_hours || "";

    const hoursOptions = [
      { label: "Less than 3 hours", value: "less_3" },
      { label: "3 - 6 hours", value: "3_6" },
      { label: "7 - 10 hours", value: "6_10" },
      { label: "11+ hours", value: "10_plus" }
    ];

    return (
      <div className="min-h-screen w-full bg-white text-gray-900 flex flex-col font-poppins overflow-x-hidden">
        {/* Top navigation */}
        <header className="w-full max-w-xl mx-auto px-6 py-6 md:py-8 flex items-center justify-between shrink-0">
          <button
            onClick={handleBack}
            className="p-2 text-foreground hover:bg-gray-100 rounded-full transition-colors flex items-center justify-center"
            aria-label="Go back"
          >
            <ChevronLeft size={24} className="text-gray-800 stroke-[2.5]" />
          </button>
          <button
            onClick={async () => {
              await saveProgress(answers);
              navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
            }}
            className="px-6 py-2.5 bg-[#D6D6D6] hover:bg-gray-300 text-[#7E7E7E] font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
          >
            PREVIEW
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col justify-center px-6 py-4 md:py-8 max-w-xl w-full mx-auto">
          <div className="flex flex-col gap-6 w-full">
            
            {/* Timeline progress indicator */}
            <div className="w-full relative py-2 flex items-center justify-between">
              {/* Connecting Line background */}
              <div className="absolute top-1/2 left-[5%] right-[5%] h-[3px] bg-gray-200 -translate-y-1/2 z-0" />
              {/* Active connecting line */}
              <div className="absolute top-1/2 left-[5%] w-[38%] h-[3px] bg-[#5500cb] -translate-y-1/2 z-0" />
              
              {/* Circle 1 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Contact size={20} className="stroke-[2.5]" />
              </div>

              {/* Circle 2 */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Heart size={20} className="stroke-[2.5]" />
              </div>

              {/* Circle 3 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <BookOpen size={20} className="stroke-[1.5]" />
              </div>

              {/* Circle 4 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <PencilRuler size={20} className="stroke-[1.5]" />
              </div>

              {/* Circle 5 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <Target size={20} className="stroke-[1.5]" />
              </div>
            </div>

            {/* Gold/Yellow Reward Card */}
            <div className="w-full bg-[#E5C55F] p-4 sm:p-5 rounded-3xl flex items-center gap-4 text-white shadow-sm">
              <div className="bg-white p-2.5 rounded-2xl flex items-center justify-center shrink-0 shadow-sm animate-pulse">
                <Gift className="text-[#E5C55F]" size={24} />
              </div>
              <div className="flex flex-col text-left">
                <span className="font-bold italic text-[15px] sm:text-base leading-tight">
                  Unlock the Discovery Test for free
                </span>
                <span className="text-white/95 text-[11px] sm:text-xs font-semibold leading-relaxed mt-0.5 font-body">
                  Worth ₹2,999 · All yours when you finish this module!
                </span>
              </div>
            </div>

            {/* Question Header */}
            <div className="space-y-2 mt-2 text-left">
              <span className="text-xs font-black tracking-widest text-gray-500 uppercase">
                QUESTION 11 OF 11
              </span>
              <h1 className="text-3xl sm:text-4.5xl font-black text-gray-900 tracking-tight leading-tight">
                How much time can you realistically dedicate per week right now?
              </h1>
            </div>

            {/* Options List */}
            <div className="flex flex-col gap-3.5 mt-2">
              {hoursOptions.map((opt) => {
                const isSelected = selectedHours === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleFieldChange("weekly_hours", opt.value)}
                    className={`w-full text-left p-5 rounded-3xl border-2 transition-all flex items-center gap-4 ${
                      isSelected
                        ? "border-[#5500cb] bg-[#EAE4FC] text-[#5500cb]"
                        : "border-gray-200 bg-white text-[#7E7E7E] hover:border-[#5500cb]/30"
                    }`}
                  >
                    {/* Radio Indicator */}
                    <div className="relative flex items-center justify-center shrink-0">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full border-2 border-[#5500cb] flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#5500cb]" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                      )}
                    </div>
                    <span className={`text-[16px] font-bold ${isSelected ? "text-[#5500cb]" : "text-[#7E7E7E]"}`}>
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col items-center gap-4 w-full mt-4">
              <button
                onClick={handleNext}
                disabled={!selectedHours}
                className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-base transition-all shadow-xl shadow-purple-600/20 h-[58px] flex items-center justify-center uppercase border-none"
              >
                CONTINUE
              </button>
              
              <button
                onClick={() => toggleMarkedForReview("discovery-q9")}
                className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline py-2"
              >
                {markedKeys.includes("discovery-q9") ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
              </button>
            </div>

          </div>
        </main>
      </div>
    );
  }

  if (activeStepName === "congrats") {
    return (
      <div className="min-h-screen w-full bg-[#F3EDF3] text-gray-900 flex flex-col font-poppins justify-between p-6 md:p-12 overflow-x-hidden">
        {/* Top navigation */}
        <header className="w-full max-w-xl mx-auto flex items-center justify-start py-2 shrink-0">
          <button
            onClick={handleBack}
            className="p-2 text-foreground hover:bg-black/5 rounded-full transition-colors flex items-center justify-center"
            aria-label="Go back"
          >
            <ChevronLeft size={24} className="text-gray-800 stroke-[2.5]" />
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col items-center justify-center max-w-xl w-full mx-auto gap-6 my-auto text-center">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4.5xl font-black text-gray-900 tracking-tight leading-tight">
              Well done!
            </h1>
            <p className="text-sm sm:text-base text-gray-700 font-semibold leading-relaxed max-w-md mx-auto font-body">
              You've calibrated your compass & your route's starting to find direction. Here’s a badge for you!
            </p>
          </div>

          <div className="w-full flex justify-center py-4">
            <img
              src="/images/rebrand/demographics_congrats.png"
              alt="Congratulations badge and clapping hands"
              className="w-full max-w-[280px] sm:max-w-[360px] aspect-square object-contain select-none"
              draggable={false}
            />
          </div>

          <div className="w-full mt-4">
            <button
              onClick={handleFinish}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-base transition-all shadow-xl shadow-purple-600/20 h-[58px] flex items-center justify-center uppercase border-none"
            >
              MOVE ONTO SECTION 02
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col overflow-hidden">
      <OnboardingProgressBar progress={progressPercent} />
      <OnboardingRewardBanner currentProgress={progressPercent} />
      <div className="flex-1 onboarding-scroll-safe onboarding-page-inner flex flex-col items-center justify-center p-4 sm:p-6 py-4 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl w-full space-y-6 my-auto"
        >
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full">
            <button
              onClick={handleBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              onClick={async () => {
                await saveProgress(answers);
                navigate("/onboarding/preview", { state: { from: "/onboarding/demographics", stepName: activeStepName } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="progress-step-label text-muted-foreground uppercase tracking-wider">
                {sectionLabel}
              </span>
              <span className="progress-step-counter text-muted-foreground">
                {step + 1} / {totalSteps}
              </span>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                    i <= step ? "bg-primary" : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`q-${step}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="text-center space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10">
                  <currentQ.icon size={22} className={currentQ.iconColor} />
                </div>
                <h1 className="onboarding-step-heading text-primary">
                  {currentQ.question}
                </h1>
              </div>

              {currentQ.type === "text" && (
                <div className="max-w-md mx-auto">
                  <Input
                    type={currentQ.inputType || "text"}
                    placeholder={currentQ.placeholder}
                    value={answers[currentQ.id] || ""}
                    onChange={(e) => handleTextChange(e.target.value)}
                    className="h-12 md:h-12 md:min-h-[48px] min-h-[52px] rounded-md bg-muted px-4 font-body text-base border-none focus-visible:ring-2 focus-visible:ring-primary"
                    onKeyDown={(e) => e.key === "Enter" && canNext && handleNext()}
                  />
                </div>
              )}

              {currentQ.type === "single" && currentQ.options && (
                <div className={`${
                  currentQ.options.length > 5
                    ? "flex flex-wrap gap-2.5 justify-center"
                    : "grid gap-3 max-w-md mx-auto"
                }`}>
                  {currentQ.options.map((opt, i) => {
                    const isSelected = answers[currentQ.id] === opt.value;
                    return (
                      <motion.button
                        key={opt.value}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        onClick={() => handleSelect(opt.value)}
                        className={`${
                          currentQ.options!.length > 5
                            ? "px-4 py-2.5 rounded-lg"
                            : "w-full text-left p-4 rounded-lg"
                        } border-2 transition-all font-body text-sm ${
                          isSelected
                            ? "border-primary bg-primary/10 text-foreground font-semibold shadow-sm"
                            : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground"
                        }`}
                      >
                        {isSelected && <CheckCircle2 size={14} className="inline mr-1.5 text-primary" />}
                        {opt.label}
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-col items-center gap-4 pt-2">
            <div className="flex justify-between w-full">
              <Button variant="ghost" onClick={handleBack} className="font-body h-[48px] min-h-[48px] px-4 rounded-full">
                <ArrowLeft size={18} /> Back
              </Button>
              <Button
                onClick={handleNext}
                disabled={!canNext}
                className="bg-primary text-white rounded-full h-[52px] min-h-[52px] px-8 font-body font-semibold hover:bg-primary/95 disabled:opacity-50"
              >
                {step === totalSteps - 1 ? "Finish" : "Next"} <ArrowRight size={18} className="ml-1.5" />
              </Button>
            </div>
            <button
              onClick={() => toggleMarkedForReview(`discovery-q${step + 1}`)}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline py-2"
            >
              {markedKeys.includes(`discovery-q${step + 1}`) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default JourneyDiscovery;
