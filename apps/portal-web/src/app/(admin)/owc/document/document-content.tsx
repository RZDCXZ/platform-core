"use client";

import { DocumentEditor } from "./document-editor";
import { DocumentList } from "./document-list";

export function DocumentContent() {
  return (
    <div className="w-full flex-1 overflow-hidden">
      <div className="bg-card border-border flex h-full w-full flex-row items-stretch overflow-hidden rounded-sm border">
        {/* 左侧文档列表 */}
        <div className="flex w-[200px] flex-col">
          <DocumentList />
        </div>

        {/* 右侧编辑器 */}
        <div className="h-full grow overflow-auto border-l">
          <div className="h-full w-full p-5">
            <DocumentEditor />
          </div>
        </div>
      </div>
    </div>
  );
}
