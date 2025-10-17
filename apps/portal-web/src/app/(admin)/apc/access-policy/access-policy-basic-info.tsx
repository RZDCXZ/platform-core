"use client";

import { DescriptionItem } from "@/components/description";
import { FilePreview, FileTypes } from "@/components/file-preview";
import {
  type AccessPolicy,
  toScopeLevelText,
  toResourceTypeText,
  getScopeDisplay,
  getResourceDisplay,
} from "@/features/access-policy";

interface AccessPolicyBasicInfoProps {
  policy: AccessPolicy;
}

export function AccessPolicyBasicInfo({ policy }: AccessPolicyBasicInfoProps) {
  const scopeDisplay = getScopeDisplay(policy);
  const resourceDisplay = getResourceDisplay(policy);

  return (
    <div className="flex flex-col gap-6 break-words text-sm">
      <DescriptionItem label="策略ID">{policy.id || "--"}</DescriptionItem>

      <DescriptionItem label="标题">{policy.title || "--"}</DescriptionItem>

      <DescriptionItem label="范围类型">
        {toScopeLevelText(policy.scopeLevel)}
      </DescriptionItem>

      <DescriptionItem label="范围">
        <div className="flex items-center">
          <div>{scopeDisplay.name || "--"}</div>
          {scopeDisplay.idText !== "--" && (
            <div className="text-foreground/40 text-xs">
              {scopeDisplay.idText}
            </div>
          )}
        </div>
      </DescriptionItem>

      <DescriptionItem label="资源类型">
        {toResourceTypeText(policy.resourceType)}
      </DescriptionItem>

      <DescriptionItem label="资源">
        <div className="flex items-center gap-1">
          <div>{resourceDisplay.name || "--"}</div>
          {resourceDisplay.idText !== "--" && (
            <div className="text-foreground/40 text-xs">
              {resourceDisplay.idText}
            </div>
          )}
        </div>
      </DescriptionItem>

      <DescriptionItem label="显示顺序">
        {policy.displayOrder ?? "--"}
      </DescriptionItem>

      <DescriptionItem label="筛选参数">
        {policy.filters && policy.filters.length > 0 ? (
          <pre className="whitespace-pre-wrap text-sm">
            {JSON.stringify(policy.filters, null, 2)}
          </pre>
        ) : (
          "--"
        )}
      </DescriptionItem>

      <DescriptionItem label="描述">
        {policy.discription || "--"}
      </DescriptionItem>

      <DescriptionItem label="缩略图">
        {policy.thumbnail ? (
          <FilePreview
            file={policy.thumbnail}
            fileType={FileTypes.IMAGE}
            className="h-30 w-30 rounded"
          />
        ) : (
          "--"
        )}
      </DescriptionItem>
    </div>
  );
}
