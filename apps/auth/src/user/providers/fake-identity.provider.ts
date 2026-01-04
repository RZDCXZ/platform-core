import { Injectable } from "@nestjs/common";

import {
  IdentityProvider,
  IdentityVerificationResult,
  FakeConfig,
} from "../entities/identity-verification.entity";

@Injectable()
export class FakeIdentityProvider implements IdentityProvider {
  constructor(private readonly config: FakeConfig) {}

  async verify(
    name: string,
    identity: string,
  ): Promise<IdentityVerificationResult> {
    if (!this.config.enabled) {
      return {
        success: false,
        message: "Fake provider is disabled",
        errorType: "SERVICE_ERROR",
      };
    }

    const nameMatches = this.config.fakeName === name;
    const identityMatches = this.config.fakeIdentity === identity;

    if (nameMatches && identityMatches) {
      return {
        success: true,
        message: "Verification successful",
      };
    }

    // 模拟验证失败的情况，指明具体哪个字段有问题
    if (!nameMatches && !identityMatches) {
      return {
        success: false,
        message: "name and identity invalid",
        field: "name", // 优先报告姓名错误
      };
    } else if (!nameMatches) {
      return {
        success: false,
        message: "name invalid",
        field: "name",
      };
    } else {
      return {
        success: false,
        message: "identity invalid",
        field: "identity",
      };
    }
  }
}
