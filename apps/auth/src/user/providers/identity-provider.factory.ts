import { Injectable } from "@nestjs/common";

import { AliyunIdentityProvider } from "./aliyun-identity.provider";
import { FakeIdentityProvider } from "./fake-identity.provider";
import { VolcIdentityProvider } from "./volc-identity.provider";
import {
  IdentityProvider,
  IdentityProviderType,
  AliyunConfig,
  VolcConfig,
  FakeConfig,
} from "../entities/identity-verification.entity";

export interface IdentityVerifyConfig {
  provider: IdentityProviderType;
  fake: FakeConfig;
  aliyun: AliyunConfig;
  volc: VolcConfig;
}

@Injectable()
export class IdentityProviderFactory {
  createProvider(config: IdentityVerifyConfig): IdentityProvider {
    switch (config.provider) {
      case "aliyun":
        return new AliyunIdentityProvider(config.aliyun);
      case "volc":
        return new VolcIdentityProvider(config.volc);
      case "fake":
        return new FakeIdentityProvider(config.fake);
      default:
        throw new Error(`Unsupported identity provider: ${config.provider}`);
    }
  }
}
