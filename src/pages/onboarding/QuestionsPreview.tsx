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
  { id: 1, title: "SECTION 1 OF 4", subtitle: "DISCOVERY", questionsCount: 10, keyPrefix: "discovery-q" },
  { id: 2, title: "SECTION 2 OF 4", subtitle: "PERFORMANCE", questionsCount: 3, keyPrefix: "performance-q" },
  { id: 3, title: "SECTION 3 OF 4", subtitle: "PSYCHOGRAPHICS", questionsCount: 45, keyPrefix: "psychographics-q" },
  { id: 4, title: "SECTION 4 OF 4", subtitle: "EVERYTHING ELSE", questionsCount: 10, keyPrefix: "everything-q" },
];

export default function QuestionsPreview() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, user } = useAuth();

  // Accordion state
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({
    1: true,
    2: false,
    3: false,
    4: false,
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
  useEffect(() => {
    let localKeys: string[] = [];
    try {
      const stored = localStorage.getItem("myraaha_onboarding_marked");
      if (stored) localKeys = JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    setMarkedKeys(localKeys);

    // Merge with backend marks
    if (user && user.id !== "00000000-0000-0000-0000-000000000000") {
      (async () => {
        try {
          const { data } = await (supabase as any)
            .from("user_onboarding_review_marks")
            .select("question_key")
            .eq("user_id", user.id);
          if (data?.length) {
            const dbKeys: string[] = data.map((r: any) => r.question_key);
            const merged = Array.from(new Set([...localKeys, ...dbKeys]));
            setMarkedKeys(merged);
            localStorage.setItem("myraaha_onboarding_marked", JSON.stringify(merged));
          }
        } catch (e) {
          console.error("Failed to load review marks", e);
        }
      })();
    }
      try {
        const [eduRes, subjRes, skillRes, certRes, expRes] = await Promise.all([
          supabase.from("user_education_status").select("*").eq("user_id", user.id).maybeSingle(),
          supabase.from("user_subjects").select("*").eq("user_id", user.id),
          supabase.from("user_skills_profile").select("*").eq("user_id", user.id),
          supabase.from("user_certifications").select("*").eq("user_id", user.id),
          supabase.from("experiences").select("*").eq("user_id", user.id),
        ]);

        if (eduRes.data) setEduStatus(eduRes.data);
        if (subjRes.data) setSubjects(subjRes.data);
        if (skillRes.data) setSkills(skillRes.data);
        if (certRes.data) setCerts(certRes.data);
        if (expRes.data) setExps(expRes.data);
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
    const key = `${SECTIONS_CONFIG[sectionId - 1].keyPrefix}${qNum}`;

    // 1. Check if marked for review
    if (markedKeys.includes(key)) {
      return "review";
    }

    // 2. Check if answered
    let isAnswered = false;

    if (sectionId === 1) {
      // Discovery
      switch (qNum) {
        case 1: isAnswered = !!profile?.full_name; break;
        case 2: isAnswered = !!profile?.user_type; break;
        case 3: isAnswered = !!profile?.gender_identity; break;
        case 4: isAnswered = !!profile?.age_group; break;
        case 5: isAnswered = !!profile?.life_stage; break;
        case 6: isAnswered = !!profile?.academic_stream || !!profile?.active_intent; break;
        case 7: isAnswered = !!profile?.highest_education; break;
        case 8: isAnswered = !!profile?.primary_device; break;
        case 9: isAnswered = !!profile?.digital_comfort; break;
        case 10: isAnswered = !!profile?.preferred_language; break;
      }
    } else if (sectionId === 2) {
      // Performance
      switch (qNum) {
        case 1: isAnswered = !!eduStatus?.institution_name || !!eduStatus?.board_or_university_type; break;
        case 2: isAnswered = !!eduStatus?.stream || !!eduStatus?.course_program || !!eduStatus?.year_of_study; break;
        case 3: isAnswered = subjects.length > 0; break;
      }
    } else if (sectionId === 3) {
      // Psychographics (45 circles)
      // Check if they completed intent/guided onboarding steps
      const focusAreas = profile?.areas_of_focus || [];
      const learningStyle = profile?.journey_responses?.learning || [];
      
      // Let's spread the answered status dynamically:
      if (qNum <= 15) {
        // Interests/ideas: if user has any interests selected, we light up circles up to focusAreas.length
        isAnswered = focusAreas.length >= qNum;
      } else if (qNum <= 30) {
        // Strengths/challenges:
        isAnswered = focusAreas.length >= (qNum - 15);
      } else {
        // Learning style/stage:
        isAnswered = learningStyle.length > 0 || !!profile?.journey_responses?.stage;
      }
    } else if (sectionId === 4) {
      // Everything Else
      switch (qNum) {
        case 1: isAnswered = skills.length > 0; break;
        case 2: isAnswered = certs.length > 0; break;
        case 3: isAnswered = exps.length > 0; break;
        case 4: isAnswered = !!eduStatus?.looking_for_help && eduStatus.looking_for_help.length > 0; break;
        case 5: isAnswered = !!eduStatus?.curious_careers || (!!eduStatus?.career_domains && eduStatus.career_domains.length > 0); break;
        case 6: isAnswered = !!eduStatus?.prepping_for && eduStatus.prepping_for.length > 0; break;
        case 7: isAnswered = !!profile?.date_of_birth; break;
        case 8: isAnswered = !!profile?.location; break;
        case 9: isAnswered = !!profile?.weekly_hours; break;
        case 10: isAnswered = !!profile?.ai_comfort; break;
      }
    }

    return isAnswered ? "answered" : "unanswered";
  };

  // Circle click handler to navigate to corresponding screen/step
  const handleCircleClick = (sectionId: number, qNum: number) => {
    if (sectionId === 1) {
      // Discovery questions map to JourneyDiscovery steps
      // Map qNum (1-10) to discovery steps:
      const stepIndex = Math.min(qNum - 1, 14);
      navigate("/onboarding/journey", { state: { step: stepIndex } });
    } else if (sectionId === 2) {
      // Performance maps to EducationalStatus section 0, 1, 2
      const secIndex = qNum - 1;
      navigate("/onboarding/educational-status", { state: { section: secIndex } });
    } else if (sectionId === 3) {
      // Psychographics maps to GuidedOnboarding
      navigate("/onboarding/intent");
    } else if (sectionId === 4) {
      // Everything Else maps to EducationalStatus sections 3-7
      let secIndex = 3;
      if (qNum === 1) secIndex = 3; // Skills
      else if (qNum === 2) secIndex = 4; // Certifications
      else if (qNum === 3) secIndex = 5; // Experiences
      else if (qNum === 4) secIndex = 6; // Goals
      else if (qNum === 5) secIndex = 7; // Future Interests
      else secIndex = 6; // default fallback

      navigate("/onboarding/educational-status", { state: { section: secIndex } });
    }
  };

  // Determine button target dynamically
  const getNextStep = () => {
    // Check which sections are open and return the next logical action
    if (expandedSections[1]) return { label: "MOVE ONTO SECTION 2", id: 2 };
    if (expandedSections[2]) return { label: "MOVE ONTO SECTION 3", id: 3 };
    if (expandedSections[3]) return { label: "MOVE ONTO SECTION 4", id: 4 };
    return { label: "CONTINUE TO CONSENT", id: 5 };
  };

  const handleNextAction = () => {
    const next = getNextStep();
    if (next.id <= 4) {
      // Expand next section and collapse others
      setExpandedSections({
        1: next.id === 1,
        2: next.id === 2,
        3: next.id === 3,
        4: next.id === 4,
      });
    } else {
      // Navigate to consent page
      navigate("/onboarding/consent");
    }
  };

  const handleBack = () => {
    const fromPath = (location.state as { from?: string })?.from;
    if (fromPath) {
      navigate(fromPath, { state: location.state });
    } else {
      navigate(-1);
    }
  };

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
