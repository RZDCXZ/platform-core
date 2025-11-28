import type { GicGenRecord } from "@/features/gic-gen-record";

export interface GicGenRecordWithExpandInfo extends GicGenRecord {
  disabledCount: number;
}
