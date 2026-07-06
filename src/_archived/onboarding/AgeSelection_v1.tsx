import React from "react";
import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AgeSelectionV1Props {
  answers: Record<string, string>;
  selectedAge: string;
  ageOptions: Array<{ label: string; value: string }>;
  handleBack: () => void;
  handleFieldChange: (field: string, value: string) => void;
  handleNext: () => void;
  canNext: boolean;
  toast: (config: { description: string }) => void;
  Contact: any;
  Heart: any;
  BookOpen: any;
  Brain: any;
  Compass: any;
  Target: any;
}

export const AgeSelectionV1: React.FC<AgeSelectionV1Props> = ({
  answers,
  selectedAge,
  ageOptions,
  handleBack,
  handleFieldChange,
  handleNext,
  canNext,
  toast,
  Contact,
  Heart,
  BookOpen,
  Brain,
  Compass,
  Target
}) => {
  const isMarked = answers.marked_for_review === "true";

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
            onClick={() => {
              toast({
                description: `Preview: Age - ${selectedAge || "None"}`
              });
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
          <div className="absolute top-1/2 left-[5%] w-[16%] h-[2px] bg-[#5500cb] -translate-y-1/2 z-0" />
          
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
            <Brain size={20} />
          </div>

          {/* Circle 5 */}
          <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
            <Compass size={20} />
          </div>

          {/* Circle 6 */}
          <div className="z-10 w-11 h-11 rounded-full bg-white border-2 border-gray-300 text-gray-400 flex items-center justify-center select-none shrink-0">
            <Target size={20} />
          </div>
        </div>

        {/* Heading */}
        <div className="text-left">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight mt-4">
            What is your age?
          </h1>
        </div>

        {/* Options List */}
        <div className="flex flex-col gap-3">
          {ageOptions.map((opt) => {
            const isSelected = selectedAge === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => handleFieldChange("age_group", opt.value)}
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
            disabled={!selectedAge}
            className="w-full bg-[#5500cb] hover:bg-[#4500a8] disabled:opacity-50 active:scale-[0.99] text-white py-6 rounded-xl font-bold tracking-wider text-sm sm:text-base transition-all shadow-lg shadow-purple-600/20 h-auto"
          >
            CONTINUE
          </Button>
          
          <button
            onClick={() => {
              const nextVal = !isMarked;
              handleFieldChange("marked_for_review", nextVal.toString());
              toast({
                description: nextVal ? "Marked for review" : "Unmarked from review"
              });
            }}
            className="font-bold text-xs tracking-wider transition-colors uppercase border-none bg-transparent text-[#5500cb] hover:text-[#4500a8] hover:underline"
          >
            MARK FOR REVIEW
          </button>
        </div>
      </motion.div>
    </div>
  );
};
