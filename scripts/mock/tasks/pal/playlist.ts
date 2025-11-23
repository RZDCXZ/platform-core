import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createPlaylist,
  CreatePlaylistDto,
  listAlbums,
  listAudioTracks,
  listVirtualDevices,
} from "@haivivi/pal-sdk-ts-fetch";
import { getUsersWithToken } from "../index";

const MAX_RETRY = 10;
export const cookPlaylists = async (count: number = 50) => {
  const users = await getUsersWithToken();
  const albumResp = await listAlbums({ query: { _limit: 50 } });
  const audioTrackResp = await listAudioTracks({ query: { _limit: 50 } });
  const virtualDeviceResp = await listVirtualDevices({ query: { _limit: 50 } });
  const albumIds = albumResp.data.map((item) => item.id);
  const audioTrackIds = audioTrackResp.data.map((item) => item.id);
  const virtualDeviceIds = virtualDeviceResp.data.map((item) => item.id);
  // 由于virtualDeviceId和albumId有唯一索引 需要避免创建失败
  const idSet = new Set<string>();

  let currentAlbumIndex = 0;
  for (let i = 0; i < count; i++) {
    const vdId = virtualDeviceIds[i % virtualDeviceIds.length];
    let albumId = albumIds[currentAlbumIndex % albumIds.length];
    let retry = 0;
    while (idSet.has(`${vdId}-${albumId}`)) {
      if (retry >= MAX_RETRY) break;
      currentAlbumIndex += 1;
      albumId = albumIds[currentAlbumIndex % albumIds.length];
      retry += 1;
    }
    if (retry >= MAX_RETRY) return;
    idSet.add(`${vdId}-${albumId}`);
    const audioTrackId = faker.helpers.arrayElement(audioTrackIds);
    const user = faker.helpers.arrayElement(users);
    const createDto: CreatePlaylistDto = {
      userId: user.id,
      albumId: albumId!,
      virtualDeviceId: vdId!,
      audioTrackId,
      playbackDuration: faker.number.int({ max: 600 }),
      stopPlayDeadline: faker.date.future(),
    };
    await createPlaylist({ body: createDto });
  }
};
