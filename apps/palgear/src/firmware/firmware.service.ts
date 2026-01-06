import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getSeries, listFirmwares } from "@haivivi/pal-sdk-ts-fetch";
import { Injectable, NotFoundException } from "@nestjs/common";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { SerialNumber } from "src/utils/serial-number/sn";

import { GetLatestVersionDto } from "./dto/get-latest-version.dto";
import { Firmware } from "./entities/firmware.entity";

@Injectable()
export class FirmwareService {
  async getLatestVersion(
    query: GetLatestVersionDto,
    gearId: string,
  ): Promise<Firmware> {
    const { sn } = query;
    let seriesCode: number;
    if (sn) {
      seriesCode = SerialNumber.decodeSn(sn).model;
    } else {
      const gearRes = await getProjectGear({
        path: {
          projectSearchCriteria: settings.aiot.project.key,
          gearSearchCriteria: gearId,
        },
      });
      const { sn: gearSn } = gearRes.data;
      seriesCode = SerialNumber.decodeSn(gearSn).model;
    }

    // 解析sn 根据解析到的seriesCode查询series
    const seriesRes = await getSeries({
      path: { searchCriteria: `seriesCode:${seriesCode}` },
    });

    // 根据series中的depot查询firmware
    const { depot } = seriesRes.data;
    const firmwareRes = await listFirmwares({
      query: { depot, _limit: 1, _sort: "-version", _count: false },
    });
    if (firmwareRes.data.length === 0) {
      throw new NotFoundException({
          code: errCodes.FIRMWARE_NOT_FOUND,
          message: `Firmware not found for depot ${depot}.`,
          details: [
            {
              message: `Firmware not found for depot ${depot}.`,
              field: "depot",
            },
          ],
        });
    }
    const firmware = firmwareRes.data[0];
    return Firmware.transToInstance(firmware);
  }
}
