import { Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import { listDocumentAction } from "./action";
import { DocumentContent } from "./document-content";
import { DocumentProvider } from "./use-document";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - 文档设置 - Portal",
};

export default async function Page() {
  const documentsResult = await listDocumentAction({ limit: 1000 });
  const documents = documentsResult.success
    ? (documentsResult.data?.result ?? [])
    : [];

  return (
    <DocumentProvider documents={documents}>
      <div className="flex h-[calc(100vh-144px)] flex-col overflow-hidden">
        <PageTitle
          breadCrumbItems={[
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "文档设置",
              active: true,
            },
          ]}
        />
        <DocumentContent />
      </div>
    </DocumentProvider>
  );
}
