import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { errCodes } from "../common/err-code";

import { SMSTemplate } from "./entities/sms-template.entity";
import { SMSTemplateService } from "./sms-template.service";

@Injectable()
export class LoadSMSTemplateMiddleware implements NestMiddleware {
  constructor(private readonly smsTemplateService: SMSTemplateService) {}

  getSMSTemplateId(req: Request): string | undefined {
    const match = req.originalUrl.match(/sms-templates\/([^\/]+)/);
    if (match) {
      return match[1];
    }
  }

  async use(req: Request, res: Response, next: NextFunction) {
    const smsTemplateId = req.body.smsTemplateId || this.getSMSTemplateId(req);
    let smsTemplate: SMSTemplate | undefined;
    if (smsTemplateId) {
      try {
        smsTemplate = (await this.smsTemplateService.get(
          smsTemplateId,
        )) as SMSTemplate;
        lodash.set(req, "state.smsTemplate", smsTemplate);
      } catch (error) {
        // 处理查询失败的情况
        console.error("Error loading smsTemplate:", error);
      }

      if (!smsTemplate) {
        throw new NotFoundException({
          code: errCodes.SMS_TEMPLATE_NOT_FOUND,
          smsTemplate: `SMSTemplate ${smsTemplateId} not found.`,
          details: [
            {
              field: "smsTemplateId",
              smsTemplate: `SMSTemplate ${smsTemplateId} not found.`,
            },
          ],
        });
      }
    }
    next();
  }
}
