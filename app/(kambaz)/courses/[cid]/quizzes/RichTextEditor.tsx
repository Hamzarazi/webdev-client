"use client";
import { useEffect, useRef } from "react";
const listStyles = "[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6";
const COMMANDS: [string, string][] = [
  ["bold", "B"],
  ["italic", "I"],
  ["underline", "U"],
  ["insertUnorderedList", "• List"],
  ["insertOrderedList", "1. List"],
];
// Small WYSIWYG editor: a contentEditable area plus a formatting toolbar, value is HTML
export default function RichTextEditor({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Only write the DOM when the value changed from outside, so the cursor does not jump while typing
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== (value ?? "")) {
      ref.current.innerHTML = value ?? "";
    }
  }, [value]);
  const run = (command: string) => {
    ref.current?.focus();
    document.execCommand(command);
    onChange(ref.current?.innerHTML ?? "");
  };
  return (
    <div className="rounded border border-neutral-300 bg-white">
      <div className="flex flex-wrap gap-1 border-b border-neutral-200 bg-neutral-50 p-1">
        {COMMANDS.map(([command, text]) => (
          <button
            key={command}
            type="button"
            title={command}
            onMouseDown={(e) => {
              e.preventDefault();
              run(command);
            }}
            className="rounded px-2 py-0.5 text-sm hover:bg-neutral-200"
          >
            {text}
          </button>
        ))}
      </div>
      <div
        id={id}
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={placeholder}
        data-placeholder={placeholder}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className={`min-h-[110px] p-2 outline-none empty:before:text-neutral-400 empty:before:content-[attr(data-placeholder)] ${listStyles}`}
      />
    </div>
  );
}
export function HtmlView({ html, className = "" }: { html: string; className?: string }) {
  return <div className={`${listStyles} ${className}`} dangerouslySetInnerHTML={{ __html: html || "" }} />;
}
