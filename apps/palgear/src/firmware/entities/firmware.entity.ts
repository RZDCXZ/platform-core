import { Firmware as PalFirmware } from "@haivivi/pal-sdk-ts-fetch";
import { PickType } from "@nestjs/swagger";
import { FirmwareBaseDoc } from "@repo/shared-module/firmware/entities/firmware.entity";

export class FirmwareDoc extends PickType(FirmwareBaseDoc, [
  "version",
  "imageUrl",
  "dataFileUrl",
  "imageMD5",
  "dataFileMD5",
] as const) {}

export class Firmware extends FirmwareDoc {
  static transToInstance(palFrimware: PalFirmware) {
    if (!palFrimware) return null;
    const firmware = new Firmware();
    firmware.version = palFrimware.version;
    firmware.imageMD5 = palFrimware.imageMD5;
    firmware.dataFileMD5 = palFrimware.dataFileMD5;
    firmware.imageUrl = palFrimware.imageUrl;
    firmware.dataFileUrl = palFrimware.dataFileUrl;
    return firmware;
  }
}
