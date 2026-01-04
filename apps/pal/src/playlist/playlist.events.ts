import { Playlist } from "./entities/playlist.entity";

export class PlaylistCreatedEvent {
  constructor(public readonly data: Playlist) {}
}

export class PlaylistUpdatedEvent {
  constructor(public readonly data: Playlist) {}
}

export class PlaylistDeletedEvent {
  constructor(public readonly id: string) {}
}
