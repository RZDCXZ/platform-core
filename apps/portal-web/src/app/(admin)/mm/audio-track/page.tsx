import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "曲库 - 曲库 - Portal",
};

export default async function Page() {

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "曲库",
            path: routes.apps.dlm.index.path,
          },
          {
            label: "曲库",
            active: true,
          },
        ]}
      />
        曲库
    </div>
  );
}
