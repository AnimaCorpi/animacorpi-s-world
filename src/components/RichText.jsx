import React, { useMemo } from "react";
import { toSafeHtml } from "@/lib/sanitize";

export default function RichText({ content, className = "", style }) {
  const html = useMemo(() => toSafeHtml(content), [content]);

  return (
    <div
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}