"use server";

import { revalidatePath } from "next/cache";

import { updateAudioTrack } from "@/features/audio-track";
import { UpdateAudioTrackDto } from "@/features/audio-track/type";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const updateAudioTrackAction = makeAction(
  async (id: string, dto: UpdateAudioTrackDto) => {
    const updated = await updateAudioTrack(id, dto);
    revalidatePath(routes.apps.mm.audioTrack.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.mm.audioTrack.edit],
    },
  },
);
