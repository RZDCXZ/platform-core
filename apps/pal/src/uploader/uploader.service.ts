import { BadRequestException, HttpStatus, Injectable } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";

import { getFileNameUUID, getFileSuffix, mutiload } from "src/lib/s3";

import { UploadFile } from "./entities/upload-file.entity";

@Injectable()
export class UploaderService {
  async upload(file: Express.Multer.File, dir?: string): Promise<UploadFile> {
    try {
      const fileName = getFileNameUUID() + getFileSuffix(file.originalname);
      let objName = fileName;
      if (dir) {
        objName = `${lodash.trim(dir, "/")}/${fileName}`;
      }

      const res = await mutiload({
        objName,
        file: file.buffer,
        originalname: file.originalname,
      });

      if (!res.errCode) {
        return {
          name: file.originalname,
          url: res.url,
        };
      } else {
        throw new BadRequestException(res.error.toString());
      }
    } catch (error) {
      // @ts-expect-error 历史遗留问题，暂时忽略，不影响业务逻辑
      if (error.response?.status === HttpStatus.BAD_REQUEST) {
        // @ts-expect-error 历史遗留问题，暂时忽略，不影响业务逻辑
        throw new BadRequestException(error.response.data);
      }
      console.error(error);
      throw error;
    }
  }
}
