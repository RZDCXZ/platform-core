"use client";

import { PackageOpen } from "lucide-react";

import type { AccessPolicy } from "@/features/access-policy";

interface AccessPolicyDebugInfoProps {
  policy: AccessPolicy;
}

export function AccessPolicyDebugInfo({ policy }: AccessPolicyDebugInfoProps) {
  // 排除前端 populate 的关联字段,只保留后端返回的核心数据
  const corePolicy = {
    displayName: policy.displayName,
    title: policy.title,
    scopeLevel: policy.scopeLevel,
    scope: policy.scope,
    resourceType: policy.resourceType,
    resource: policy.resource,
    displayOrder: policy.displayOrder,
    filters: policy.filters,
    discription: policy.discription,
    thumbnail: policy.thumbnail,
    createAt: policy.createAt,
    updateAt: policy.updateAt,
    id: policy.id,
  };

  return (
    <div className="text-sm">
      {policy ? (
        <pre className="whitespace-pre-wrap break-words">
          {JSON.stringify(corePolicy, null, 2)}
        </pre>
      ) : (
        <div className="text-foreground/60 gap-4.5 min-h-50 flex flex-col items-center justify-center">
          <PackageOpen size={24} />
          暂无数据
        </div>
      )}
    </div>
  );
}
