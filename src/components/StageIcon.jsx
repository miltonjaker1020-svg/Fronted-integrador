import React from "react";
import {
  ClipboardList,
  FileUp,
  PenTool,
  Code,
  BookOpen,
  Users,
  Calendar,
  Briefcase,
  Award,
  CheckCircle2,
} from "lucide-react";

const ICON_MAP = {
  "clipboard-list": ClipboardList,
  "file-up": FileUp,
  "pen-tool": PenTool,
  code: Code,
  "book-open": BookOpen,
  users: Users,
  calendar: Calendar,
  briefcase: Briefcase,
  award: Award,
  "check-circle": CheckCircle2,
};

export function getStageIconComponent(iconName) {
  return ICON_MAP[iconName] || ClipboardList;
}

export default function StageIcon({ name, className = "w-5 h-5" }) {
  const Icon = getStageIconComponent(name);
  return <Icon className={className} />;
}
