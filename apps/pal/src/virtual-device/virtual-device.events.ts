import { VirtualDevice } from "./entities/virtual-device.entity";

export class VirtualDeviceCreatedEvent {
  constructor(public readonly data: VirtualDevice) {}
}

export class VirtualDeviceUpdatedEvent {
  constructor(public readonly data: VirtualDevice) {}
}

export class VirtualDeviceDeletedEvent {
  constructor(public readonly id: string) {}
}
