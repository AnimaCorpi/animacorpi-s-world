import React from "react";
import ReactMarkdown from "react-markdown";
import { looksLikeHtml, sanitizeHtml } from "@/lib/sanitize";

export default function MarkdownContent({ content, className = "" }) {
  const text = String(content ?? "");

  if (looksLikeHtml(text)) {
    return (
      <div
        className={className}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(text) }}
      />
    );
  }

  return (
    <div className={className}>
      <ReactMarkdown>{text}</ReactMarkdown>
    </div>
  );
}