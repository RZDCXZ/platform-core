import { BadRequestException, HttpStatus, Injectable } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";

import { getFileNameUUID, getFileSuffix, mutiload } from "src/lib/s3";

import { UploadFile } from "./entities/upload-file.entity";

@Injectable()
export class UploaderService {
  async upload(
    file: Express.Multer.File,
    uid: string,
    dir?: string,
  ): Promise<UploadFile> {
    try {
      const fileName = getFileNameUUID() + getFileSuffix(file.originalname);
      let tmpName = fileName;
      if (dir) {
        tmpName = `${lodash.trim(dir, "/")}/${fileName}`;
      }

      const res = await mutiload({
        objName: `palapp/${uid}/${tmpName}`,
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
      // @ts-expect-error 历史遗留问题，不影响业务，暂时忽略
      if (error.response?.status === HttpStatus.BAD_REQUEST) {
        // @ts-expect-error 历史遗留问题，不影响业务，暂时忽略
        throw new BadRequestException(error.response.data);
      }
      console.error(error);
      throw error;
    }
  }
}
