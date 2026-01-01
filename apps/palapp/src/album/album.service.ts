import {
  AudioTrack,
  getAlbum,
  getVirtualDevice,
  listAccessPolicy,
  ListAccessPolicyData,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable, NotFoundException } from "@nestjs/common";

import { errCodes } from "src/common";
import { SerialNumber } from "src/device";

import { PalAppListAlbumQuery } from "./dto/list-album.dto";
import { PalAppAlbum } from "./entities/album.entity";
import { PalAppAudioTrack } from "./entities/audio-track.entity";

export type ListAlbumResult = {
  list: PalAppAlbum[];
  count: number;
};

export type ListAudioTrackResult = {
  list: PalAppAudioTrack[];
  count: number;
};

@Injectable()
export class AlbumService {
  async list(
    query: PalAppListAlbumQuery,
    scope: string,
  ): Promise<ListAlbumResult> {
    const { characterId, virtualDeviceId, ...rest } = query;
    const scopes: string[] = [];
    if (characterId) {
      scopes.push(`CHARACTER:${characterId}`);
    } else {
      scopes.push(`USER_SCOPE:${scope}`);
    }

    if (virtualDeviceId) {
      const virtualDeviceResult = await getVirtualDevice({
        path: { searchCriteria: virtualDeviceId },
      });
      const virtualDevice = virtualDeviceResult.data;
      const { deviceSn } = virtualDevice;
      deviceSn &&
        scopes.push(
          `DEVICE_SERIES_CODE:${SerialNumber.decodeSn(deviceSn).model.toString()}`,
        );
    }
    const accessPoliciesRes = await listAccessPolicy({
      query: {
        scopes,
        resourceType: "ALBUM",
        populate: true,
        ...rest,
      } as ListAccessPolicyData,
    });

    const list = accessPoliciesRes.data.map(({ album }) =>
      PalAppAlbum.transToInstance(album),
    );
    const count = Number(
      accessPoliciesRes.response.headers.get("x-total-count"),
    );
    return { list, count };
  }

  async get(id: string): Promise<PalAppAlbum> {
    const res = await getAlbum({
      path: {
        albumId: id,
      },
    });
    return PalAppAlbum.transToInstance(res.data);
  }

  async listAudioTracks(id: string): Promise<ListAudioTrackResult> {
    const accessPoliciesRes = await listAccessPolicy({
      query: {
        scopes: [`ALBUM:${id}`],
        resourceType: "AUDIO_TRACK",
        populate: true,
        _limit: 1000,
      },
    });
    const list = accessPoliciesRes.data.map(({ audioTrack }) =>
      PalAppAudioTrack.transToInstance(audioTrack),
    );
    const count = Number(
      accessPoliciesRes.response.headers.get("x-total-count"),
    );
    return { list, count };
  }

  async getAudioTrack(
    albumId: string,
    audioTrackId: string,
  ): Promise<AudioTrack> {
    const accessPoliciesRes = await listAccessPolicy({
      query: {
        scopes: [`ALBUM:${albumId}`],
        resourceType: "AUDIO_TRACK",
        resource: audioTrackId,
        populate: true,
        _limit: 1,
        _count: false,
      },
    });
    if (!accessPoliciesRes.data.length) {
      throw new NotFoundException({
        code: errCodes.AUDIO_TRACK_NOT_FOUND,
        message: `Audio track ${audioTrackId} is not a member of album ${albumId}.`,
        details: [
          {
            field: "audioTrackId",
            message: `Audio track ${audioTrackId} is not a member of album ${albumId}.`,
          },
        ],
      });
    }
    const track = accessPoliciesRes.data.map(({ audioTrack }) => audioTrack)[0];
    return PalAppAudioTrack.transToInstance(track);
  }
}
