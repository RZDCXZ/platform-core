import { Injectable, Inject } from "@nestjs/common";

import {
  MessageAdapter,
  MessagePayload,
} from "./interfaces/message-adapter.interface";

@Injectable()
export class DispatcherService {
  private readonly adapterMap = new Map<string, MessageAdapter>();

  constructor(
    @Inject("MESSAGE_ADAPTERS") private readonly adapters: MessageAdapter[],
  ) {
    for (const adapter of adapters) {
      const key = this.getKey(adapter.channel, adapter.provider);
      this.adapterMap.set(key, adapter);
    }
  }

  private getKey(type: string, provider: string) {
    return `${type}:${provider}`;
  }

  async sendMessage(type: string, provider: string, payload: MessagePayload) {
    const key = this.getKey(type, provider);
    const adapter = this.adapterMap.get(key);
    if (!adapter) throw new Error(`Adapter not found: ${key}`);
    await adapter.send(payload);
  }
}
