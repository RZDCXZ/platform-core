import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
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
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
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
        ],
      }}
    >
      <BulkUploadAudioTrackProvider id={id}>
        <BulkUploadAudioTrack />
      </BulkUploadAudioTrackProvider>
    </ContentContainer>
  );
}
