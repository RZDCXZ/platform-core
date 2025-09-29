"use client";

import { FaqEditor } from "./faq-editor";
import { FaqList } from "./faq-list";

export function FaqContent() {
  return (
    <div className="w-full flex-1 overflow-hidden">
      <div className="bg-card border-border flex h-full w-full flex-row items-stretch overflow-hidden rounded-sm border">
        {/* 左侧分类列表 */}
        <div className="w-70 flex flex-shrink-0 flex-col">
          <FaqList />
        </div>

        {/* 右侧 */}
        <div className="h-full grow overflow-auto border-l">
          <div className="h-full w-full p-5">
            <FaqEditor />
          </div>
        </div>
      </div>
    </div>
  );
}
