import { BadRequestException, Injectable } from "@nestjs/common";
import axios from "axios";
import NodeRSA from "node-rsa";

import { errCodes } from "src/common";
import { LoginByPhoneQuickAuthDto } from "src/me/dto/login-by-phone-quick-auth.dto";
import {
  PhoneQuickAuth,
  PhoneQuickAuthJiGuang,
  PhoneQuickAuthStatus,
  PhoneQuickAuthTransporter,
} from "src/namespace/entities/phone-quick-auth.entity";

@Injectable()
export class PhoneQuickAuthService {
  async verifyToken(
    dto: LoginByPhoneQuickAuthDto,
    phoneQuickAuth?: PhoneQuickAuth,
  ): Promise<string> {
    if (
      !phoneQuickAuth ||
      phoneQuickAuth.status !== PhoneQuickAuthStatus.OPEN
    ) {
      throw new BadRequestException({
        code: errCodes.NAMESPACE_PHONE_QUICK_AUTH_NOT_AVAILABLE,
        message: `Namespace ${dto.scope} phoneQuickAuth not available.`,
        details: [
          {
            field: "namespaceId",
            message: `Namespace ${dto.scope} phoneQuickAuth not available.`,
          },
        ],
      });
    }

    if (phoneQuickAuth.transporter === PhoneQuickAuthTransporter.JIGUANG) {
      return await this.verifyJiGuangToken(dto.token, phoneQuickAuth.jiGuang);
    }
  }

  decryptJiGuangPhone(privateKey: string, phone: string): string {
    const PREFIX = "-----BEGIN PRIVATE KEY-----";
    const SUFFIX = "-----END PRIVATE KEY-----";
    const key = `${PREFIX}\n${privateKey}\n${SUFFIX}`;
    const nodeRsa = new NodeRSA(key, "pkcs8-private-pem", {
      encryptionScheme: {
        scheme: "pkcs1",
      },
    });
    nodeRsa.setOptions({
      environment: "browser",
    });

    return nodeRsa.decrypt(phone, "utf8").toString();
  }

  async verifyJiGuangToken(
    token: string,
    phoneQuickAuthJiGuang: PhoneQuickAuthJiGuang,
  ) {
    if (!phoneQuickAuthJiGuang) {
      throw new BadRequestException({
        code: errCodes.NAMESPACE_PHONE_QUICK_AUTH_NOT_AVAILABLE,
        message: "Namespace phoneQuickAuthJiGuang not available.",
        details: [
          {
            field: "namespaceId",
            message: "Namespace phoneQuickAuthJiGuang not available.",
          },
        ],
      });
    }

    const { appKey, masterSecret, privateKey } = phoneQuickAuthJiGuang;

    let encryptPhone: string;
    try {
      const response = await axios.post(
        "https://api.verification.jpush.cn/v1/web/loginTokenVerify",
        {
          loginToken: token,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          auth: {
            username: appKey,
            password: masterSecret,
          },
        },
      );
      // 请求失败
      if (response.data.code !== 8000) {
        throw new Error(JSON.stringify(response.data));
      }
      encryptPhone = response.data.phone;
    } catch (e) {
      throw new BadRequestException({
        code: errCodes.PHONE_QUICK_AUTH_VERIFY_FAILED,
        message: "JiGuang token verify failed.",
        details: [
          {
            message: `JiGuang token verify failed: ${e}`,
          },
        ],
      });
    }
    return this.decryptJiGuangPhone(privateKey, encryptPhone);
  }
}
