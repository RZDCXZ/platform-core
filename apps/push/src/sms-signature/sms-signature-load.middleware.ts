import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { errCodes } from "../common/err-code";
import { SMSSignature } from "./entities/sms-signature.entity";
import { SMSSignatureService } from "./sms-signature.service";

@Injectable()
export class LoadSMSSignatureMiddleware implements NestMiddleware {
  constructor(private readonly smsSignatureService: SMSSignatureService) {}

  getSMSSignatureId(req: Request): string | undefined {
    const match = req.originalUrl.match(/sms-signatures\/([^\/]+)/);
    if (match) {
      return match[1];
    }
  }

  async use(req: Request, res: Response, next: NextFunction) {
    const smsSignatureId =
      req.body.smsSignatureId || this.getSMSSignatureId(req);
    let smsSignature: SMSSignature | undefined;
    if (smsSignatureId) {
      try {
        smsSignature = (await this.smsSignatureService.get(
          smsSignatureId,
        )) as SMSSignature;
        lodash.set(req, "state.smsSignature", smsSignature);
      } catch (error) {
        // 处理查询失败的情况
        console.error("Error loading smsSignature:", error);
      }

      if (!smsSignature) {
        throw new NotFoundException({
          code: errCodes.SMS_SIGNATURE_NOT_FOUND,
          smsSignature: `SMSSignature ${smsSignatureId} not found.`,
          details: [
            {
              field: "smsSignatureId",
              smsSignature: `SMSSignature ${smsSignatureId} not found.`,
            },
          ],
        });
      }
    }
    next();
  }
}
