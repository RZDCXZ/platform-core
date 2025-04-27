import { Voice } from "./entities/voice.entity";

export class VoiceCreatedEvent {
  constructor(public readonly data: Voice) {}
}

export class VoiceUpdatedEvent {
  constructor(public readonly data: Voice) {}
}

export class VoiceDeletedEvent {
  constructor(public readonly id: string) {}
}
