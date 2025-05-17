export interface MetadataResponse {
  Metadata?: {
    md5?: string;
    [key: string]: string | undefined;
  };
  [key: string]: unknown;
}
