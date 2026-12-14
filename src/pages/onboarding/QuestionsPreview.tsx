import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { ChevronDown, ChevronUp, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

interface SectionData {
  id: number;
  title: string;
  subtitle: string;
  questionsCount: number;
  keyPrefix: string;
}

const SECTIONS_CONFIG: SectionData[] = [
  { id: 1, title: "MODULE 1 OF 3", subtitle: "DEMOGRAPHICS", questionsCount: 9, keyPrefix: "demographics-q" },
  { id: 2, title: "MODULE 2 OF 3", subtitle: "EDUCATIONAL STATUS", questionsCount: 3, keyPrefix: "edu-status-q" },
  { id: 3, title: "MODULE 3 OF 3", subtitle: "EVERYTHING ELSE", questionsCount: 4, keyPrefix: "everything-q" },
];

const getActiveModuleFromData = (
  dbStatus: string | undefined,
  subjectsData: any[],
  locationState: any
) => {
  // 1. Check location state first (real-time flow check)
  const fromPath = locationState?.from;
  const sectionName = locationState?.sectionName;

  if (fromPath === "/onboarding/demographics" || fromPath === "/onboarding/user-type") {
    return 1;
  }
  if (fromPath === "/onboarding/education") {
    const mod2Steps = ["status", "stream", "subjects", "missed-subjects", "favorite-subjects"];
    if (mod2Steps.includes(sectionName)) {
      return 2;
    }
    return 3;
  }
  if (fromPath === "/onboarding/consent") {
    return 3;
  }

  // 2. Database state fallback
  if (!dbStatus || dbStatus === "welcome" || dbStatus === "user_type" || dbStatus === "journey_discovery") {
    return 1;
  }
  if (dbStatus === "educational_status") {
    if (subjectsData && subjectsData.length > 0) {
      return 3;
    }
    return 2;
  }
  if (dbStatus === "consent" || dbStatus === "complete") {
    return 3;
  }
  return 1;
};

export default function QuestionsPreview() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, user, refreshProfile } = useAuth();

  // Accordion state
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({
    1: true,
    2: false,
    3: false,
  });

  // DB Fetched states for checking completion status
  const [eduStatus, setEduStatus] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [certs, setCerts] = useState<any[]>([]);
  const [exps, setExps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Marked for review list
  const [markedKeys, setMarkedKeys] = useState<string[]>([]);

  // Load review list and fetch DB status
  useEffect(() => {
    let localKeys: string[] = [];
    try {
      const stored = localStorage.getItem("myraaha_onboarding_marked");
      if (stored) localKeys = JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    setMarkedKeys(localKeys);

    async function fetchData() {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        // Refresh the profile to get latest demographics in real-time
        await refreshProfile();

        const [profileRes, eduRes, subjRes, skillRes, certRes, expRes, marksRes] = await Promise.all([
          supabase.from("profiles").select("onboarding_status").eq("user_id", user.id).maybeSingle(),
          supabase.from("user_education_status").select("*").eq("user_id", user.id).maybeSingle(),
          supabase.from("user_subjects").select("*").eq("user_id", user.id),
          supabase.from("user_skills_profile").select("*").eq("user_id", user.id),
          supabase.from("user_certifications").select("*").eq("user_id", user.id),
          supabase.from("experiences").select("*").eq("user_id", user.id),
          (supabase as any).from("user_onboarding_review_marks").select("question_key").eq("user_id", user.id),
        ]);

        if (eduRes.data) setEduStatus(eduRes.data);
        if (subjRes.data) setSubjects(subjRes.data);
        if (skillRes.data) setSkills(skillRes.data);
        if (certRes.data) setCerts(certRes.data);
        if (expRes.data) setExps(expRes.data);

        const dbStatus = profileRes?.data?.onboarding_status as string | undefined;
        const activeModule = getActiveModuleFromData(dbStatus, subjRes.data, location.state);
        setExpandedSections({
          1: activeModule === 1,
          2: activeModule === 2,
          3: activeModule === 3,
        });

        if (marksRes?.data?.length) {
          const dbKeys: string[] = marksRes.data.map((r: any) => r.question_key);
          const merged = Array.from(new Set([...localKeys, ...dbKeys]));
          setMarkedKeys(merged);
          localStorage.setItem("myraaha_onboarding_marked", JSON.stringify(merged));
        }
      } catch (e) {
        console.error("Error loading progress data", e);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user]);

  const toggleSection = (id: number) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Determine question circle color & state
  const getQuestionState = (sectionId: number, qNum: number): "answered" | "review" | "unanswered" => {
    let key = "";
    if (sectionId === 1) {
      key = `discovery-q${qNum}`;
    } else if (sectionId === 2) {
      key = `performance-q${qNum}`;
    } else {
      key = `everything-q${qNum}`;
    }

    // 1. Check if marked for review
    if (markedKeys.includes(key)) {
      return "review";
    }

    // 2. Check if answered
    let isAnswered = false;
    const demoAnswers = (profile?.journey_responses as any)?.demographic_answers || {};

    if (sectionId === 1) {
      // Demographics
      switch (qNum) {
        case 1: isAnswered = (!!profile?.full_name || !!demoAnswers.full_name) && !!demoAnswers.preferred_name; break;
        case 2: isAnswered = !!profile?.gender_identity || !!demoAnswers.gender_identity; break;
        case 3: isAnswered = !!profile?.age_group || !!demoAnswers.age_group; break;
        case 4: isAnswered = (!!profile?.date_of_birth || !!demoAnswers.date_of_birth) && (!!profile?.location || !!demoAnswers.location); break;
        case 5: isAnswered = !!profile?.location_type || !!demoAnswers.location_type; break;
        case 6: isAnswered = !!profile?.digital_comfort || !!demoAnswers.digital_comfort; break;
        case 7: isAnswered = !!profile?.ai_comfort || !!demoAnswers.ai_comfort; break;
        case 8: isAnswered = !!profile?.time_commitment || !!demoAnswers.time_commitment; break;
        case 9: isAnswered = !!profile?.weekly_hours || !!demoAnswers.weekly_hours; break;
      }
    } else if (sectionId === 2) {
      // Educational Status
      switch (qNum) {
        case 1: isAnswered = !!eduStatus?.educational_status; break;
        case 2: {
          const statusVal = eduStatus?.educational_status;
          const isHigherEd = statusVal === "class_11" || statusVal === "class_12" || statusVal === "undergraduate" || statusVal === "diploma";
          if (!isHigherEd && !!statusVal) {
            isAnswered = true; 
          } else {
            isAnswered = !!eduStatus?.stream || !!eduStatus?.course_program || !!eduStatus?.year_of_study;
          }
          break;
        }
        case 3: isAnswered = subjects.length > 0; break;
      }
    } else if (sectionId === 3) {
      // Everything Else
      switch (qNum) {
        case 1: isAnswered = skills.length > 0; break;
        case 2: isAnswered = certs.length > 0; break;
        case 3: isAnswered = exps.length > 0; break;
        case 4: isAnswered = !!eduStatus?.looking_for_help && eduStatus.looking_for_help.length > 0; break;
      }
    }

    return isAnswered ? "answered" : "unanswered";
  };

  // Circle click handler to navigate to corresponding screen/step
  const handleCircleClick = (sectionId: number, qNum: number) => {
    if (sectionId === 1) {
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
        "weekly-hours"
      ];
      navigate("/onboarding/demographics/" + DEMOGRAPHICS_STEPS[qNum]);
    } else if (sectionId === 2) {
      const EDUCATION_STEPS = ["status", "stream", "subjects"];
      navigate("/onboarding/education/" + EDUCATION_STEPS[qNum - 1]);
    } else if (sectionId === 3) {
      const EVERYTHING_STEPS = ["skills", "certifications", "experience", "help-needed"];
      navigate("/onboarding/education/" + EVERYTHING_STEPS[qNum - 1]);
    }
  };

  const getActiveModule = () => {
    return getActiveModuleFromData(profile?.onboarding_status, subjects, location.state);
  };

  // Determine button target dynamically
  const getNextStep = () => {
    const activeModule = getActiveModule();
    if (activeModule === 1) return { label: "MOVE ONTO MODULE 2", id: 2 };
    if (activeModule === 2) return { label: "MOVE ONTO MODULE 3", id: 3 };
    return { label: "CONTINUE TO CONSENT", id: 4 };
  };

  const handleNextAction = () => {
    const next = getNextStep();
    if (next.id === 2) {
      navigate("/onboarding/education");
    } else if (next.id === 3) {
      navigate("/onboarding/education/education-congrats");
    } else {
      // Navigate to consent page
      navigate("/onboarding/consent");
    }
  };

  const handleBack = () => {
    const fromPath = (location.state as { from?: string })?.from;
    const stepName = (location.state as { stepName?: string })?.stepName;
    const sectionName = (location.state as { sectionName?: string })?.sectionName;

    if (fromPath === "/onboarding/demographics" && stepName) {
      navigate(`/onboarding/demographics/${stepName}`);
    } else if (fromPath === "/onboarding/education" && sectionName) {
      navigate(`/onboarding/education/${sectionName}`);
    } else if (fromPath) {
      navigate(fromPath, { state: location.state });
    } else {
      navigate(-1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-[#5500cb]/20 border-t-[#5500cb] animate-spin" />
          <p className="text-sm font-semibold text-gray-500">Loading progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="w-full max-w-lg md:max-w-2xl bg-transparent flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex items-center justify-between w-full">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-muted/80 rounded-full transition-colors flex items-center justify-center"
            aria-label="Go back"
          >
            <ArrowLeft size={24} className="text-gray-800" />
          </button>
        </div>

        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mt-2 px-1">
          Questions Preview
        </h1>

        {/* Legend Box */}
        <div className="w-full bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-[#5500cb]" />
            <span className="text-base font-semibold text-gray-700">Answered</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-[#d3d3d3]" />
            <span className="text-base font-semibold text-gray-700">Not Answered</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-[#e2c45c]" />
            <span className="text-base font-semibold text-gray-700">Marked for review</span>
          </div>
        </div>

        {/* Accordions */}
        <div className="flex flex-col gap-4 mt-2">
          {SECTIONS_CONFIG.map((sec) => {
            const isExpanded = expandedSections[sec.id];
            return (
              <div
                key={sec.id}
                className="w-full border-b border-gray-100 pb-4 last:border-0 last:pb-0 flex flex-col gap-3"
              >
                {/* Header Toggle */}
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className="w-full flex items-center justify-between py-2 text-left hover:opacity-80 transition-opacity"
                >
                  <span className="text-xs font-black tracking-widest text-gray-500 uppercase">
                    {sec.title} <span className="mx-1 text-gray-300">|</span> {sec.subtitle}
                  </span>
                  {isExpanded ? (
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {/* Circles Grid (Expanded View) */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-5 gap-3.5 py-3 justify-items-center">
                        {Array.from({ length: sec.questionsCount }).map((_, idx) => {
                          const qNum = idx + 1;
                          const state = getQuestionState(sec.id, qNum);
                          
                          let bgClass = "bg-[#d3d3d3]";
                          if (state === "answered") bgClass = "bg-[#5500cb]";
                          if (state === "review") bgClass = "bg-[#e2c45c]";

                          return (
                            <motion.button
                              key={idx}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleCircleClick(sec.id, qNum)}
                              className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm transition-all hover:brightness-95 ${bgClass}`}
                            >
                              {String(qNum).padStart(2, "0")}
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Concluding Action Button */}
        <div className="mt-8 pb-8">
          <button
            type="button"
            onClick={handleNextAction}
            className="w-full bg-[#5500cb] hover:bg-[#4500a8] active:scale-[0.99] text-white py-5 rounded-2xl font-bold tracking-wider text-sm transition-all shadow-lg shadow-purple-600/15 uppercase"
          >
            {getNextStep().label}
          </button>
        </div>

      </div>
    </div>
  );
}
