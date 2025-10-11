import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PageTitle } from "@/components/page-title/page-title";
import { routes } from "@/lib/route";

import { BulkUploadAudioTrack } from "./bulk-upload-audio-track";
import { BulkUploadAudioTrackProvider } from "./use-bulk-upload-audio-track";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "批量上传音乐 - Portal",
};

export default async function BulkUploadAudioTrackPage() {
  const { data: result } = await getPartnerByCurrentUser();
  if (!result) {
    return notFound();
  }
  const id = result.id || "";

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "曲库",
            path: routes.apps.mm.audioTrack.index.path,
          },
          {
            label: "曲库",
            path: routes.apps.mm.audioTrack.index.path,
          },
          {
            label: "上传音乐",
            active: true,
          },
        ]}
      />
      <div className="flex grow flex-col gap-y-6 overflow-hidden">
        <BulkUploadAudioTrackProvider id={id}>
          <BulkUploadAudioTrack />
        </BulkUploadAudioTrackProvider>
      </div>
    </div>
  );
}
