"use client";

import { Autolinker } from "autolinker";
import DOMPurify from "isomorphic-dompurify";
interface AutoLinkTextProps {
  text: string;
}

export function AutoLinkText({ text }: AutoLinkTextProps) {
  const html = Autolinker.link(text, {
    newWindow: true,
    className: "text-blue-600 underline hover:text-blue-800",
  });

  return (
    <span
      dangerouslySetInnerHTML={{
        __html: DOMPurify.sanitize(html,
          {
            ADD_ATTR: ["target", "rel"],
          }
        ),
      }}
    />
  );
}
