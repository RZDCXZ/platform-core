"use client";

import { DocumentEditor } from "./document-editor";
import { DocumentList } from "./document-list";

export function DocumentContent() {
  return (
    <div className="min-h-0 w-full flex-1">
      <div className="bg-card border-border shadow-card flex h-full min-h-0 w-full flex-row items-stretch rounded-sm border">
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
