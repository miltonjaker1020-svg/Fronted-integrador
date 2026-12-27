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
import { useCustomIcons } from "../data/customIcons.js";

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
  const customIcons = useCustomIcons();

  if (typeof name === "string") {
    if (name.startsWith("data:image/")) {
      return (
        <img
          src={name}
          alt="Icono de etapa"
          draggable={false}
          className={`${className} object-contain select-none pointer-events-none rounded-[4px]`}
        />
      );
    }

    const customMatch = customIcons.find((icon) => icon.id === name);
    if (customMatch) {
      return (
        <img
          src={customMatch.dataUrl}
          alt={customMatch.label}
          draggable={false}
          className={`${className} object-contain select-none pointer-events-none rounded-[4px]`}
        />
      );
    }
  }

  const Icon = getStageIconComponent(name);
  return <Icon className={className} />;
}
