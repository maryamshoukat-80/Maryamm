import React from "react";
import { BookOpen, CheckCircle, Flame, Star, Award } from "lucide-react";
import { Lesson } from "../types";

interface LessonCardProps {
  lesson: Lesson;
  isActive: boolean;
  isCompleted: boolean;
  onSelect: () => void;
}

export const LessonCard: React.FC<LessonCardProps> = ({
  lesson,
  isActive,
  isCompleted,
  onSelect,
}) => {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Basics":
        return "bg-emerald-950/35 text-emerald-400 border-emerald-900/60";
      case "Logic":
        return "bg-sky-950/35 text-sky-400 border-sky-900/60";
      case "Structures":
        return "bg-indigo-950/35 text-indigo-400 border-indigo-900/60";
      case "Game milestones":
        return "bg-amber-950/35 text-amber-400 border-amber-900/60";
      default:
        return "bg-[#1A202C] text-[#A0AEC0] border-[#2D3748]";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Basics":
        return <BookOpen className="w-3.5 h-3.5 text-emerald-400" />;
      case "Logic":
        return <Flame className="w-3.5 h-3.5 text-sky-400" />;
      case "Structures":
        return <Star className="w-3.5 h-3.5 text-indigo-400" />;
      case "Game milestones":
        return <Award className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <BookOpen className="w-3.5 h-3.5 text-[#A0AEC0]" />;
    }
  };

  return (
    <button
      id={`lesson-card-${lesson.id}`}
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex flex-col gap-2.5 outline-none cursor-pointer group ${
        isActive
          ? "bg-[#6366F1]/15 text-white border-l-4 border-l-[#6366F1] border-[#2D3748] shadow-md"
          : isCompleted
          ? "bg-[#151921]/60 hover:bg-[#1A202C]/80 border-[#2D3748] text-[#CBD5E0]"
          : "bg-[#151921] hover:bg-[#1C2330] border-[#2D3748]/70 text-[#CBD5E0]/90"
      }`}
    >
      <div className="flex items-center justify-between w-full gap-2">
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border flex items-center gap-1.5 ${
            isActive
              ? "bg-[#6366F1]/20 text-white border-[#6366F1]/30"
              : getCategoryColor(lesson.category)
          }`}
        >
          {getCategoryIcon(lesson.category)}
          {lesson.category}
        </span>

        {isCompleted && (
          <CheckCircle className="w-4 h-4 text-[#68D391] shrink-0" />
        )}
      </div>

      <div>
        <h3 className={`font-semibold text-xs md:text-sm ${isActive ? "text-white" : "text-[#E2E8F0] group-hover:text-white"}`}>
          {lesson.title}
        </h3>
        <p className={`text-[11px] mt-1 line-clamp-2 ${isActive ? "text-[#A0AEC0]" : "text-[#718096] group-hover:text-[#A0AEC0]"}`}>
          {lesson.objective}
        </p>
      </div>
    </button>
  );
};
