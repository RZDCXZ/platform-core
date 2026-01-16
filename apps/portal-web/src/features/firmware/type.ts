export type Firmware = {
  id: string;
  createAt?: Date;
  createBy?: string;
  updateAt?: Date;
  updateBy?: string;
  depot: string;
  description?: string;
  version: string;
  imageMD5: string;
  dataFileMD5: string;
  imageUrl: string;
  dataFileUrl: string;
  ext1Url?: string;
  ext1Md5?: string;
  ext2Url?: string;
  ext2Md5?: string;
  ext3Url?: string;
  ext3Md5?: string;
  ext4Url?: string;
  ext4Md5?: string;
  ext5Url?: string;
  ext5Md5?: string;
  ext6Url?: string;
  ext6Md5?: string;
  ext7Url?: string;
  ext7Md5?: string;
  ext8Url?: string;
  ext8Md5?: string;
  ext9Url?: string;
  ext9Md5?: string;
  ext10Url?: string;
  ext10Md5?: string;
};

export interface ListFirmwareQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "version"
    | "-version";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  depot?: string;
  version?: string;
  id?: Array<string>;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}

export type CreateFirmwareDto = Omit<
  Firmware,
  "id" | "createAt" | "createBy" | "updateAt" | "updateBy"
>;

export type UpdateFirmwareDto = Partial<CreateFirmwareDto>;
