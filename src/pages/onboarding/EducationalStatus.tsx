import { useState, useEffect } from "react";
import { useAutoDraft, readAutoDraft } from "@/hooks/useAutoDraft";

import { useNavigate, useLocation, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  ArrowRight, ArrowLeft, GraduationCap, Building2, BookOpen, Layers,
  Sparkles, Trophy, Users, Target, Compass, Plus, X, CheckCircle2,
  ChevronLeft, Clock, Contact, Heart, Brain, Briefcase, PenTool, ChevronDown, Gift
} from "lucide-react";
import OnboardingProgressBar from "@/components/onboarding/OnboardingProgressBar";
import OnboardingRewardBanner from "@/components/onboarding/OnboardingRewardBanner";
import educationStatusIntroImg from "@/assets/education_status_intro.png";
import everythingElseIntroImg from "@/assets/everything_else_intro.png";

// ─── Option lists ────────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: "school_1_10", label: "School Student (Class 1–10)" },
  { value: "class_11", label: "Class 11" },
  { value: "class_12", label: "Class 12" },
  { value: "diploma", label: "Diploma Student" },
  { value: "undergraduate", label: "Undergraduate Student" },
  { value: "other", label: "Other" },
];
const SCHOOL_BOARDS = ["CBSE", "ICSE", "State Board", "IB", "Cambridge"];
const COLLEGE_TYPES = ["Government", "Private", "Autonomous", "Deemed University", "Other"];
const STREAMS = ["Science", "Commerce", "Arts/Humanities", "Other"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"];
const CONFIDENCE = ["beginner", "intermediate", "advanced"] as const;
const ACTIVITY_OPTIONS = [
  "Hackathons", "Olympiads", "Competitions", "Debates", "Sports",
  "Cultural Activities", "Student Clubs", "Volunteering", "NCC", "NSS", "Other", "None",
];
const PREP_OPTIONS = [
  "School Exams", "Board Exams", "JEE", "NEET", "CUET", "CLAT",
  "CA Foundation", "CAT", "GATE", "Government Exams", "Other", "Not Preparing",
];
const HELP_OPTIONS = [
  "Career Discovery", "Career Switching Guidance", "College Selection",
  "Higher Studies Planning", "Skill Development", "Internship Guidance",
  "Project Recommendations", "Resume Building", "Scholarship Opportunities",
  "Exam Planning", "Networking Opportunities",
];
const DOMAIN_OPTIONS = [
  "Software Engineering", "AI/ML", "Data Science", "Finance", "Marketing",
  "Design", "Law", "Medicine", "Psychology", "Entrepreneurship", "Civil Services",
  "Education", "Media & Creative", "Sports", "Sustainability", "Public Policy",
];

// 17 industry sectors mapped 1:1 to the career_intel_* tables in the DB.
const SECTOR_OPTIONS: { slug: string; label: string }[] = [
  { slug: "agri_env_natural_resources", label: "Agriculture, Environment & Natural Resources" },
  { slug: "education", label: "Education" },
  { slug: "energy_utilities", label: "Energy & Utilities" },
  { slug: "financial_services", label: "Financial Services" },
  { slug: "govt_public_sector", label: "Government & Public Sector" },
  { slug: "healthcare_life_sciences", label: "Healthcare & Life Sciences" },
  { slug: "hospitality_tourism_travel", label: "Hospitality, Tourism & Travel" },
  { slug: "legal_prof_services", label: "Legal & Professional Services" },
  { slug: "manufacturing_engineering", label: "Manufacturing & Engineering" },
  { slug: "media_ent_creative", label: "Media, Entertainment & Creative" },
  { slug: "ngo_development", label: "NGO & Social Development" },
  { slug: "real_estate_construction", label: "Real Estate & Construction" },
  { slug: "retail_consumer_goods", label: "Retail & Consumer Goods" },
  { slug: "sports", label: "Sports" },
  { slug: "tech_it", label: "Technology & IT" },
  { slug: "telecommunications", label: "Telecommunications" },
  { slug: "transport_logistics", label: "Transport & Logistics" },
];

interface SkillItem { name: string; confidence: typeof CONFIDENCE[number] | "" }
interface CertItem { course_name: string; platform: string; completion_year: string }
interface ProjectItem { project_name: string; description: string; skills_used: string; link: string }
interface ActivityItem { activity_type: string; title: string; role: string; year: string; achievement: string }
interface LeadItem { position_title: string; organization: string; duration: string; description: string }
interface CustomExperienceItem {
  title: string;
  category: string;
  domain: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface CertCourseItem {
  title: string;
  category: string;
  domain: string;
  startDate: string;
  endDate: string;
  learnings: string;
}

interface SubjectEntry { name: string; gradeType: string; score: string }

const SUBJECT_NAMES = [
  "Mathematics", "Science", "Social Science", "English", "Hindi",
  "Physics", "Chemistry", "Biology", "History", "Geography",
  "Political Science", "Economics", "Business Studies", "Accountancy",
  "Computer Science", "Information Technology", "Physical Education",
  "Art & Craft", "Music", "Sanskrit", "French", "German", "Other"
];

const GRADE_TYPES = ["GPA", "Percentage", "CGPA", "Grade (A/B/C/D)", "Marks"];

// ─── Reusable bits ───────────────────────────────────────────────────────
const Chip = ({ active, onClick, children }: any) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3.5 py-2 rounded-full border-2 text-sm font-body transition-all ${
      active
        ? "bg-primary/10 border-primary text-foreground font-semibold"
        : "bg-card border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
    }`}
  >
    {active && <CheckCircle2 size={13} className="inline mr-1 text-primary" />}
    {children}
  </button>
);

const SectionHeader = ({ icon: Icon, title, subtitle }: any) => (
  <div className="text-center space-y-3">
    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10">
      <Icon size={22} className="text-primary" />
    </div>
    <div>
      <h1 className="onboarding-step-heading text-primary">{title}</h1>
      {subtitle && <p className="text-sm text-muted-foreground font-body mt-1">{subtitle}</p>}
    </div>
  </div>
);

const SECTION_LABELS = [
  "Academic Status", "Stream / Course", "Subjects", "Skills",
  "Certifications", "Experiences", "Goals",
];

// ─── Main component ──────────────────────────────────────────────────────
// Onboarding Educational Status flow
const EducationalStatus = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const { sectionName } = useParams<{ sectionName?: string }>();
  const activeStep = sectionName || "intro";

  const showIntro = activeStep === "intro";
  const showMissedSubjects = activeStep === "missed-subjects";
  const showFavSubjects = activeStep === "favorite-subjects";
  const showSkillsIntro = activeStep === "skills-intro";
  const showExperienceIntro = activeStep === "experience-intro";

  let section = 0;
  if (activeStep === "status") section = 0;
  else if (activeStep === "stream") section = 1;
  else if (activeStep === "subjects" || activeStep === "missed-subjects" || activeStep === "favorite-subjects") section = 2;
  else if (activeStep === "skills-intro" || activeStep === "experience-intro" || activeStep === "skills") section = 3;
  else if (activeStep === "certifications") section = 4;
  else if (activeStep === "experience") section = 5;
  else if (activeStep === "help-needed") section = 6;

  const [skippedExperiences, setSkippedExperiences] = useState(false);
  const [customExperiences, setCustomExperiences] = useState<CustomExperienceItem[]>([
    { title: "", category: "", domain: "", startDate: "", endDate: "", description: "" }
  ]);
  const [certCourses, setCertCourses] = useState<CertCourseItem[]>([
    { title: "", category: "", domain: "", startDate: "", endDate: "", learnings: "" }
  ]);
  const [submitting, setSubmitting] = useState(false);

  const [markedKeys, setMarkedKeys] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("myraaha_onboarding_marked") || "[]");
    } catch {
      return [];
    }
  });

  const getCurrentQuestionKey = () => {
    if (section === 0) return "performance-q1";
    if (section === 1) return "performance-q2";
    if (section === 2) return "performance-q3";
    if (section === 3) return "everything-q1";
    if (section === 4) return "everything-q2";
    if (section === 5) return "everything-q3";
    if (section === 6) return "everything-q4";
    if (section === 7) return "everything-q5";
    return "";
  };

  const handleMarkForReview = async () => {
    const key = getCurrentQuestionKey();
    if (!key) return;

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

    // Persist to backend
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
              section_id: sectionMatch ? (sectionMap[sectionMatch[1]] ?? 0) : 0,
              question_number: sectionMatch ? parseInt(sectionMatch[2], 10) : null,
            }, { onConflict: "user_id,question_key" });
        }
      } catch (e) {
        console.error("Failed to sync review mark", e);
      }
    }
  };

  // 1. Status
  const [status, setStatus] = useState("");
  const [institution, setInstitution] = useState("");
  const [boardType, setBoardType] = useState("");
  const [statusOpen, setStatusOpen] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const [streamOpen, setStreamOpen] = useState(false);
  const [yearOpen, setYearOpen] = useState(false);
  const [openSkillIndex, setOpenSkillIndex] = useState<number | null>(null);
  // 2. Stream / course
  const [stream, setStream] = useState("");
  const [course, setCourse] = useState("");
  const [year, setYear] = useState("");
  // 3. Subjects — new structured state (name + gradeType + score)
  const [subjectEntries, setSubjectEntries] = useState<SubjectEntry[]>([
    { name: "", gradeType: "", score: "" }
  ]);
  // Missed subjects state
  const [missedSubjectEntries, setMissedSubjectEntries] = useState<string[]>([""]);
  const [favSubjects, setFavSubjects] = useState<string[]>([""]);
  const [hardSubjects] = useState<string[]>([]);

  // 4. Skills
  const [skills, setSkills] = useState<SkillItem[]>([{ name: "", confidence: "intermediate" }]);
  // 5. Certifications
  const [hasCerts, setHasCerts] = useState<boolean | null>(null);
  const [certs, setCerts] = useState<CertItem[]>([{ course_name: "", platform: "", completion_year: "" }]);
  // 6. Projects
  const [hasProjects, setHasProjects] = useState<boolean | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([{ project_name: "", description: "", skills_used: "", link: "" }]);
  // 7. Activities
  const [activityTypes, setActivityTypes] = useState<string[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([{ activity_type: "", title: "", role: "", year: "", achievement: "" }]);
  // 8. Leadership
  const [hasLead, setHasLead] = useState<boolean | null>(null);
  const [leads, setLeads] = useState<LeadItem[]>([{ position_title: "", organization: "", duration: "", description: "" }]);
  // 9. Goals
  const [preparing, setPreparing] = useState<string[]>([]);
  const [helpWith, setHelpWith] = useState<string[]>([]);
  // 10. Future interests
  const [domains, setDomains] = useState<string[]>([]);
  const [sectors, setSectors] = useState<string[]>([]);
  const [curious, setCurious] = useState("");
  // Subjects screen: which inline dropdown is open (e.g. "0-name", "1-grade")
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // Real-time autosave of in-progress form state (survives reload / device switch)
  useAutoDraft("onboarding:education", {
    activeStep,
    status, institution, boardType, stream, course, year,
    subjectEntries, missedSubjectEntries, favSubjects,
    skills, hasCerts, certs, hasProjects, projects,
    activityTypes, activities, hasLead, leads,
    preparing, helpWith, domains, sectors, curious,
  });

  // Rehydrate from local draft on first mount (before backend hydration lands)
  useEffect(() => {
    const d = readAutoDraft<any>("onboarding:education");
    if (!d || Object.keys(d).length === 0) return;
    if (d.status && !status) setStatus(d.status);
    if (d.institution && !institution) setInstitution(d.institution);
    if (d.boardType && !boardType) setBoardType(d.boardType);
    if (d.stream && !stream) setStream(d.stream);
    if (d.course && !course) setCourse(d.course);
    if (d.year && !year) setYear(d.year);
    if (Array.isArray(d.subjectEntries) && d.subjectEntries.length && !subjectEntries[0].name) setSubjectEntries(d.subjectEntries);
    if (Array.isArray(d.missedSubjectEntries) && d.missedSubjectEntries.length && !missedSubjectEntries[0]) setMissedSubjectEntries(d.missedSubjectEntries);
    if (Array.isArray(d.favSubjects) && d.favSubjects.length && !favSubjects[0]) setFavSubjects(d.favSubjects);
    if (Array.isArray(d.skills) && d.skills.length && !skills[0].name) setSkills(d.skills);
    if (typeof d.hasCerts === "boolean" && hasCerts === null) setHasCerts(d.hasCerts);
    if (Array.isArray(d.certs) && d.certs.length && !certs[0].course_name) setCerts(d.certs);
    if (typeof d.hasProjects === "boolean" && hasProjects === null) setHasProjects(d.hasProjects);
    if (Array.isArray(d.projects) && d.projects.length && !projects[0].project_name) setProjects(d.projects);
    if (Array.isArray(d.activityTypes) && d.activityTypes.length && !activityTypes.length) setActivityTypes(d.activityTypes);
    if (Array.isArray(d.activities) && d.activities.length && !activities[0].title) setActivities(d.activities);
    if (typeof d.hasLead === "boolean" && hasLead === null) setHasLead(d.hasLead);
    if (Array.isArray(d.leads) && d.leads.length && !leads[0].position_title) setLeads(d.leads);
    if (Array.isArray(d.preparing) && d.preparing.length && !preparing.length) setPreparing(d.preparing);
    if (Array.isArray(d.helpWith) && d.helpWith.length && !helpWith.length) setHelpWith(d.helpWith);
    if (Array.isArray(d.domains) && d.domains.length && !domains.length) setDomains(d.domains);
    if (Array.isArray(d.sectors) && d.sectors.length && !sectors.length) setSectors(d.sectors);
    if (d.curious && !curious) setCurious(d.curious);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);



  // Hydrate all education status, subjects, skills, certs, experiences, missed/fav subjects and review marks from backend
  useEffect(() => {
    if (!user || user.id === "00000000-0000-0000-0000-000000000000") return;
    (async () => {
      try {
        const [
          eduStatusRes,
          subjectsRes,
          skillsRes,
          certsRes,
          projectsRes,
          activitiesRes,
          leadershipRes,
          missedRes,
          favRes,
          marksRes
        ] = await Promise.all([
          (supabase as any).from("user_education_status").select("*").eq("user_id", user.id).maybeSingle(),
          (supabase as any).from("user_subjects").select("*").eq("user_id", user.id),
          (supabase as any).from("user_skills_profile").select("*").eq("user_id", user.id),
          (supabase as any).from("user_certifications").select("*").eq("user_id", user.id),
          (supabase as any).from("user_projects_profile").select("*").eq("user_id", user.id),
          (supabase as any).from("user_activities").select("*").eq("user_id", user.id),
          (supabase as any).from("user_leadership").select("*").eq("user_id", user.id),
          (supabase as any).from("user_missed_subjects").select("subject_name,position").eq("user_id", user.id).order("position", { ascending: true }),
          (supabase as any).from("user_favorite_subjects").select("subject_name,position").eq("user_id", user.id).order("position", { ascending: true }),
          (supabase as any).from("user_onboarding_review_marks").select("question_key").eq("user_id", user.id),
        ]);

        if (eduStatusRes.data) {
          const d = eduStatusRes.data;
          if (d.educational_status) setStatus(d.educational_status);
          if (d.institution_name) setInstitution(d.institution_name);
          if (d.board_or_university_type) setBoardType(d.board_or_university_type);
          if (d.stream) setStream(d.stream);
          if (d.course_program) setCourse(d.course_program);
          if (d.year_of_study) setYear(d.year_of_study);
          if (d.prepping_for) setPreparing(d.prepping_for);
          if (d.looking_for_help) setHelpWith(d.looking_for_help);
          if (d.career_domains) setDomains(d.career_domains);
          if (d.curious_careers) setCurious(d.curious_careers);
        }

        if (subjectsRes.data?.length) {
          const loaded = subjectsRes.data
            .filter((r: any) => r.relation === "current")
            .map((r: any) => {
              const parts = r.subject_name.split("|");
              return {
                name: parts[0] || "",
                gradeType: parts[1] || "",
                score: parts[2] || ""
              };
            });
          if (loaded.length) setSubjectEntries(loaded);
        }

        if (skillsRes.data?.length) {
          setSkills(skillsRes.data.map((r: any) => ({
            name: r.skill_name || "",
            confidence: r.confidence || ""
          })));
        }

        if (certsRes.data?.length) {
          setCertCourses(certsRes.data.map((r: any) => ({
            title: r.course_name || "",
            category: "Certification / Course",
            domain: r.platform || "",
            startDate: "",
            endDate: r.completion_year ? `01/12/${r.completion_year}` : "",
            learnings: ""
          })));
        }

        const loadedProjects = projectsRes.data?.map((r: any) => ({
          title: r.project_name || "",
          category: "Project",
          domain: "",
          startDate: "",
          endDate: "",
          description: r.description || ""
        })) || [];

        const loadedActivities = activitiesRes.data?.map((r: any) => ({
          title: r.title || "",
          category: "Activity / Exposure",
          domain: r.activity_type || "",
          startDate: "",
          endDate: r.year ? `01/12/${r.year}` : "",
          description: r.role || ""
        })) || [];

        const loadedLeadership = leadershipRes.data?.map((r: any) => ({
          title: r.position_title || "",
          category: "Leadership",
          domain: r.organization || "",
          startDate: r.duration?.split(" - ")[0] || "",
          endDate: r.duration?.split(" - ")[1] || "",
          description: r.description || ""
        })) || [];

        const combinedExp = [...loadedProjects, ...loadedActivities, ...loadedLeadership];
        if (combinedExp.length) {
          setCustomExperiences(combinedExp);
        }

        if (missedRes.data?.length) setMissedSubjectEntries(missedRes.data.map((r: any) => r.subject_name));
        if (favRes.data?.length) setFavSubjects(favRes.data.map((r: any) => r.subject_name));
        if (marksRes.data?.length) {
          const dbKeys = marksRes.data.map((r: any) => r.question_key);
          const localKeys = JSON.parse(localStorage.getItem("myraaha_onboarding_marked") || "[]");
          const merged = Array.from(new Set([...localKeys, ...dbKeys]));
          setMarkedKeys(merged);
          localStorage.setItem("myraaha_onboarding_marked", JSON.stringify(merged));
        }
      } catch (e) {
        console.error("Failed to hydrate onboarding data", e);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const total = SECTION_LABELS.length;
  const progressPct = 55 + Math.round((section / total) * 30);

  const toggleArr = (arr: string[], v: string, setter: (a: string[]) => void) => {
    setter(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);
  };

  // Conditional content per section
  const showStream = status === "class_11" || status === "class_12";
  const showCourseYear = status === "undergraduate" || status === "diploma";

  // Validation per section
  const canNext = () => {
    if (activeStep === "intro" || activeStep === "skills-intro" || activeStep === "experience-intro") return true;
    switch (section) {
      case 0: return !!status && institution.trim().length > 0;
      case 1:
        if (showStream) return !!stream;
        if (showCourseYear) return course.trim().length > 0 && !!year;
        return true;
      case 2:
        // "missed-subjects" and "favorite-subjects" are optional — always allow Continue.
        if (activeStep === "missed-subjects" || activeStep === "favorite-subjects") return true;
        return subjectEntries.some(s => s.name.trim());
      case 3: return skills.some(s => s.name.trim());
      case 4: return certCourses.some(c => c.title.trim());
      case 5: return customExperiences.some(e => e.title.trim());
      case 6: return helpWith.length > 0;
      case 7: return domains.length > 0 && sectors.length > 0;
      default: return true;
    }
  };

  const saveStepData = async (step: string) => {
    if (!user || user.id === "00000000-0000-0000-0000-000000000000") return;
    try {
      if (step === "status" || step === "stream") {
        await (supabase as any).from("user_education_status").upsert({
          user_id: user.id,
          educational_status: status,
          institution_name: institution.trim() || null,
          board_or_university_type: boardType || null,
          stream: showStream ? stream : null,
          course_program: showCourseYear ? course.trim() : null,
          year_of_study: showCourseYear ? year : null,
        }, { onConflict: "user_id" });
      } 
      else if (step === "subjects") {
        await (supabase as any).from("user_subjects").delete().eq("user_id", user.id);
        const subjectRows = [
          ...subjectEntries.filter(s => s.name.trim()).map(s => ({
            user_id: user.id,
            subject_name: `${s.name.trim()}|${s.gradeType}|${s.score.trim()}`,
            relation: "current",
          })),
          ...hardSubjects.map(s => ({ user_id: user.id, subject_name: s, relation: "difficult" })),
        ];
        if (subjectRows.length) await (supabase as any).from("user_subjects").insert(subjectRows);
      } 
      else if (step === "missed-subjects") {
        await (supabase as any).from("user_missed_subjects").delete().eq("user_id", user.id);
        const missedRows = missedSubjectEntries
          .map((s, i) => ({ raw: s.trim(), position: i }))
          .filter(x => x.raw.length > 0)
          .map(x => ({ user_id: user.id, subject_name: x.raw, position: x.position }));
        if (missedRows.length) await (supabase as any).from("user_missed_subjects").insert(missedRows);
      } 
      else if (step === "favorite-subjects") {
        await (supabase as any).from("user_favorite_subjects").delete().eq("user_id", user.id);
        const favRows = favSubjects
          .map((s, i) => ({ raw: s.trim(), position: i }))
          .filter(x => x.raw.length > 0)
          .map(x => ({ user_id: user.id, subject_name: x.raw, position: x.position }));
        if (favRows.length) await (supabase as any).from("user_favorite_subjects").insert(favRows);
      } 
      else if (step === "skills") {
        await (supabase as any).from("user_skills_profile").delete().eq("user_id", user.id);
        const skillRows = skills.filter(s => s.name.trim()).map(s => ({
          user_id: user.id, skill_name: s.name.trim(), confidence: s.confidence || "intermediate",
        }));
        if (skillRows.length) await (supabase as any).from("user_skills_profile").insert(skillRows);
      } 
      else if (step === "certifications") {
        await (supabase as any).from("user_certifications").delete().eq("user_id", user.id);
        const certRows = certCourses
          .filter(c => c.title.trim())
          .map(c => ({
            user_id: user.id,
            course_name: c.title.trim(),
            platform: c.domain || null,
            completion_year: c.endDate.split("/").pop() || null,
          }));
        if (certRows.length) await (supabase as any).from("user_certifications").insert(certRows);
      } 
      else if (step === "experience") {
        // Projects
        await (supabase as any).from("user_projects_profile").delete().eq("user_id", user.id);
        const projectRows = customExperiences
          .filter(e => e.category === "Project" && e.title.trim())
          .map(e => ({
            user_id: user.id,
            project_name: e.title.trim(),
            description: e.description.trim() || null,
            skills_used: [],
            link: null,
          }));
        if (projectRows.length) await (supabase as any).from("user_projects_profile").insert(projectRows);

        // Activities
        await (supabase as any).from("user_activities").delete().eq("user_id", user.id);
        const actRows = customExperiences
          .filter(e => e.category === "Activity / Exposure" && e.title.trim())
          .map(e => ({
            user_id: user.id,
            activity_type: e.domain || "Other",
            title: e.title.trim(),
            role: e.description.trim() || null,
            year: e.endDate.split("/").pop() || null,
            achievement: null,
          }));
        if (actRows.length) await (supabase as any).from("user_activities").insert(actRows);

        // Leadership
        await (supabase as any).from("user_leadership").delete().eq("user_id", user.id);
        const leadRows = customExperiences
          .filter(e => e.category === "Leadership" && e.title.trim())
          .map(e => ({
            user_id: user.id,
            position_title: e.title.trim(),
            organization: e.domain || null,
            duration: `${e.startDate} - ${e.endDate}`,
            description: e.description.trim() || null,
          }));
        if (leadRows.length) await (supabase as any).from("user_leadership").insert(leadRows);

        // Generic experiences
        const certExperiences = certCourses
          .filter(c => c.title.trim())
          .map(c => ({
            user_id: user.id,
            title: c.title.trim(),
            organization: c.domain || "Other",
            experience_type: "education",
            description: c.learnings?.trim() || null,
          }));
        const expExperiences = customExperiences
          .filter(e => e.title.trim())
          .map(e => {
            let type = "work";
            if (e.category === "Certification / Course") type = "education";
            else if (e.category === "Project") type = "project";
            else if (e.category === "Activity / Exposure") type = "volunteer";
            else if (e.category === "Leadership") type = "volunteer";
            else if (e.category === "Job / Internship") type = "work";
            return {
              user_id: user.id,
              title: e.title.trim(),
              organization: e.domain || "Other",
              experience_type: type,
              description: e.description.trim() || null,
            };
          });
        await (supabase as any).from("experiences").delete().eq("user_id", user.id);
        const genericRows = [...certExperiences, ...expExperiences];
        if (genericRows.length) await (supabase as any).from("experiences").insert(genericRows);
      } 
      else if (step === "help-needed") {
        await (supabase as any).from("user_education_status").upsert({
          user_id: user.id,
          educational_status: status,
          prepping_for: preparing,
          looking_for_help: helpWith,
        }, { onConflict: "user_id" });
      }
    } catch (err) {
      console.error("Failed to save step progress", err);
    }
  };

  const goNext = async () => {
    if (!canNext()) return;

    await saveStepData(activeStep);

    if (activeStep === "intro") {
      navigate("/onboarding/education/status");
    } else if (activeStep === "status") {
      const isCollege = status === "undergraduate" || status === "diploma";
      const isSchoolHigherEd = status === "class_11" || status === "class_12";
      if (isSchoolHigherEd) {
        navigate("/onboarding/education/subjects");
      } else if (isCollege) {
        navigate("/onboarding/education/stream");
      } else {
        navigate("/onboarding/education/skills-intro");
      }
    } else if (activeStep === "stream") {
      navigate("/onboarding/education/subjects");
    } else if (activeStep === "subjects") {
      navigate("/onboarding/education/missed-subjects");
    } else if (activeStep === "missed-subjects") {
      navigate("/onboarding/education/favorite-subjects");
    } else if (activeStep === "favorite-subjects") {
      navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: "favorite-subjects" } });
    } else if (activeStep === "skills-intro") {
      navigate("/onboarding/education/experience-intro");
    } else if (activeStep === "experience-intro") {
      setSkippedExperiences(false);
      navigate("/onboarding/education/skills");
    } else if (activeStep === "skills") {
      navigate("/onboarding/education/certifications");
    } else if (activeStep === "certifications") {
      navigate("/onboarding/education/experience");
    } else if (activeStep === "experience") {
      navigate("/onboarding/education/help-needed");
    } else if (activeStep === "help-needed") {
      handleFinish();
    }
  };

  const goBack = async () => {
    await saveStepData(activeStep);

    if (activeStep === "intro") {
      navigate("/onboarding/demographics/weekly-hours");
    } else if (activeStep === "status") {
      navigate("/onboarding/education/intro");
    } else if (activeStep === "stream") {
      navigate("/onboarding/education/status");
    } else if (activeStep === "subjects") {
      const isSchoolHigherEd = status === "class_11" || status === "class_12";
      if (isSchoolHigherEd) {
        navigate("/onboarding/education/status");
      } else {
        navigate("/onboarding/education/stream");
      }
    } else if (activeStep === "missed-subjects") {
      navigate("/onboarding/education/subjects");
    } else if (activeStep === "favorite-subjects") {
      navigate("/onboarding/education/missed-subjects");
    } else if (activeStep === "skills-intro") {
      const isHigherEd = status === "class_11" || status === "class_12" || status === "undergraduate" || status === "diploma";
      if (!isHigherEd) {
        navigate("/onboarding/education/status");
      } else {
        navigate("/onboarding/education/favorite-subjects");
      }
    } else if (activeStep === "experience-intro") {
      navigate("/onboarding/education/skills-intro");
    } else if (activeStep === "skills") {
      navigate("/onboarding/education/experience-intro");
    } else if (activeStep === "certifications") {
      navigate("/onboarding/education/skills");
    } else if (activeStep === "experience") {
      navigate("/onboarding/education/certifications");
    } else if (activeStep === "help-needed") {
      if (skippedExperiences) {
        navigate("/onboarding/education/experience-intro");
      } else {
        navigate("/onboarding/education/experience");
      }
    }
  };

  const handleFinish = async () => {
    if (!user || submitting) return;
    setSubmitting(true);
    try {
      // Main row (upsert)
      await (supabase as any).from("user_education_status").upsert({
        user_id: user.id,
        educational_status: status,
        institution_name: institution.trim() || null,
        board_or_university_type: boardType || null,
        stream: showStream ? stream : null,
        course_program: showCourseYear ? course.trim() : null,
        year_of_study: showCourseYear ? year : null,
        prepping_for: preparing,
        looking_for_help: helpWith,
        career_domains: domains,
        curious_careers: curious.trim() || null,
      }, { onConflict: "user_id" });

      // Current subjects only (missed/fav now live in dedicated tables)
      await (supabase as any).from("user_subjects").delete().eq("user_id", user.id);
      const subjectRows = [
        ...subjectEntries.filter(s => s.name.trim()).map(s => ({
          user_id: user.id,
          subject_name: `${s.name.trim()}|${s.gradeType}|${s.score.trim()}`,
          relation: "current",
        })),
        ...hardSubjects.map(s => ({ user_id: user.id, subject_name: s, relation: "difficult" })),
      ];
      if (subjectRows.length) await (supabase as any).from("user_subjects").insert(subjectRows);

      // Missed subjects — dedicated table
      await (supabase as any).from("user_missed_subjects").delete().eq("user_id", user.id);
      const missedRows = missedSubjectEntries
        .map((s, i) => ({ raw: s.trim(), position: i }))
        .filter(x => x.raw.length > 0)
        .map(x => ({ user_id: user.id, subject_name: x.raw, position: x.position }));
      if (missedRows.length) await (supabase as any).from("user_missed_subjects").insert(missedRows);

      // Favorite subjects — dedicated table
      await (supabase as any).from("user_favorite_subjects").delete().eq("user_id", user.id);
      const favRows = favSubjects
        .map((s, i) => ({ raw: s.trim(), position: i }))
        .filter(x => x.raw.length > 0)
        .map(x => ({ user_id: user.id, subject_name: x.raw, position: x.position }));
      if (favRows.length) await (supabase as any).from("user_favorite_subjects").insert(favRows);


      // Skills
      await (supabase as any).from("user_skills_profile").delete().eq("user_id", user.id);
      const skillRows = skills.filter(s => s.name.trim()).map(s => ({
        user_id: user.id, skill_name: s.name.trim(), confidence: s.confidence || null,
      }));
      if (skillRows.length) await (supabase as any).from("user_skills_profile").insert(skillRows);

      // Certifications
      await (supabase as any).from("user_certifications").delete().eq("user_id", user.id);
      const certRows = certCourses
        .filter(c => c.title.trim())
        .map(c => ({
          user_id: user.id,
          course_name: c.title.trim(),
          platform: c.domain || null,
          completion_year: c.endDate.split("/").pop() || null,
        }));
      if (certRows.length) await (supabase as any).from("user_certifications").insert(certRows);

      // Projects
      await (supabase as any).from("user_projects_profile").delete().eq("user_id", user.id);
      const projectRows = customExperiences
        .filter(e => e.category === "Project" && e.title.trim())
        .map(e => ({
          user_id: user.id,
          project_name: e.title.trim(),
          description: e.description.trim() || null,
          skills_used: [],
          link: null,
        }));
      if (projectRows.length) await (supabase as any).from("user_projects_profile").insert(projectRows);

      // Activities
      await (supabase as any).from("user_activities").delete().eq("user_id", user.id);
      const actRows = customExperiences
        .filter(e => e.category === "Activity / Exposure" && e.title.trim())
        .map(e => ({
          user_id: user.id,
          activity_type: e.domain || "Other",
          title: e.title.trim(),
          role: e.description.trim() || null,
          year: e.endDate.split("/").pop() || null,
          achievement: null,
        }));
      if (actRows.length) await (supabase as any).from("user_activities").insert(actRows);

      // Leadership
      await (supabase as any).from("user_leadership").delete().eq("user_id", user.id);
      const leadRows = customExperiences
        .filter(e => e.category === "Leadership" && e.title.trim())
        .map(e => ({
          user_id: user.id,
          position_title: e.title.trim(),
          organization: e.domain || null,
          duration: `${e.startDate} - ${e.endDate}`,
          description: e.description.trim() || null,
        }));
      if (leadRows.length) await (supabase as any).from("user_leadership").insert(leadRows);

      // Generic Experiences table (highly recommended for LivingResume integration)
      try {
        await (supabase as any).from("experiences").delete().eq("user_id", user.id);
        const certExperiences = certCourses
          .filter(c => c.title.trim())
          .map(c => ({
            user_id: user.id,
            title: c.title.trim(),
            organization: c.domain || "Other",
            experience_type: "education",
            description: c.learnings.trim() || null,
          }));

        const expExperiences = customExperiences
          .filter(e => e.title.trim())
          .map(e => {
            let type = "work";
            if (e.category === "Certification / Course") type = "education";
            else if (e.category === "Project") type = "project";
            else if (e.category === "Activity / Exposure") type = "volunteer";
            else if (e.category === "Leadership") type = "volunteer";
            else if (e.category === "Job / Internship") type = "work";

            return {
              user_id: user.id,
              title: e.title.trim(),
              organization: e.domain || "Other",
              experience_type: type,
              description: e.description.trim() || null,
            };
          });

        const genericRows = [...certExperiences, ...expExperiences];
        if (genericRows.length) await (supabase as any).from("experiences").insert(genericRows);
      } catch (err) {
        console.warn("Experiences general table save skipped or failed", err);
      }

      // Mirror highest_education on profile for the Roadmap builder
      const highest =
        status === "undergraduate" ? "undergraduate" :
        status === "class_12" ? "class_11_12" :
        status === "class_11" ? "class_11_12" :
        status === "diploma" ? "diploma" :
        status === "school_1_10" ? "class_9_10" : null;

      await updateProfile({
        ...(highest ? { highest_education: highest } as any : {}),
        onboarding_status: "consent" as any,
      } as any);

      // Sectors of curiosity — wipe + insert, then trigger personalization
      try {
        await (supabase as any).from("user_onboarding_sectors").delete().eq("user_id", user.id);
        if (sectors.length) {
          await (supabase as any).from("user_onboarding_sectors").insert(
            sectors.map((slug, i) => ({ user_id: user.id, sector_slug: slug, rank: i + 1 }))
          );
        }
        const { runUserPersonalization } = await import("@/lib/personalizationPipeline");
        runUserPersonalization(user.id).catch(() => {});
      } catch (e) {
        console.warn("Sector save failed", e);
      }

      toast.success("Your education profile is saved 🎓");
      navigate("/onboarding/preview");
    } catch (e: any) {
      console.error(e);
      toast.error("Couldn't save — please try again");
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────────────────
  if (showIntro) {
    return (
      <div className="min-h-[100dvh] w-full bg-white text-gray-900 flex flex-col justify-between overflow-x-hidden font-poppins">
        {/* Top Header / Back Navigation */}
        <header className="p-5 md:p-8 flex items-center justify-between z-10 w-full shrink-0">
          <button
            onClick={goBack}
            className="text-gray-800 hover:text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-all duration-200 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-gray-200"
            aria-label="Back"
          >
            <ChevronLeft size={24} className="stroke-[2.5]" />
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col justify-center px-6 py-2 md:py-6 z-10 max-w-6xl w-full mx-auto my-auto">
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
                  src={educationStatusIntroImg}
                  alt="Education Status Illustration"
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
                <p className="text-xs font-semibold tracking-wider text-gray-500 uppercase flex items-center gap-1.5 font-poppins">
                  SECTION 2 <span className="font-normal text-gray-400">OF</span> 3 
                  <span className="text-gray-300">|</span> 
                  <span className="text-gray-500 tracking-widest">EDUCATIONAL STATUS</span>
                </p>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-gray-900 leading-tight font-poppins">
                  Your subjects, and what actually pulls you
                </h1>
                <p className="text-gray-600 text-sm sm:text-base md:text-lg leading-relaxed font-normal font-poppins">
                  This is where your map starts bending toward real options, not generic ones.
                </p>
              </motion.div>

              {/* Information Cards Stack */}
              <div className="space-y-4 w-full">
                {/* Card 1: What will you do? */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="w-full bg-[#f1f1f1]/70 border border-[#e5e5e5] rounded-3xl p-5 flex items-start gap-4 text-left"
                >
                  <div className="p-1 text-gray-800 shrink-0">
                    <Clock size={24} className="stroke-[1.75]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-gray-600 font-medium text-xs uppercase tracking-wider font-poppins">
                      What will you do?
                    </h3>
                    <p className="text-gray-800 font-semibold italic text-sm leading-relaxed font-poppins">
                      Rate your subjects and flag your favourites. About 3 minutes.
                    </p>
                  </div>
                </motion.div>

                {/* Card 2: What will you unlock? */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="w-full bg-gradient-to-r from-[#7c3aed] to-[#5500cb] text-white rounded-3xl p-5 flex items-start gap-4 shadow-md shadow-purple-900/10 text-left"
                >
                  <div className="p-1 text-white shrink-0">
                    <Trophy size={24} className="stroke-[1.75]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-white/80 font-medium text-xs uppercase tracking-wider font-poppins">
                      What will you unlock?
                    </h3>
                    <p className="text-white font-semibold italic text-sm leading-relaxed font-poppins">
                      Compass Calibrated: <span className="font-normal text-white/90">Your route starts pointing somewhere.</span>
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
                  onClick={goNext}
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
            onClick={goNext}
            className="w-full bg-[#5500cb] hover:bg-[#4400a3] text-white font-semibold text-sm tracking-wider uppercase py-4 rounded-full shadow-lg shadow-purple-950/20 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2"
          >
            Continue
          </motion.button>
        </footer>
      </div>
    );
  }

  if (activeStep === "status") {
    const isCollege = status === "undergraduate" || status === "diploma";
    const isSchoolHigherEd = status === "class_11" || status === "class_12";
    const isHigherEd = isCollege || isSchoolHigherEd;

    const displayBoards = isCollege
      ? ["Private", "Government", "State Board", "Deemed to be University", "Autonomous", "Other"]
      : isSchoolHigherEd || status === "school_1_10"
      ? ["CBSE", "ICSE", "State Board", "IGCSE (Cambridge)", "IB", "Other"]
      : ["CBSE", "ICSE", "State Board", "IGCSE (Cambridge)", "IB", "Private", "Government", "State Board", "Deemed to be University", "Autonomous", "Other"];

    let dropdown2Label = "BOARD / UNIVERSITY TYPE";
    let nameLabel = "SCHOOL / UNIVERSITY NAME";
    let namePlaceholder = "e.g. Delhi Public School";

    if (isCollege) {
      dropdown2Label = "UNIVERSITY TYPE";
      nameLabel = "UNIVERSITY NAME";
      namePlaceholder = "e.g. Pearl Academy";
    } else if (status === "class_11" || status === "class_12" || status === "school_1_10") {
      dropdown2Label = "BOARD TYPE";
      nameLabel = "SCHOOL NAME";
      namePlaceholder = "e.g. Delhi Public School";
    }

    let canContinue = false;
    if (isSchoolHigherEd) {
      canContinue = !!status && !!boardType && !!stream && institution.trim().length > 0;
    } else if (status) {
      canContinue = !!boardType && institution.trim().length > 0;
    }

    return (
      <div className="min-h-screen w-full bg-white text-gray-900 flex flex-col font-poppins justify-between p-6 md:p-12 overflow-x-hidden">
        {/* Centered vertical container */}
        <div className="max-w-xl w-full mx-auto flex-grow flex flex-col justify-between gap-8 my-auto">
          
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full pb-2 shrink-0">
            <button
              type="button"
              onClick={goBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              type="button"
              onClick={async () => {
                await saveStepData(activeStep);
                navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: activeStep } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          {/* Timeline progress indicator */}
          <div className="w-full relative py-2 flex items-center justify-between shrink-0">
            {/* Gray Background Line */}
            <div className="absolute top-1/2 left-[5%] right-[5%] h-[2.5px] bg-[#E4E4E7] -translate-y-1/2 z-0" />
            {/* Purple Active Progress Line */}
            <div className="absolute top-1/2 left-[5%] w-[56.25%] h-[2.5px] bg-[#5500cb] -translate-y-1/2 z-0 transition-all duration-300" />

            {[
              { icon: Contact, active: true },
              { icon: Heart, active: true },
              { icon: BookOpen, active: true },
              { icon: PenTool, active: false },
              { icon: Target, active: false },
            ].map((stepItem, idx) => {
              const Icon = stepItem.icon;
              return (
                <div
                  key={idx}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 z-10 transition-all ${
                    stepItem.active
                      ? "bg-[#5500cb] border-[#5500cb] text-white shadow-sm"
                      : "bg-white border-[#D4D4D8] text-[#A1A1AA]"
                  }`}
                >
                  <Icon size={18} />
                </div>
              );
            })}
          </div>

          {/* Golden Reward Banner */}
          <div className="w-full p-4 rounded-[20px] bg-[#e2c45c] text-white flex items-center gap-3.5 shrink-0 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
              <Gift className="text-[#e2c45c]" size={20} />
            </div>
            <div className="flex-grow text-left">
              <h4 className="font-poppins font-bold text-sm sm:text-base text-white leading-tight">
                Unlock the Psychometric Test for free
              </h4>
              <p className="font-poppins font-light text-[11px] sm:text-xs text-white/90 mt-0.5">
                Worth ₹2,999 · All yours when you finish this module!
              </p>
            </div>
          </div>

          {/* Main Question Content */}
          <div className="w-full flex-grow flex flex-col justify-start text-left gap-6">
            <div>
              <span className="text-xs font-bold text-gray-400 tracking-wider uppercase block">
                QUESTION 1 OF 4
              </span>
              <h1 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight mt-1">
                Where are you in your studies right now?
              </h1>
              <p className="text-gray-500 text-sm md:text-base mt-2">
                Helps us suggest the right next education + skill moves.
              </p>
            </div>

            {/* Inputs Group */}
            <div className="space-y-5 w-full">
              {/* CURRENT STATUS DROPDOWN */}
              <div className="relative">
                <label className="text-[11px] font-extrabold text-gray-500 tracking-wider uppercase mb-1.5 block">
                  YOUR CURRENT STATUS
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setStatusOpen(!statusOpen);
                    setBoardOpen(false);
                    setStreamOpen(false);
                    setYearOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all text-left"
                >
                  <span>
                    {STATUS_OPTIONS.find((o) => o.value === status)?.label || "Select your status"}
                  </span>
                  <ChevronDown
                    size={20}
                    className={`text-gray-400 transition-transform duration-200 ${statusOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {statusOpen && (
                  <div className="absolute z-50 w-full mt-2 p-3 bg-white border-2 border-gray-100 rounded-xl space-y-1 shadow-lg max-h-[220px] overflow-y-auto">
                    {STATUS_OPTIONS.map((o) => {
                      const isSelected = status === o.value;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          onClick={() => {
                            setStatus(o.value);
                            setStatusOpen(false);
                            // Reset state for options not applicable
                            const isNewCollege = o.value === "undergraduate" || o.value === "diploma";
                            const allowedBoards = isNewCollege
                              ? ["Private", "Government", "State Board", "Deemed to be University", "Autonomous", "Other"]
                              : ["CBSE", "ICSE", "State Board", "IGCSE (Cambridge)", "IB", "Other"];
                            if (!allowedBoards.includes(boardType)) {
                              setBoardType("");
                            }
                            if (o.value !== "class_11" && o.value !== "class_12") {
                              setStream("");
                            }
                          }}
                          className={`w-full text-left px-4 py-3 rounded-lg text-[15px] font-medium transition-all ${
                            isSelected
                              ? "bg-[#E5D5FA] text-[#5500cb] font-semibold"
                              : "text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {o.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* BOARD / UNIVERSITY TYPE DROPDOWN */}
              <div className="relative">
                <label className="text-[11px] font-extrabold text-gray-500 tracking-wider uppercase mb-1.5 block">
                  {dropdown2Label}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setBoardOpen(!boardOpen);
                    setStatusOpen(false);
                    setStreamOpen(false);
                    setYearOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all text-left"
                >
                  <span>
                    {boardType || (isCollege ? "Select University Type" : "Select Board Type")}
                  </span>
                  <ChevronDown
                    size={20}
                    className={`text-gray-400 transition-transform duration-200 ${boardOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {boardOpen && (
                  <div className="absolute z-50 w-full mt-2 p-3 bg-white border-2 border-gray-100 rounded-xl space-y-1 shadow-lg max-h-[220px] overflow-y-auto">
                    {displayBoards.map((b) => {
                      const isSelected = boardType === b;
                      return (
                        <button
                          key={b}
                          type="button"
                          onClick={() => {
                            setBoardType(b);
                            setBoardOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 rounded-lg text-[15px] font-medium transition-all ${
                            isSelected
                              ? "bg-[#E5D5FA] text-[#5500cb] font-semibold"
                              : "text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {b}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* STREAM DROPDOWN (ONLY FOR CLASS 11 / 12) */}
              {isSchoolHigherEd && (
                <div className="relative">
                  <label className="text-[11px] font-extrabold text-gray-500 tracking-wider uppercase mb-1.5 block">
                    STREAM
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStreamOpen(!streamOpen);
                      setStatusOpen(false);
                      setBoardOpen(false);
                      setYearOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all text-left"
                  >
                    <span>
                      {stream || "Select Stream"}
                    </span>
                    <ChevronDown
                      size={20}
                      className={`text-gray-400 transition-transform duration-200 ${streamOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {streamOpen && (
                    <div className="absolute z-50 w-full mt-2 p-3 bg-white border-2 border-gray-100 rounded-xl space-y-1 shadow-lg max-h-[220px] overflow-y-auto">
                      {["Science", "Commerce", "Arts / Humanities", "Vocational"].map((s) => {
                        const isSelected = stream === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              setStream(s);
                              setStreamOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 rounded-lg text-[15px] font-medium transition-all ${
                              isSelected
                                ? "bg-[#E5D5FA] text-[#5500cb] font-semibold"
                                : "text-gray-600 hover:bg-gray-50"
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* SCHOOL / UNIVERSITY NAME */}
              <div>
                <label className="text-[11px] font-extrabold text-gray-500 tracking-wider uppercase mb-1.5 block">
                  {nameLabel}
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder={namePlaceholder}
                  className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                />
              </div>
            </div>
          </div>

          {/* Bottom Action buttons */}
          <div className="flex flex-col items-center gap-4 w-full shrink-0 pt-4">
            <button
              type="button"
              onClick={goNext}
              disabled={!canContinue}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-sm sm:text-base transition-all shadow-md h-auto"
            >
              CONTINUE
            </button>
            <button
              type="button"
              onClick={handleMarkForReview}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes(getCurrentQuestionKey()) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (activeStep === "skills") {
    const canContinue = skills.some((s) => s.name.trim().length > 0);

    return (
      <div className="min-h-screen w-full bg-white text-gray-900 flex flex-col font-poppins justify-between p-6 md:p-12 overflow-x-hidden">
        {/* Centered vertical container */}
        <div className="max-w-xl w-full mx-auto flex-grow flex flex-col justify-between gap-8 my-auto">
          
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full pb-2 shrink-0">
            <button
              type="button"
              onClick={goBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              type="button"
              onClick={async () => {
                await saveStepData(activeStep);
                navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: activeStep } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          {/* Timeline progress indicator */}
          <div className="w-full relative py-2 flex items-center justify-between shrink-0">
            {/* Gray Background Line */}
            <div className="absolute top-1/2 left-[5%] right-[5%] h-[2.5px] bg-[#E4E4E7] -translate-y-1/2 z-0" />
            {/* Purple Active Progress Line */}
            <div className="absolute top-1/2 left-[5%] w-[83.75%] h-[2.5px] bg-[#5500cb] -translate-y-1/2 z-0 transition-all duration-300" />

            {[
              { icon: Contact, active: true },
              { icon: Heart, active: true },
              { icon: BookOpen, active: true },
              { icon: PenTool, active: true },
              { icon: Target, active: false },
            ].map((stepItem, idx) => {
              const Icon = stepItem.icon;
              return (
                <div
                  key={idx}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 z-10 transition-all ${
                    stepItem.active
                      ? "bg-[#5500cb] border-[#5500cb] text-white shadow-sm"
                      : "bg-white border-[#D4D4D8] text-[#A1A1AA]"
                  }`}
                >
                  <Icon size={18} />
                </div>
              );
            })}
          </div>

          {/* Golden Reward Banner */}
          <div className="w-full p-4 rounded-[20px] bg-[#e2c45c] text-white flex items-center gap-3.5 shrink-0 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
              <Gift className="text-[#e2c45c]" size={20} />
            </div>
            <div className="flex-grow text-left">
              <h4 className="font-poppins font-bold text-sm sm:text-base text-white leading-tight">
                Unlock the Psychometric Test for free
              </h4>
              <p className="font-poppins font-light text-[11px] sm:text-xs text-white/90 mt-0.5">
                Worth ₹2,999 · All yours when you finish this module!
              </p>
            </div>
          </div>

          {/* Main Question Content */}
          <div className="w-full flex-grow flex flex-col justify-start text-left gap-6">
            <div>
              <span className="text-xs font-bold text-gray-400 tracking-wider uppercase block">
                QUESTION 1 OF 4
              </span>
              <h1 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight mt-1">
                What skills do you have?
              </h1>
            </div>

            {/* Inputs Group */}
            <div className="space-y-6 w-full">
              {skills.map((s, idx) => {
                const stepNumStr = String(idx + 1).padStart(2, "0");
                const isDropdownOpen = openSkillIndex === idx;

                return (
                  <div key={idx} className="space-y-3.5 pb-4 border-b border-gray-100 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-extrabold text-gray-500 tracking-wider uppercase">
                        SKILL {stepNumStr}
                      </label>
                      {skills.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setSkills(skills.filter((_, i) => i !== idx));
                            if (openSkillIndex === idx) setOpenSkillIndex(null);
                            else if (openSkillIndex !== null && openSkillIndex > idx) {
                              setOpenSkillIndex(openSkillIndex - 1);
                            }
                          }}
                          className="text-xs font-bold text-red-500 hover:text-red-600 transition-colors uppercase tracking-wider"
                        >
                          REMOVE
                        </button>
                      )}
                    </div>

                    {/* Skill name input */}
                    <input
                      type="text"
                      value={s.name}
                      onChange={(e) => {
                        const updated = [...skills];
                        updated[idx].name = e.target.value;
                        setSkills(updated);
                      }}
                      placeholder="Skill name (eg: Python, Public Speaking, Music)"
                      className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                    />

                    {/* Confidence Dropdown */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenSkillIndex(isDropdownOpen ? null : idx);
                        }}
                        className="w-full flex items-center justify-between px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all text-left"
                      >
                        <span className="capitalize">
                          {s.confidence || "Intermediate"}
                        </span>
                        <ChevronDown
                          size={20}
                          className={`text-gray-400 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      {isDropdownOpen && (
                        <div className="absolute z-50 w-full mt-2 p-3 bg-white border-2 border-gray-100 rounded-xl space-y-1 shadow-lg">
                          {([
                            { value: "beginner", label: "Beginner" },
                            { value: "intermediate", label: "Intermediate" },
                            { value: "advanced", label: "Advanced" }
                          ] as const).map((opt) => {
                            const isSelected = (s.confidence || "intermediate") === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  const updated = [...skills];
                                  updated[idx].confidence = opt.value as "" | "beginner" | "intermediate" | "advanced";
                                  setSkills(updated);
                                  setOpenSkillIndex(null);
                                }}
                                className={`w-full text-left px-4 py-3 rounded-lg text-[15px] font-medium transition-all ${
                                  isSelected
                                    ? "bg-[#E5D5FA] text-[#5500cb] font-semibold"
                                    : "text-gray-600 hover:bg-gray-50"
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}

              {/* Add another button */}
              <button
                type="button"
                onClick={() => {
                  setSkills([...skills, { name: "", confidence: "intermediate" }]);
                  setOpenSkillIndex(null);
                }}
                className="flex items-center gap-2 text-[#5500cb] hover:text-[#4500a8] font-bold text-sm tracking-wider uppercase transition-colors pt-2 select-none"
              >
                <Plus size={18} />
                <span>ADD ANOTHER</span>
              </button>

            </div>
          </div>

          {/* Bottom Action buttons */}
          <div className="flex flex-col items-center gap-4 w-full shrink-0 pt-4">
            <button
              type="button"
              onClick={goNext}
              disabled={!canContinue}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-sm sm:text-base transition-all shadow-md h-auto"
            >
              CONTINUE
            </button>
            <button
              type="button"
              onClick={handleMarkForReview}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes(getCurrentQuestionKey()) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (activeStep === "education-congrats") {
    return (
      <div className="min-h-screen w-full bg-[#f3edf2] text-gray-900 flex flex-col font-poppins justify-between p-6 md:p-12 overflow-x-hidden">
        {/* Centered vertical container */}
        <div className="max-w-xl w-full mx-auto flex-grow flex flex-col justify-between gap-8 my-auto">
          
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full pb-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/onboarding/preview")}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors flex items-center justify-center"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-grow flex flex-col items-center justify-center gap-6 my-auto text-center">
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

            {/* Action button */}
            <div className="w-full mt-4 shrink-0">
              <button
                type="button"
                onClick={() => navigate("/onboarding/education/skills-intro")}
                className="w-full bg-[#5500cb] hover:bg-[#4500a8] active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-base transition-all shadow-xl shadow-purple-600/20 h-[58px] flex items-center justify-center uppercase border-none"
              >
                MOVE ONTO SECTION 03
              </button>
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (activeStep === "help-needed") {
    const canContinue = helpWith.length > 0;

    const PREPARING_OPTIONS = [
      "School Exams",
      "Board Exams",
      "JEE",
      "NEET",
      "CUET",
      "CLAT",
      "CAT",
      "CA Foundation",
      "Government Exams",
      "GATE",
      "Other",
      "Not Preparing"
    ];

    const HELP_OPTIONS = [
      "Skill Development",
      "Exam Planning",
      "Project Recommendations",
      "College Selection",
      "Higher Studies Plan",
      "Scholarship Opportunities",
      "Resume Building",
      "Internship Guidance",
      "Career Discovery",
      "Career Switch Guidance",
      "Not Preparing",
      "Nettworking"
    ];

    const togglePreparing = (opt: string) => {
      if (preparing.includes(opt)) {
        setPreparing(preparing.filter((p) => p !== opt));
      } else {
        setPreparing([...preparing, opt]);
      }
    };

    const toggleHelp = (opt: string) => {
      if (helpWith.includes(opt)) {
        setHelpWith(helpWith.filter((h) => h !== opt));
      } else {
        setHelpWith([...helpWith, opt]);
      }
    };

    return (
      <div className="min-h-screen w-full bg-white text-gray-900 flex flex-col font-poppins justify-between p-6 md:p-12 overflow-x-hidden">
        {/* Centered vertical container */}
        <div className="max-w-xl w-full mx-auto flex-grow flex flex-col justify-between gap-8 my-auto">
          
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full pb-2 shrink-0">
            <button
              type="button"
              onClick={goBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              type="button"
              onClick={async () => {
                await saveStepData(activeStep);
                navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: activeStep } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          {/* Timeline progress indicator */}
          <div className="w-full relative py-2 flex items-center justify-between shrink-0">
            {/* Gray Background Line */}
            <div className="absolute top-1/2 left-[5%] right-[5%] h-[2.5px] bg-[#E4E4E7] -translate-y-1/2 z-0" />
            {/* Purple Active Progress Line */}
            <div className="absolute top-1/2 left-[5%] w-[83.75%] h-[2.5px] bg-[#5500cb] -translate-y-1/2 z-0 transition-all duration-300" />

            {[
              { icon: Contact, active: true },
              { icon: Heart, active: true },
              { icon: BookOpen, active: true },
              { icon: PenTool, active: true },
              { icon: Target, active: false },
            ].map((stepItem, idx) => {
              const Icon = stepItem.icon;
              return (
                <div
                  key={idx}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 z-10 transition-all ${
                    stepItem.active
                      ? "bg-[#5500cb] border-[#5500cb] text-white shadow-sm"
                      : "bg-white border-[#D4D4D8] text-[#A1A1AA]"
                  }`}
                >
                  <Icon size={18} />
                </div>
              );
            })}
          </div>

          {/* Golden Reward Banner */}
          <div className="w-full p-4 rounded-[20px] bg-[#e2c45c] text-white flex items-center gap-3.5 shrink-0 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
              <Gift className="text-[#e2c45c]" size={20} />
            </div>
            <div className="flex-grow text-left">
              <h4 className="font-poppins font-bold text-sm sm:text-base text-white leading-tight">
                Unlock the Psychometric Test for free
              </h4>
              <p className="font-poppins font-light text-[11px] sm:text-xs text-white/90 mt-0.5">
                Worth ₹2,999 · All yours when you finish this module!
              </p>
            </div>
          </div>

          {/* Main Question Content */}
          <div className="w-full flex-grow flex flex-col justify-start text-left gap-6">
            <div>
              <span className="text-xs font-bold text-gray-400 tracking-wider uppercase block">
                QUESTION 4 OF 4
              </span>
              <h1 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight mt-1">
                What are you preparing for & how can we help?
              </h1>
            </div>

            {/* Currently Preparing For Chips */}
            <div className="space-y-3.5 w-full">
              <label className="text-[11px] font-extrabold text-gray-500 tracking-wider uppercase block">
                CURRENTLY PREPARING FOR
              </label>
              <div className="flex flex-wrap gap-2.5 font-poppins">
                {PREPARING_OPTIONS.map((opt) => {
                  const isActive = preparing.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => togglePreparing(opt)}
                      className={`px-5 py-3 rounded-full text-sm font-semibold border transition-all ${
                        isActive
                          ? "bg-[#5500cb] border-[#5500cb] text-white shadow-sm"
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Myraaha Can Help Me With Chips */}
            <div className="space-y-3.5 w-full pt-2">
              <label className="text-[11px] font-extrabold text-gray-500 tracking-wider uppercase block">
                MYRAAHA CAN HELP ME WITH
              </label>
              <div className="flex flex-wrap gap-2.5 font-poppins">
                {HELP_OPTIONS.map((opt) => {
                  const isActive = helpWith.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleHelp(opt)}
                      className={`px-5 py-3 rounded-full text-sm font-semibold border transition-all ${
                        isActive
                          ? "bg-[#5500cb] border-[#5500cb] text-white shadow-sm"
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Bottom Action buttons */}
          <div className="flex flex-col items-center gap-4 w-full shrink-0 pt-4">
            <button
              type="button"
              onClick={goNext}
              disabled={!canContinue}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-5 rounded-full font-bold tracking-wider text-sm sm:text-base transition-all shadow-md h-auto uppercase"
            >
              CONTINUE
            </button>
            <button
              type="button"
              onClick={handleMarkForReview}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes(getCurrentQuestionKey()) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>

        </div>
      </div>
    );
  }

  // ─── Custom Everything Else Intro screen (after section 3) ───────────
  if (showSkillsIntro) {
    return (
      <div className="min-h-[100dvh] w-full bg-white text-gray-900 flex flex-col justify-between overflow-x-hidden font-poppins">
        {/* Top Header / Back Navigation */}
        <header className="p-5 md:p-8 flex items-center justify-between z-10 w-full shrink-0">
          <button
            onClick={goBack}
            className="text-gray-800 hover:text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-all duration-200 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-gray-200"
            aria-label="Back"
          >
            <ChevronLeft size={24} className="stroke-[2.5]" />
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col justify-center px-6 py-2 md:py-6 z-10 max-w-6xl w-full mx-auto my-auto">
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
                  src={everythingElseIntroImg}
                  alt="Everything else illustration"
                  className="w-full h-auto object-contain mx-auto max-h-[300px] sm:max-h-[380px] lg:max-h-[500px] !rounded-none"
                  draggable={false}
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
                <p className="text-xs font-semibold tracking-wider text-gray-500 uppercase flex items-center gap-1.5 font-poppins">
                  SECTION 3 <span className="font-normal text-gray-400">OF</span> 3 
                  <span className="text-gray-300">|</span> 
                  <span className="text-gray-500 tracking-widest font-bold">EVERYTHING ELSE</span>
                </p>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-gray-900 leading-tight font-poppins">
                  The stuff beyond marks - clubs, sport, art, code, volunteering, anything you've worked on, or trained in.
                </h1>
                <p className="text-gray-600 text-sm sm:text-base leading-relaxed font-normal font-poppins">
                  Careers care about far more than grades, and this is your proof of what you can actually do.
                </p>
              </motion.div>

              {/* Information Cards Stack */}
              <div className="space-y-4 w-full">
                {/* Card 1: What will you do? */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="w-full bg-[#f1f1f1]/70 border border-[#e5e5e5] rounded-3xl p-5 flex items-start gap-4 text-left"
                >
                  <div className="p-1 text-gray-800 shrink-0">
                    <Clock size={24} className="stroke-[1.75]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-gray-600 font-medium text-xs uppercase tracking-wider font-poppins">
                      What will you do?
                    </h3>
                    <p className="text-gray-800 font-semibold italic text-sm leading-relaxed font-poppins">
                      Add your activities, projects, courses, or certificates. Totally fine to have little or none yet, just add what you've got. About 4 minutes.
                    </p>
                  </div>
                </motion.div>

                {/* Card 2: What will you unlock? */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="w-full bg-gradient-to-r from-[#7c3aed] to-[#5500cb] text-white rounded-3xl p-5 flex items-start gap-4 shadow-md shadow-purple-900/10 text-left"
                >
                  <div className="p-1 text-white shrink-0">
                    <Trophy size={24} className="stroke-[1.75]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-white/80 font-medium text-xs uppercase tracking-wider font-poppins">
                      What will you unlock?
                    </h3>
                    <p className="text-white font-semibold italic text-sm leading-relaxed font-poppins">
                      Completes your persona and unlocks your reveal!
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
                  onClick={goNext}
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
            onClick={goNext}
            className="w-full bg-[#5500cb] hover:bg-[#4400a3] text-white font-semibold text-sm tracking-wider uppercase py-4 rounded-full shadow-lg shadow-purple-950/20 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2"
          >
            Continue
          </motion.button>
        </footer>
      </div>
    );
  }

  // ─── Custom Experience Intro screen ──────────────────────────────────
  if (showExperienceIntro) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-between p-4 sm:p-8 md:p-12 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col justify-between min-h-[85vh] sm:min-h-0 gap-8"
        >
          {/* Top portion */}
          <div className="flex flex-col gap-6 w-full text-left">
            {/* Top navigation */}
            <div className="flex items-center justify-between w-full">
              <button
                type="button"
                onClick={goBack}
                className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
                aria-label="Go back"
              >
                <ChevronLeft size={24} className="text-gray-800" />
              </button>
            </div>

            {/* Label */}
            <div className="space-y-1">
              <span className="text-xs font-black tracking-widest text-gray-500 uppercase">
                WHAT DO WE MEAN BY EXPERIENCE?
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight leading-tight">
              It's more than jobs and internships
            </h1>

            {/* Description and Bullets */}
            <div className="space-y-4 text-gray-700 text-[15px] sm:text-base font-medium leading-relaxed">
              <p>
                Experience is anything where you've done, built, made, or helped with something real. It counts if you've ever:
              </p>
              
              <ul className="list-disc pl-5 space-y-2 text-gray-700">
                <li>Helped run a family shop or business</li>
                <li>Built a project for school, a competition, or just for fun</li>
                <li>Tutored, taught, or mentored someone</li>
                <li>Run a page, channel, team, or small online venture</li>
                <li>Done an internship, freelance gig, or part-time work</li>
                <li>Finished an online course or earned a certificate</li>
              </ul>

              <p className="pt-2">
                Nothing like this yet? That's completely normal at your stage and it won't count against you.
              </p>
              <p>
                You can head straight to your persona.
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-4 mt-8 sm:mt-0 w-full items-center">
            <Button
              type="button"
              onClick={goNext}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] active:scale-[0.99] text-white py-4 rounded-2xl font-bold tracking-wider text-base transition-all h-[56px] flex items-center justify-center uppercase border-none"
            >
              I'VE GOT SOME TO ADD
            </Button>
            
            <button
              type="button"
              onClick={() => {
                setSkippedExperiences(true);
                navigate("/onboarding/education/help-needed");
              }}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              SKIP FOR NOW
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Custom Subjects screen (section 2) ──────────────────────────────
  if (section === 2) {
    const isMarked = false;
    const updateSubject = (i: number, field: keyof SubjectEntry, val: string) => {
      const updated = [...subjectEntries];
      updated[i] = { ...updated[i], [field]: val };
      setSubjectEntries(updated);
    };
    const addSubject = () => setSubjectEntries([...subjectEntries, { name: "", gradeType: "", score: "" }]);
    const canContinue = subjectEntries.some(s => s.name.trim());

    if (showMissedSubjects) {
      const updateMissedSubject = (i: number, val: string) => {
        const updated = [...missedSubjectEntries];
        updated[i] = val;
        setMissedSubjectEntries(updated);
      };
      const addMissedSubject = () => setMissedSubjectEntries([...missedSubjectEntries, ""]);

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
                type="button"
                onClick={goBack}
                className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
                aria-label="Go back"
              >
                <ChevronLeft size={24} className="text-gray-800" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await saveStepData(activeStep);
                  navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: activeStep } });
                }}
                className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
              >
                PREVIEW
              </button>
            </div>

            {/* Timeline progress indicator */}
            <div className="w-full relative py-6 flex items-center justify-between px-1">
              <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
              <div className="absolute top-1/2 left-[5%] w-[36%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
              {/* Circle 1 — Contact */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Contact size={20} />
              </div>
              {/* Circle 2 — Heart */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Heart size={20} />
              </div>
              {/* Circle 3 — BookOpen (active) */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <BookOpen size={20} />
              </div>
              {/* Circle 4 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <Brain size={20} />
              </div>
              {/* Circle 5 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <X size={20} />
              </div>
              {/* Circle 6 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <Target size={20} />
              </div>
            </div>

            {/* Heading */}
            <div className="text-left">
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-tight">
                Mention if there are subjects that you wanted to take but because of any reason you could not subscribe.
              </h1>
            </div>

            <OnboardingRewardBanner currentProgress={progressPct} />

            {/* Missed Subject entries */}
            <div className="flex flex-col gap-6">
              {missedSubjectEntries.map((subject, i) => {
                const dropdownKey = `missed-${i}`;
                const isOpen = openDropdown === dropdownKey;

                const toggleDropdown = () =>
                  setOpenDropdown(prev => (prev === dropdownKey ? null : dropdownKey));

                const selectSubject = (val: string) => {
                  updateMissedSubject(i, val);
                  setOpenDropdown(null);
                };

                const isCustom = subject && !SUBJECT_NAMES.filter(x => x !== "Other").includes(subject);

                return (
                  <div key={i} className="flex flex-col gap-0">
                    <p className="text-xs font-black tracking-widest text-gray-500 uppercase mb-3">
                      SUBJECT {String(i + 1).padStart(2, "0")}
                    </p>

                    {/* Dropdown */}
                    <div className="border-2 border-gray-200 rounded-xl overflow-hidden bg-white">
                      {/* Trigger */}
                      <button
                        type="button"
                        onClick={toggleDropdown}
                        className="w-full flex items-center justify-between px-4 py-4 text-left"
                      >
                        <span className={`text-[15px] font-medium ${subject ? "text-gray-800" : "text-gray-400"}`}>
                          {subject || "Select subject"}
                        </span>
                        <svg
                          className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                          fill="none" stroke="currentColor" viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {/* Expanded options list */}
                      {isOpen && (
                        <div className="border-t border-gray-100 bg-white max-h-56 overflow-y-auto">
                          {SUBJECT_NAMES.map(name => {
                            const isSelected = subject === name;
                            return (
                              <button
                                key={name}
                                type="button"
                                onClick={() => selectSubject(name)}
                                className="w-full text-left px-4 py-2.5 flex items-center"
                              >
                                <span
                                  className={`text-[15px] font-medium rounded-md px-2 py-0.5 ${
                                    isSelected
                                      ? "bg-[#5500cb]/15 text-[#5500cb] font-bold"
                                      : "text-gray-600 hover:text-gray-900"
                                  }`}
                                >
                                  {name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {isCustom && (
                      <input
                        type="text"
                        value={subject === "Other" ? "" : subject}
                        onChange={(e) => updateMissedSubject(i, e.target.value || "Other")}
                        placeholder="Enter subject name"
                        className="mt-3 w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add another subject */}
            <button
              type="button"
              onClick={addMissedSubject}
              className="flex items-center gap-2 text-gray-800 font-black text-sm uppercase tracking-wider hover:text-[#5500cb] transition-colors self-start"
            >
              <span className="text-xl font-black">+</span> ADD ANOTHER SUBJECT
            </button>

            {/* Action buttons */}
            <div className="flex flex-col items-center gap-4 mt-2">
              <Button
                type="button"
                onClick={goNext}
                className="w-full bg-[#5500cb] hover:bg-[#4500a8] active:scale-[0.99] text-white py-6 rounded-xl font-bold tracking-wider text-sm sm:text-base transition-all shadow-lg shadow-purple-600/20 h-auto"
              >
                CONTINUE
              </Button>
              <button
                type="button"
                onClick={handleMarkForReview}
                className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
              >
                {markedKeys.includes(getCurrentQuestionKey()) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
              </button>
            </div>
          </motion.div>
        </div>
      );
    }

    if (showFavSubjects) {
      const updateFavSubject = (i: number, val: string) => {
        const updated = [...favSubjects];
        updated[i] = val;
        setFavSubjects(updated);
      };
      const addFavSubject = () => setFavSubjects([...favSubjects, ""]);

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
                type="button"
                onClick={goBack}
                className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
                aria-label="Go back"
              >
                <ChevronLeft size={24} className="text-gray-800" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await saveStepData(activeStep);
                  navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: activeStep } });
                }}
                className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
              >
                PREVIEW
              </button>
            </div>

            {/* Timeline progress indicator */}
            <div className="w-full relative py-6 flex items-center justify-between px-1">
              <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
              <div className="absolute top-1/2 left-[5%] w-[36%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
              {/* Circle 1 — Contact */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Contact size={20} />
              </div>
              {/* Circle 2 — Heart */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <Heart size={20} />
              </div>
              {/* Circle 3 — BookOpen (active) */}
              <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
                <BookOpen size={20} />
              </div>
              {/* Circle 4 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <Brain size={20} />
              </div>
              {/* Circle 5 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <X size={20} />
              </div>
              {/* Circle 6 */}
              <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
                <Target size={20} />
              </div>
            </div>

            {/* Heading */}
            <div className="text-left">
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-tight">
                Mention if there are specific subjects that interests you more than the others.
              </h1>
            </div>

            <OnboardingRewardBanner currentProgress={progressPct} />

            {/* Favorite Subject entries */}
            <div className="flex flex-col gap-6">
              {favSubjects.map((subject, i) => {
                const dropdownKey = `fav-${i}`;
                const isOpen = openDropdown === dropdownKey;

                const toggleDropdown = () =>
                  setOpenDropdown(prev => (prev === dropdownKey ? null : dropdownKey));

                const selectSubject = (val: string) => {
                  updateFavSubject(i, val);
                  setOpenDropdown(null);
                };

                const isCustom = subject && !SUBJECT_NAMES.filter(x => x !== "Other").includes(subject);

                return (
                  <div key={i} className="flex flex-col gap-0">
                    <p className="text-xs font-black tracking-widest text-gray-500 uppercase mb-3">
                      SUBJECT {String(i + 1).padStart(2, "0")}
                    </p>

                    {/* Dropdown */}
                    <div className="border-2 border-gray-200 rounded-xl overflow-hidden bg-white">
                      {/* Trigger */}
                      <button
                        type="button"
                        onClick={toggleDropdown}
                        className="w-full flex items-center justify-between px-4 py-4 text-left"
                      >
                        <span className={`text-[15px] font-medium ${subject ? "text-gray-800" : "text-gray-400"}`}>
                          {subject || "Select subject"}
                        </span>
                        <svg
                          className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                          fill="none" stroke="currentColor" viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {/* Expanded options list */}
                      {isOpen && (
                        <div className="border-t border-gray-100 bg-white max-h-56 overflow-y-auto">
                          {SUBJECT_NAMES.map(name => {
                            const isSelected = subject === name;
                            return (
                              <button
                                key={name}
                                type="button"
                                onClick={() => selectSubject(name)}
                                className="w-full text-left px-4 py-2.5 flex items-center"
                              >
                                <span
                                  className={`text-[15px] font-medium rounded-md px-2 py-0.5 ${
                                    isSelected
                                      ? "bg-[#5500cb]/15 text-[#5500cb] font-bold"
                                      : "text-gray-600 hover:text-gray-900"
                                  }`}
                                >
                                  {name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {isCustom && (
                      <input
                        type="text"
                        value={subject === "Other" ? "" : subject}
                        onChange={(e) => updateFavSubject(i, e.target.value || "Other")}
                        placeholder="Enter custom subject name"
                        className="mt-3 w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add another subject */}
            <button
              type="button"
              onClick={addFavSubject}
              className="flex items-center gap-2 text-gray-800 font-black text-sm uppercase tracking-wider hover:text-[#5500cb] transition-colors self-start"
            >
              <span className="text-xl font-black">+</span> ADD ANOTHER SUBJECT
            </button>

            {/* Action buttons */}
            <div className="flex flex-col items-center gap-4 mt-2">
              <Button
                type="button"
                onClick={goNext}
                className="w-full bg-[#5500cb] hover:bg-[#4500a8] active:scale-[0.99] text-white py-6 rounded-xl font-bold tracking-wider text-sm sm:text-base transition-all shadow-lg shadow-purple-600/20 h-auto"
              >
                CONTINUE
              </Button>
              <button
                type="button"
                onClick={handleMarkForReview}
                className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
              >
                {markedKeys.includes(getCurrentQuestionKey()) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
              </button>
            </div>
          </motion.div>
        </div>
      );
    }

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
              type="button"
              onClick={goBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              type="button"
              onClick={async () => {
                await saveStepData(activeStep);
                navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: activeStep } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          {/* Timeline progress indicator */}
          <div className="w-full relative py-6 flex items-center justify-between px-1">
            <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
            <div className="absolute top-1/2 left-[5%] w-[36%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
            {/* Circle 1 — Contact */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Contact size={20} />
            </div>
            {/* Circle 2 — Heart */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Heart size={20} />
            </div>
            {/* Circle 3 — BookOpen (active) */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <BookOpen size={20} />
            </div>
            {/* Circle 4 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <Brain size={20} />
            </div>
            {/* Circle 5 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <X size={20} />
            </div>
            {/* Circle 6 */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <Target size={20} />
            </div>
          </div>

          {/* Heading */}
          <div className="text-left">
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-tight">
              Select the subjects you have currently and also mention your performance in each of them.
            </h1>
          </div>

          <OnboardingRewardBanner currentProgress={progressPct} />

          {/* Subject entries */}
          <div className="flex flex-col gap-6">
            {subjectEntries.map((entry, i) => {
              const nameKey = `${i}-name`;
              const gradeKey = `${i}-grade`;
              const nameOpen = openDropdown === nameKey;
              const gradeOpen = openDropdown === gradeKey;

              const toggleDropdown = (key: string) =>
                setOpenDropdown(prev => (prev === key ? null : key));

              const selectSubjectName = (name: string) => {
                updateSubject(i, "name", name);
                setOpenDropdown(null);
              };

              const selectGradeType = (grade: string) => {
                updateSubject(i, "gradeType", grade);
                setOpenDropdown(null);
              };

              return (
                <div key={i} className="flex flex-col gap-0">
                  <p className="text-xs font-black tracking-widest text-gray-500 uppercase mb-3">
                    SUBJECT {String(i + 1).padStart(2, "0")}
                  </p>

                  {/* ── Subject name typed input ── */}
                  <input
                    type="text"
                    value={entry.name}
                    onChange={e => updateSubject(i, "name", e.target.value)}
                    placeholder="e.g. Mathematics, Physics, History…"
                    autoComplete="off"
                    className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400 mb-3"
                  />


                  {/* ── Grade type inline dropdown ── */}
                  <div className="border-2 border-gray-200 rounded-xl overflow-hidden bg-white mb-3">
                    {/* Trigger */}
                    <button
                      type="button"
                      onClick={() => toggleDropdown(gradeKey)}
                      className="w-full flex items-center justify-between px-4 py-4 text-left"
                    >
                      <span className={`text-[15px] font-medium ${entry.gradeType ? "text-gray-800" : "text-gray-400"}`}>
                        {entry.gradeType || "GPA"}
                      </span>
                      <svg
                        className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${gradeOpen ? "rotate-180" : ""}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Expanded grade options */}
                    {gradeOpen && (
                      <div className="border-t border-gray-100 bg-white">
                        {GRADE_TYPES.map(grade => {
                          const isSelected = entry.gradeType === grade;
                          return (
                            <button
                              key={grade}
                              type="button"
                              onClick={() => selectGradeType(grade)}
                              className="w-full text-left px-4 py-2.5 flex items-center"
                            >
                              <span
                                className={`text-[15px] font-semibold tracking-wide rounded-md px-2 py-0.5 ${
                                  isSelected
                                    ? "bg-[#5500cb]/15 text-[#5500cb] font-bold"
                                    : "text-gray-600 hover:text-gray-900"
                                }`}
                              >
                                {grade.toUpperCase()}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Score input */}
                  <input
                    type="text"
                    value={entry.score}
                    onChange={e => updateSubject(i, "score", e.target.value)}
                    placeholder="Your GPA Score"
                    className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                  />
                </div>
              );
            })}
          </div>

          {/* Add another subject */}
          <button
            type="button"
            onClick={addSubject}
            className="flex items-center gap-2 text-gray-800 font-black text-sm uppercase tracking-wider hover:text-[#5500cb] transition-colors self-start"
          >
            <span className="text-xl font-black">+</span> ADD ANOTHER SUBJECT
          </button>

          {/* Action buttons */}
          <div className="flex flex-col items-center gap-4 mt-2">
            <Button
              type="button"
              onClick={goNext}
              disabled={!canContinue}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-6 rounded-xl font-bold tracking-wider text-sm sm:text-base transition-all shadow-lg shadow-purple-600/20 h-auto"
            >
              CONTINUE
            </Button>
            <button
              type="button"
              onClick={handleMarkForReview}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes(getCurrentQuestionKey()) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Custom Certifications / Courses screen (section 4) ──────────────
  if (section === 4) {
    const canContinue = certCourses.some(c => c.title.trim());

    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col gap-6"
        >
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={goBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              type="button"
              onClick={async () => {
                await saveStepData(activeStep);
                navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: activeStep } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          {/* Timeline progress indicator */}
          <div className="w-full relative py-6 flex items-center justify-between px-1">
            <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
            <div className="absolute top-1/2 left-[5%] w-[72%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
            {/* Circle 1 — Contact */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Contact size={20} />
            </div>
            {/* Circle 2 — Heart */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Heart size={20} />
            </div>
            {/* Circle 3 — BookOpen */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <BookOpen size={20} />
            </div>
            {/* Circle 4 — Brain */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Brain size={20} />
            </div>
            {/* Circle 5 — PenTool (Active) */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0 animate-pulse">
              <PenTool size={20} />
            </div>
            {/* Circle 6 — Target */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <Target size={20} />
            </div>
          </div>

          {/* Heading */}
          <div className="text-left">
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-tight">
              Mention all your training and certifications and summarize on your learnings from that, if there are any at this stage. Add all of them.
            </h1>
          </div>

          <OnboardingRewardBanner currentProgress={progressPct} />

          {/* Custom Certification entries */}
          <div className="flex flex-col gap-8 w-full">
            {certCourses.map((cert, i) => {
              const catKey = `cert-cat-${i}`;
              const domKey = `cert-dom-${i}`;
              const isCatOpen = openDropdown === catKey;
              const isDomOpen = openDropdown === domKey;

              const CATEGORY_ITEMS = [
                "Professional Certification",
                "Online Course",
                "Academic Course",
                "Bootcamp / Training",
                "Workshop / Seminar",
                "Other"
              ];

              const toggleDropdown = (key: string) =>
                setOpenDropdown(prev => (prev === key ? null : key));

              const selectCategory = (val: string) => {
                const updated = [...certCourses];
                updated[i] = { ...updated[i], category: val };
                setCertCourses(updated);
                setOpenDropdown(null);
              };

              const selectDomain = (val: string) => {
                const updated = [...certCourses];
                updated[i] = { ...updated[i], domain: val };
                setCertCourses(updated);
                setOpenDropdown(null);
              };

              const updateField = (field: keyof CertCourseItem, val: string) => {
                const updated = [...certCourses];
                updated[i] = { ...updated[i], [field]: val };
                setCertCourses(updated);
              };

              return (
                <div key={i} className="flex flex-col gap-4 border-b border-gray-100 pb-6 last:border-0 last:pb-0 relative w-full text-left">
                  <div className="flex items-center justify-between w-full">
                    <p className="text-[11px] font-black tracking-widest text-gray-400 uppercase">
                      CERTIFICATE {String(i + 1).padStart(2, "0")}
                    </p>
                    {certCourses.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setCertCourses(certCourses.filter((_, j) => j !== i))}
                        className="text-xs text-red-500 hover:text-red-700 font-bold uppercase tracking-wider transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {/* Title input */}
                  <input
                    type="text"
                    value={cert.title}
                    onChange={e => updateField("title", e.target.value)}
                    placeholder="Training or certificate title"
                    className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                  />

                  {/* Category dropdown */}
                  <div className="border-2 border-gray-200 rounded-xl overflow-visible bg-white relative w-full">
                    <button
                      type="button"
                      onClick={() => toggleDropdown(catKey)}
                      className="w-full flex items-center justify-between px-4 py-4 text-left"
                    >
                      <span className={`text-[15px] font-medium ${cert.category ? "text-gray-800" : "text-gray-400"}`}>
                        {cert.category || "Category"}
                      </span>
                      <svg
                        className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isCatOpen ? "rotate-180" : ""}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isCatOpen && (
                      <div className="border-t border-gray-100 bg-white max-h-56 overflow-y-auto w-full z-20">
                        {CATEGORY_ITEMS.map(cat => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => selectCategory(cat)}
                            className="w-full text-left px-4 py-2.5 flex items-center hover:bg-gray-50"
                          >
                            <span
                              className={`text-[15px] font-medium rounded-md px-2 py-0.5 ${
                                cert.category === cat
                                  ? "bg-[#5500cb]/15 text-[#5500cb] font-bold"
                                  : "text-gray-600 hover:text-gray-900"
                              }`}
                            >
                              {cat}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Domain dropdown */}
                  <div className="border-2 border-gray-200 rounded-xl overflow-visible bg-white relative w-full">
                    <button
                      type="button"
                      onClick={() => toggleDropdown(domKey)}
                      className="w-full flex items-center justify-between px-4 py-4 text-left"
                    >
                      <span className={`text-[15px] font-medium ${cert.domain ? "text-gray-800" : "text-gray-400"}`}>
                        {cert.domain || "Domain"}
                      </span>
                      <svg
                        className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isDomOpen ? "rotate-180" : ""}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isDomOpen && (
                      <div className="border-t border-gray-100 bg-white max-h-56 overflow-y-auto w-full z-20">
                        {[...DOMAIN_OPTIONS, "Other"].map(dom => (
                          <button
                            key={dom}
                            type="button"
                            onClick={() => selectDomain(dom)}
                            className="w-full text-left px-4 py-2.5 flex items-center hover:bg-gray-50"
                          >
                            <span
                              className={`text-[15px] font-medium rounded-md px-2 py-0.5 ${
                                cert.domain === dom
                                  ? "bg-[#5500cb]/15 text-[#5500cb] font-bold"
                                  : "text-gray-600 hover:text-gray-900"
                              }`}
                            >
                              {dom}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Dates input */}
                  <div className="grid grid-cols-2 gap-4 w-full">
                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-[11px] font-black tracking-widest text-gray-400 uppercase">
                        START DATE
                      </label>
                      <input
                        type="text"
                        value={cert.startDate}
                        onChange={e => updateField("startDate", e.target.value)}
                        placeholder="DD/MM/YY"
                        className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-[11px] font-black tracking-widest text-gray-400 uppercase">
                        END DATE
                      </label>
                      <input
                        type="text"
                        value={cert.endDate}
                        onChange={e => updateField("endDate", e.target.value)}
                        placeholder="DD/MM/YY"
                        className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  {/* Description input */}
                  <textarea
                    value={cert.learnings}
                    onChange={e => updateField("learnings", e.target.value)}
                    placeholder="Describe your learnings from it"
                    className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400 min-h-[120px] resize-y"
                  />
                </div>
              );
            })}
          </div>

          {/* Add another certificate button */}
          <button
            type="button"
            onClick={() => {
              setCertCourses([
                ...certCourses,
                { title: "", category: "", domain: "", startDate: "", endDate: "", learnings: "" }
              ]);
            }}
            className="flex items-center gap-2 text-foreground font-bold text-xs uppercase tracking-wider mt-4 hover:underline select-none"
          >
            <span className="text-xl font-black">+</span> ADD ANOTHER
          </button>


          {/* Action buttons */}
          <div className="flex flex-col items-center gap-4 mt-2 w-full">
            <Button
              type="button"
              onClick={goNext}
              disabled={!canContinue}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-6 rounded-xl font-bold tracking-wider text-sm sm:text-base transition-all shadow-lg shadow-purple-600/20 h-auto"
            >
              CONTINUE
            </Button>
            <button
              type="button"
              onClick={handleMarkForReview}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes(getCurrentQuestionKey()) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Custom Consolidated Experiences screen (section 5) ──────────────
  if (section === 5) {
    const canContinue = customExperiences.some(exp => exp.title.trim());

    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md md:max-w-xl bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col gap-6"
        >
          {/* Top navigation */}
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={goBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              type="button"
              onClick={async () => {
                await saveStepData(activeStep);
                navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: activeStep } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          {/* Timeline progress indicator */}
          <div className="w-full relative py-6 flex items-center justify-between px-1">
            <div className="absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-gray-200 -translate-y-1/2 z-0" />
            <div className="absolute top-1/2 left-[5%] w-[72%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
            {/* Circle 1 — Contact */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Contact size={20} />
            </div>
            {/* Circle 2 — Heart */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Heart size={20} />
            </div>
            {/* Circle 3 — BookOpen */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <BookOpen size={20} />
            </div>
            {/* Circle 4 — Brain */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0">
              <Brain size={20} />
            </div>
            {/* Circle 5 — Briefcase/Experiences (Active) */}
            <div className="z-10 w-11 h-11 rounded-full bg-[#5500cb] text-white flex items-center justify-center shadow-md select-none shrink-0 animate-pulse">
              <Briefcase size={20} />
            </div>
            {/* Circle 6 — Target */}
            <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
              <Target size={20} />
            </div>
          </div>

          {/* Heading */}
          <div className="text-left">
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-tight">
              Elaborate your experiences, if there are any at this stage. Add all your experiences.
            </h1>
          </div>

          <OnboardingRewardBanner currentProgress={progressPct} />

          {/* Custom Experience entries */}
          <div className="flex flex-col gap-8 w-full">
            {customExperiences.map((exp, i) => {
              const catKey = `exp-cat-${i}`;
              const domKey = `exp-dom-${i}`;
              const isCatOpen = openDropdown === catKey;
              const isDomOpen = openDropdown === domKey;

              const CATEGORY_ITEMS = [
                "Certification / Course",
                "Project",
                "Activity / Exposure",
                "Leadership",
                "Job / Internship",
                "Other"
              ];

              const toggleDropdown = (key: string) =>
                setOpenDropdown(prev => (prev === key ? null : key));

              const selectCategory = (val: string) => {
                const updated = [...customExperiences];
                updated[i] = { ...updated[i], category: val };
                setCustomExperiences(updated);
                setOpenDropdown(null);
              };

              const selectDomain = (val: string) => {
                const updated = [...customExperiences];
                updated[i] = { ...updated[i], domain: val };
                setCustomExperiences(updated);
                setOpenDropdown(null);
              };

              const updateField = (field: keyof CustomExperienceItem, val: string) => {
                const updated = [...customExperiences];
                updated[i] = { ...updated[i], [field]: val };
                setCustomExperiences(updated);
              };

              return (
                <div key={i} className="flex flex-col gap-4 border-b border-gray-100 pb-6 last:border-0 last:pb-0 relative w-full">
                  <div className="flex items-center justify-between w-full">
                    <p className="text-xs font-black tracking-widest text-gray-500 uppercase">
                      EXPERIENCE {String(i + 1).padStart(2, "0")}
                    </p>
                    {customExperiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setCustomExperiences(customExperiences.filter((_, j) => j !== i))}
                        className="text-xs text-red-500 hover:text-red-700 font-bold uppercase tracking-wider transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {/* Title input */}
                  <input
                    type="text"
                    value={exp.title}
                    onChange={e => updateField("title", e.target.value)}
                    placeholder="Experience title"
                    className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                  />

                  {/* Category dropdown */}
                  <div className="border-2 border-gray-200 rounded-xl overflow-visible bg-white relative w-full">
                    <button
                      type="button"
                      onClick={() => toggleDropdown(catKey)}
                      className="w-full flex items-center justify-between px-4 py-4 text-left"
                    >
                      <span className={`text-[15px] font-medium ${exp.category ? "text-gray-800" : "text-gray-400"}`}>
                        {exp.category || "Experience category"}
                      </span>
                      <svg
                        className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isCatOpen ? "rotate-180" : ""}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isCatOpen && (
                      <div className="border-t border-gray-100 bg-white max-h-56 overflow-y-auto w-full z-20">
                        {CATEGORY_ITEMS.map(cat => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => selectCategory(cat)}
                            className="w-full text-left px-4 py-2.5 flex items-center hover:bg-gray-50"
                          >
                            <span
                              className={`text-[15px] font-medium rounded-md px-2 py-0.5 ${
                                exp.category === cat
                                  ? "bg-[#5500cb]/15 text-[#5500cb] font-bold"
                                  : "text-gray-600 hover:text-gray-900"
                              }`}
                            >
                              {cat}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Domain dropdown */}
                  <div className="border-2 border-gray-200 rounded-xl overflow-visible bg-white relative w-full">
                    <button
                      type="button"
                      onClick={() => toggleDropdown(domKey)}
                      className="w-full flex items-center justify-between px-4 py-4 text-left"
                    >
                      <span className={`text-[15px] font-medium ${exp.domain ? "text-gray-800" : "text-gray-400"}`}>
                        {exp.domain || "Experience domain"}
                      </span>
                      <svg
                        className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isDomOpen ? "rotate-180" : ""}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isDomOpen && (
                      <div className="border-t border-gray-100 bg-white max-h-56 overflow-y-auto w-full z-20">
                        {[...DOMAIN_OPTIONS, "Other"].map(dom => (
                          <button
                            key={dom}
                            type="button"
                            onClick={() => selectDomain(dom)}
                            className="w-full text-left px-4 py-2.5 flex items-center hover:bg-gray-50"
                          >
                            <span
                              className={`text-[15px] font-medium rounded-md px-2 py-0.5 ${
                                exp.domain === dom
                                  ? "bg-[#5500cb]/15 text-[#5500cb] font-bold"
                                  : "text-gray-600 hover:text-gray-900"
                              }`}
                            >
                              {dom}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Dates input */}
                  <div className="grid grid-cols-2 gap-4 w-full">
                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-[11px] font-black tracking-widest text-gray-500 uppercase">
                        START DATE
                      </label>
                      <input
                        type="text"
                        value={exp.startDate}
                        onChange={e => updateField("startDate", e.target.value)}
                        placeholder="DD/MM/YY"
                        className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-[11px] font-black tracking-widest text-gray-500 uppercase">
                        END DATE
                      </label>
                      <input
                        type="text"
                        value={exp.endDate}
                        onChange={e => updateField("endDate", e.target.value)}
                        placeholder="DD/MM/YY"
                        className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  {/* Description input */}
                  <textarea
                    value={exp.description}
                    onChange={e => updateField("description", e.target.value)}
                    placeholder="Describe your experience"
                    className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-[15px] focus:outline-none focus:border-[#5500cb] transition-all placeholder:text-gray-400 min-h-[120px] resize-y"
                  />
                </div>
              );
            })}
          </div>

          {/* Add another experience button */}
          <button
            type="button"
            onClick={() => {
              setCustomExperiences([
                ...customExperiences,
                { title: "", category: "", domain: "", startDate: "", endDate: "", description: "" }
              ]);
            }}
            className="flex items-center gap-2 text-gray-800 font-black text-sm uppercase tracking-wider hover:text-[#5500cb] transition-colors self-start mt-2"
          >
            <span className="text-xl font-black">+</span> ADD ANOTHER EXPERIENCE
          </button>


          {/* Action buttons */}
          <div className="flex flex-col items-center gap-4 mt-2 w-full">
            <Button
              type="button"
              onClick={goNext}
              disabled={!canContinue}
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-6 rounded-xl font-bold tracking-wider text-sm sm:text-base transition-all shadow-lg shadow-purple-600/20 h-auto"
            >
              CONTINUE
            </Button>
            <button
              type="button"
              onClick={handleMarkForReview}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
            >
              {markedKeys.includes(getCurrentQuestionKey()) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto w-full">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl w-full space-y-6 my-auto">
          {/* Top navigation for default layout */}
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={goBack}
              className="p-2 text-foreground hover:bg-muted/80 rounded-full transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft size={24} className="text-gray-800" />
            </button>
            <button
              type="button"
              onClick={async () => {
                await saveStepData(activeStep);
                navigate("/onboarding/preview", { state: { from: "/onboarding/education", sectionName: activeStep } });
              }}
              className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-500 font-bold text-xs rounded-full uppercase tracking-wider transition-colors select-none"
            >
              PREVIEW
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="progress-step-label text-muted-foreground uppercase tracking-wider">
                {SECTION_LABELS[section]}
              </span>
              <span className="progress-step-counter text-muted-foreground">
                {section + 1} / {total}
              </span>
            </div>
            <div className="flex gap-1">
              {SECTION_LABELS.map((_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= section ? "bg-primary" : "bg-muted"}`} />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={section} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-6">

              {/* SECTION 0 — Academic Status */}
              {section === 0 && (
                <>
                  <SectionHeader icon={GraduationCap} title="Where are you in your studies right now?" subtitle="Helps us suggest the right next education + skill moves." />
                  <OnboardingRewardBanner currentProgress={progressPct} />
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-body text-foreground mb-2 block">Your current status *</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {STATUS_OPTIONS.map(o => (
                          <button key={o.value} type="button" onClick={() => setStatus(o.value)}
                            className={`text-left p-3 rounded-lg border-2 font-body text-sm transition-all ${
                              status === o.value ? "border-primary bg-primary/10 font-semibold" : "border-border hover:border-primary/30"
                            }`}>
                            {status === o.value && <CheckCircle2 size={14} className="inline mr-1.5 text-primary" />}
                            {o.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-body text-foreground mb-2 block">School / College / University name *</label>
                      <Input value={institution} onChange={e => setInstitution(e.target.value)} placeholder="e.g. Delhi Public School" className="h-11" />
                    </div>
                    <div>
                      <label className="text-sm font-body text-foreground mb-2 block">Board / University type</label>
                      <div className="flex flex-wrap gap-2">
                        {(status === "undergraduate" || status === "diploma" ? COLLEGE_TYPES : SCHOOL_BOARDS).map(b => (
                          <Chip key={b} active={boardType === b} onClick={() => setBoardType(boardType === b ? "" : b)}>{b}</Chip>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* SECTION 1 — Stream / Course */}
              {section === 1 && (
                <>
                  <SectionHeader icon={Layers} title={showStream ? "Which stream are you in?" : "Tell us about your program"} />
                  <OnboardingRewardBanner currentProgress={progressPct} />
                  {showStream && (
                    <div className="flex flex-wrap gap-2 justify-center">
                      {STREAMS.map(s => <Chip key={s} active={stream === s} onClick={() => setStream(s)}>{s}</Chip>)}
                    </div>
                  )}
                  {showCourseYear && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-body text-foreground mb-2 block">Course / Program *</label>
                        <Input value={course} onChange={e => setCourse(e.target.value)} placeholder="e.g. B.Tech Computer Science" className="h-11" />
                      </div>
                      <div>
                        <label className="text-sm font-body text-foreground mb-2 block">Which year? *</label>
                        <div className="flex flex-wrap gap-2">
                          {YEARS.map(y => <Chip key={y} active={year === y} onClick={() => setYear(y)}>{y}</Chip>)}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* SECTION 2 — Subjects [ARCHIVED — replaced by custom screen above that renders via early return] */}

              {/* SECTION 3 — Skills */}
              {section === 3 && (
                <>
                  <SectionHeader icon={Sparkles} title="What skills do you have?" subtitle="Add a few — we'll rate confidence next." />
                  <OnboardingRewardBanner currentProgress={progressPct} />
                  <div className="space-y-3">
                    {skills.map((s, i) => (
                      <div key={i} className="bg-card border border-border rounded-xl p-3 space-y-2">
                        <div className="flex gap-2">
                          <Input value={s.name} onChange={e => { const a = [...skills]; a[i].name = e.target.value; setSkills(a); }} placeholder="Skill (e.g. Python, Canva, Public Speaking)" className="h-11" />
                          {skills.length > 1 && <Button variant="ghost" size="icon" onClick={() => setSkills(skills.filter((_, j) => j !== i))}><X size={16} /></Button>}
                        </div>
                        {s.name.trim() && (
                          <div className="flex flex-wrap gap-1.5">
                            {CONFIDENCE.map(c => (
                              <button key={c} type="button" onClick={() => { const a = [...skills]; a[i].confidence = c; setSkills(a); }}
                                className={`px-3 py-1 rounded-full text-xs font-body capitalize border ${s.confidence === c ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground"}`}>
                                {c}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => setSkills([...skills, { name: "", confidence: "" }])}><Plus size={14} className="mr-1" /> Add skill</Button>
                  </div>
                </>
              )}

              {/* SECTION 4 & 5 — Redirect Placeholder */}
              {(section === 4 || section === 5) && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground font-body">Redirecting...</p>
                </div>
              )}

              {/* ARCHIVED: Old individual experience steps (Certifications, Projects, Activities, Leadership) */}
              {false && (
                <>
                  {/* Certifications */}
                  <SectionHeader icon={Trophy} title="Any certifications or online courses?" />
                  <div className="flex gap-3 justify-center">
                    <Chip active={hasCerts === true} onClick={() => setHasCerts(true)}>Yes</Chip>
                    <Chip active={hasCerts === false} onClick={() => setHasCerts(false)}>Not yet</Chip>
                  </div>
                  {hasCerts && (
                    <div className="space-y-3">
                      {certs.map((c, i) => (
                        <div key={i} className="bg-card border border-border rounded-xl p-3 space-y-2">
                          <Input value={c.course_name} onChange={e => { const a = [...certs]; a[i].course_name = e.target.value; setCerts(a); }} placeholder="Course name (e.g. Google Data Analytics)" className="h-11" />
                          <div className="grid grid-cols-2 gap-2">
                            <Input value={c.platform} onChange={e => { const a = [...certs]; a[i].platform = e.target.value; setCerts(a); }} placeholder="Platform" className="h-11" />
                            <Input value={c.completion_year} onChange={e => { const a = [...certs]; a[i].completion_year = e.target.value; setCerts(a); }} placeholder="Year" className="h-11" />
                          </div>
                          {certs.length > 1 && <Button variant="ghost" size="sm" onClick={() => setCerts(certs.filter((_, j) => j !== i))}><X size={14} /> Remove</Button>}
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => setCerts([...certs, { course_name: "", platform: "", completion_year: "" }])}><Plus size={14} className="mr-1" /> Add another</Button>
                    </div>
                  )}

                  {/* Projects */}
                  <SectionHeader icon={Building2} title="Have you worked on any projects?" />
                  <div className="flex gap-3 justify-center">
                    <Chip active={hasProjects === true} onClick={() => setHasProjects(true)}>Yes</Chip>
                    <Chip active={hasProjects === false} onClick={() => setHasProjects(false)}>Not yet</Chip>
                  </div>
                  {hasProjects && (
                    <div className="space-y-3">
                      {projects.map((p, i) => (
                        <div key={i} className="bg-card border border-border rounded-xl p-3 space-y-2">
                          <Input value={p.project_name} onChange={e => { const a = [...projects]; a[i].project_name = e.target.value; setProjects(a); }} placeholder="Project name" className="h-11" />
                          <Textarea value={p.description} onChange={e => { const a = [...projects]; a[i].description = e.target.value; setProjects(a); }} placeholder="Short description" />
                          <Input value={p.skills_used} onChange={e => { const a = [...projects]; a[i].skills_used = e.target.value; setProjects(a); }} placeholder="Skills used (comma-separated)" className="h-11" />
                          <Input value={p.link} onChange={e => { const a = [...projects]; a[i].link = e.target.value; setProjects(a); }} placeholder="Link (GitHub / Behance / Drive — optional)" className="h-11" />
                          {projects.length > 1 && <Button variant="ghost" size="sm" onClick={() => setProjects(projects.filter((_, j) => j !== i))}><X size={14} /> Remove</Button>}
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => setProjects([...projects, { project_name: "", description: "", skills_used: "", link: "" }])}><Plus size={14} className="mr-1" /> Add project</Button>
                    </div>
                  )}

                  {/* Activities */}
                  <SectionHeader icon={Users} title="Activities & exposure" subtitle="Hackathons, clubs, sports — anything you've shown up for." />
                  <div>
                    <label className="text-sm font-body text-foreground mb-2 block">What have you participated in?</label>
                    <div className="flex flex-wrap gap-2">
                      {ACTIVITY_OPTIONS.map(a => <Chip key={a} active={activityTypes.includes(a)} onClick={() => toggleArr(activityTypes, a, setActivityTypes)}>{a}</Chip>)}
                    </div>
                  </div>
                  {activityTypes.length > 0 && !activityTypes.includes("None") && (
                    <div className="space-y-3">
                      <p className="text-sm font-body text-foreground">Add details (optional)</p>
                      {activities.map((a, i) => (
                        <div key={i} className="bg-card border border-border rounded-xl p-3 space-y-2">
                          <Input value={a.title} onChange={e => { const arr = [...activities]; arr[i].title = e.target.value; setActivities(arr); }} placeholder="Event / activity title" className="h-11" />
                          <div className="grid grid-cols-2 gap-2">
                            <Input value={a.activity_type} onChange={e => { const arr = [...activities]; arr[i].activity_type = e.target.value; setActivities(arr); }} placeholder="Type" className="h-11" />
                            <Input value={a.year} onChange={e => { const arr = [...activities]; arr[i].year = e.target.value; setActivities(arr); }} placeholder="Year" className="h-11" />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <Input value={a.role} onChange={e => { const arr = [...activities]; arr[i].role = e.target.value; setActivities(arr); }} placeholder="Your role" className="h-11" />
                            <Input value={a.achievement} onChange={e => { const arr = [...activities]; arr[i].achievement = e.target.value; setActivities(arr); }} placeholder="Achievement (optional)" className="h-11" />
                          </div>
                          {activities.length > 1 && <Button variant="ghost" size="sm" onClick={() => setActivities(activities.filter((_, j) => j !== i))}><X size={14} /> Remove</Button>}
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => setActivities([...activities, { activity_type: "", title: "", role: "", year: "", achievement: "" }])}><Plus size={14} className="mr-1" /> Add another</Button>
                    </div>
                  )}

                  {/* Leadership */}
                  <SectionHeader icon={Trophy} title="Any leadership positions?" subtitle="Class rep, club head, house captain — anything counts." />
                  <div className="flex gap-3 justify-center">
                    <Chip active={hasLead === true} onClick={() => setHasLead(true)}>Yes</Chip>
                    <Chip active={hasLead === false} onClick={() => setHasLead(false)}>Not yet</Chip>
                  </div>
                  {hasLead && (
                    <div className="space-y-3">
                      {leads.map((l, i) => (
                        <div key={i} className="bg-card border border-border rounded-xl p-3 space-y-2">
                          <Input value={l.position_title} onChange={e => { const a = [...leads]; a[i].position_title = e.target.value; setLeads(a); }} placeholder="Position title" className="h-11" />
                          <Input value={l.organization} onChange={e => { const a = [...leads]; a[i].organization = e.target.value; setLeads(a); }} placeholder="Organization / group" className="h-11" />
                          <Input value={l.duration} onChange={e => { const a = [...leads]; a[i].duration = e.target.value; setLeads(a); }} placeholder="Duration (e.g. 2024–2025)" className="h-11" />
                          <Textarea value={l.description} onChange={e => { const a = [...leads]; a[i].description = e.target.value; setLeads(a); }} placeholder="What did you do? (short)" />
                          {leads.length > 1 && <Button variant="ghost" size="sm" onClick={() => setLeads(leads.filter((_, j) => j !== i))}><X size={14} /> Remove</Button>}
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => setLeads([...leads, { position_title: "", organization: "", duration: "", description: "" }])}><Plus size={14} className="mr-1" /> Add another</Button>
                    </div>
                  )}
                </>
              )}

              {/* SECTION 6 — Goals */}
              {section === 6 && (
                <>
                  <SectionHeader icon={Target} title="What are you preparing for & how can we help?" />
                  <OnboardingRewardBanner currentProgress={progressPct} />
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-body text-foreground mb-2 block">Currently preparing for</label>
                      <div className="flex flex-wrap gap-2">
                        {PREP_OPTIONS.map(p => <Chip key={p} active={preparing.includes(p)} onClick={() => toggleArr(preparing, p, setPreparing)}>{p}</Chip>)}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-body text-foreground mb-2 block">What kind of help do you want from myRaaha? *</label>
                      <div className="flex flex-wrap gap-2">
                        {HELP_OPTIONS.map(h => <Chip key={h} active={helpWith.includes(h)} onClick={() => toggleArr(helpWith, h, setHelpWith)}>{h}</Chip>)}
                      </div>
                    </div>
                  </div>
                </>
              )}



            </motion.div>
          </AnimatePresence>


          <div className="flex flex-col items-center gap-4 pt-2">
            <div className="flex justify-between w-full">
              <Button variant="ghost" onClick={goBack} className="font-body h-[48px] min-h-[48px] px-4 rounded-full">
                <ArrowLeft size={18} /> Back
              </Button>
              <Button onClick={goNext} disabled={!canNext() || submitting}
                className="bg-primary text-white rounded-full h-[52px] min-h-[52px] px-8 font-body font-semibold hover:bg-primary/95 disabled:opacity-50">
                {submitting ? "Saving..." : section === total - 1 ? "Finish" : "Next"} <ArrowRight size={18} className="ml-1.5" />
              </Button>
            </div>
            <button
              type="button"
              onClick={handleMarkForReview}
              className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline py-2"
            >
              {markedKeys.includes(getCurrentQuestionKey()) ? "UNMARK FROM REVIEW" : "MARK FOR REVIEW"}
            </button>
          </div>
        </motion.div>
    </div>
  );
};

export default EducationalStatus;
// End of EducationalStatus onboarding component
