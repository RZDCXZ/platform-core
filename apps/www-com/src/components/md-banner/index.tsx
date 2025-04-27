"use client";

import MdPage from "src/components/md-page";

interface ComponentProps {
  content: string;
  className?: string;
}

export default function MdBanner({ content }: ComponentProps) {
  return (
    <div className="w-full flex justify-center max-w-[860px]">
      <MdPage content={content} />
    </div>
  );
}
