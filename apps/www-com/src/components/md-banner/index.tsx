"use client";

import MdPage from "src/components/md-page";

interface ComponentProps {
  content: string;
  className?: string;
}

export default function MdBanner({ content }: ComponentProps) {
  return (
    <div className="flex w-full max-w-[860px] justify-center">
      <MdPage content={content} />
    </div>
  );
}
