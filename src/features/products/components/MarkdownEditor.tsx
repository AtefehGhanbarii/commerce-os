"use client";

import { useRef, useState } from "react";
import { MarkdownContent } from "./MarkdownContent";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
}

type EditorTab = "edit" | "preview";

export function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>("edit");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function insertMarkdown(prefix: string, suffix = "") {
    const textarea = textareaRef.current;

    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const selectedText = value.slice(start, end);
    const nextValue =
      value.slice(0, start) + prefix + selectedText + suffix + value.slice(end);

    onChange(nextValue);

    requestAnimationFrame(() => {
      textarea.focus();

      const cursorPosition =
        selectedText.length > 0
          ? start + prefix.length + selectedText.length + suffix.length
          : start + prefix.length;

      textarea.setSelectionRange(cursorPosition, cursorPosition);
    });
  }

  function insertLinePrefix(prefix: string) {
    const textarea = textareaRef.current;

    if (!textarea) return;

    const start = textarea.selectionStart;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;

    const nextValue =
      value.slice(0, lineStart) + prefix + value.slice(lineStart);

    onChange(nextValue);

    requestAnimationFrame(() => {
      textarea.focus();
      const position = start + prefix.length;
      textarea.setSelectionRange(position, position);
    });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface p-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className={`rounded-lg px-3 py-2 text-xs font-medium ${
              activeTab === "edit"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            ویرایش
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`rounded-lg px-3 py-2 text-xs font-medium ${
              activeTab === "preview"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            پیش‌نمایش
          </button>
        </div>

        <span className="text-xs text-muted-foreground">
          قالب‌بندی توضیحات محصول
        </span>
      </div>

      {activeTab === "edit" ? (
        <>
          <div className="flex flex-wrap gap-2 border-b border-border p-3">
            <button
              type="button"
              onClick={() => insertLinePrefix("## ")}
              className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground hover:bg-surface"
            >
              عنوان اصلی
            </button>

            <button
              type="button"
              onClick={() => insertLinePrefix("### ")}
              className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground hover:bg-surface"
            >
              زیرعنوان
            </button>

            <button
              type="button"
              onClick={() => insertMarkdown("**", "**")}
              className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground hover:bg-surface"
            >
              متن ضخیم
            </button>

            <button
              type="button"
              onClick={() => insertLinePrefix("- ")}
              className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground hover:bg-surface"
            >
              فهرست نقطه‌ای
            </button>

            <button
              type="button"
              onClick={() => insertLinePrefix("1. ")}
              className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground hover:bg-surface"
            >
              فهرست شماره‌ای
            </button>

            <button
              type="button"
              onClick={() => insertLinePrefix("> ")}
              className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground hover:bg-surface"
            >
              نقل‌قول
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={14}
            dir="rtl"
            placeholder="توضیحات کامل محصول را اینجا وارد کنید..."
            className="w-full resize-y bg-background p-4 text-sm leading-8 text-foreground outline-none placeholder:text-muted-foreground"
          />

          <p className="border-t border-border bg-surface px-4 py-2 text-xs leading-6 text-muted-foreground">
            برای قالب‌بندی می‌توانی از دکمه‌های بالا استفاده کنی یا نشانه‌های
            Markdown را مستقیماً بنویسی.
          </p>
        </>
      ) : (
        <div className="min-h-72 p-4 sm:p-6">
          {value.trim() ? (
            <MarkdownContent content={value} />
          ) : (
            <p className="text-sm text-muted-foreground">
              هنوز توضیحی برای نمایش وجود ندارد.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
