"use client";

import { BaseSheet } from "@/components/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AccessPolicyBasicInfo } from "./access-policy-basic-info";
import { AccessPolicyDebugInfo } from "./access-policy-debug-info";
import { useAccessPolicy } from "./use-access-policy";

export function AccessPolicyDetailDrawer() {
  const { selectedPolicy, setSelectedPolicy } = useAccessPolicy();

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedPolicy(undefined);
    }
  };

  return (
    <BaseSheet
      open={!!selectedPolicy}
      onOpenChange={handleOpenChange}
      title="查看详情"
    >
      {selectedPolicy && (
        <Tabs
          defaultValue="basic"
          className="flex h-[calc(100vh-52px)] flex-col"
        >
          <div className="bg-background sticky top-0 z-10 px-5 pt-4">
            <TabsList className="bg-background gap-4 !p-0">
              <TabsTrigger
                className="!bg-background data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer border-x-0 border-t-0 px-4 text-sm !shadow-none"
                value="basic"
              >
                基本信息
              </TabsTrigger>
              <TabsTrigger
                className="!bg-background data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer border-x-0 border-t-0 px-4 text-sm !shadow-none"
                value="debug"
              >
                调试信息
              </TabsTrigger>
            </TabsList>
          </div>
          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            <TabsContent value="basic" className="px-5 pb-5 pt-6">
              <AccessPolicyBasicInfo policy={selectedPolicy} />
            </TabsContent>
            <TabsContent value="debug" className="px-5 pb-5 pt-6">
              <AccessPolicyDebugInfo policy={selectedPolicy} />
            </TabsContent>
          </div>
        </Tabs>
      )}
    </BaseSheet>
  );
}
