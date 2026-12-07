"use client";

import { usePathname } from "next/navigation";

const LABELS: Record<string, string> = { people: "People" };

export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  // /courses/<cid>/<section>/... : nested pages (quiz editor, assignment editor) keep the section name
  const section = pathname.split("/")[3] ?? "";
  const label = LABELS[section] ?? section.charAt(0).toUpperCase() + section.slice(1);
  return (
    <span id="wd-breadcrumb">
      {course?.name} &gt; {label}
    </span>
  );
}
