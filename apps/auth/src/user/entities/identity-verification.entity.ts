export interface IdentityVerificationResult {
  success: boolean;
  message?: string;
  code?: string;
  errorType?: "VALIDATION_ERROR" | "SERVICE_ERROR" | "NETWORK_ERROR";
  field?: string; // 当验证失败时，指明是哪个字段有问题（name 或 identity）
}

export interface IdentityProvider {
  verify(name: string, identity: string): Promise<IdentityVerificationResult>;
}

export type IdentityProviderType = "aliyun" | "volc" | "fake";

export interface AliyunConfig {
  appCode: string;
  endpoint: string;
}

export interface VolcConfig {
  accessKeyId: string;
  secretKey: string;
  endpoint: string;
  appId: string;
}

export interface FakeConfig {
  enabled: boolean;
  fakeName: string;
  fakeIdentity: string;
}
