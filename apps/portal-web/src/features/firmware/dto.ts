import { Firmware as BaseFirmware } from "@haivivi/pal-sdk-ts-fetch";

import { Firmware } from "./type";

export const toFirmware = (data: BaseFirmware): Firmware => {
  return {
    id: data.id,
    createAt: data.createAt,
    createBy: data.createBy,
    updateAt: data.updateAt,
    updateBy: data.updateBy,
    depot: data.depot,
    description: data.description,
    version: data.version,
    imageMD5: data.imageMD5,
    dataFileMD5: data.dataFileMD5,
    imageUrl: data.imageUrl,
    dataFileUrl: data.dataFileUrl,
    ext1Url: data.ext1Url,
    ext1Md5: data.ext1Md5,
    ext2Url: data.ext2Url,
    ext2Md5: data.ext2Md5,
    ext3Url: data.ext3Url,
    ext3Md5: data.ext3Md5,
    ext4Url: data.ext4Url,
    ext4Md5: data.ext4Md5,
    ext5Url: data.ext5Url,
    ext5Md5: data.ext5Md5,
    ext6Url: data.ext6Url,
    ext6Md5: data.ext6Md5,
    ext7Url: data.ext7Url,
    ext7Md5: data.ext7Md5,
    ext8Url: data.ext8Url,
    ext8Md5: data.ext8Md5,
    ext9Url: data.ext9Url,
    ext9Md5: data.ext9Md5,
    ext10Url: data.ext10Url,
    ext10Md5: data.ext10Md5,
  };
};
