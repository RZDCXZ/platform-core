import {
  getUserFigurineToken,
  redeemFigurineCard,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { RedeemUFTByCodeDto } from "./dto/redeem-uft-bty-code.dto";
import { PalAppUserFigurineToken } from "./entities/user-figurine-token.entity";

@Injectable()
export class UserFigurineTokenService {
  async redeemByCode(
    uid: string,
    dto: RedeemUFTByCodeDto,
  ): Promise<PalAppUserFigurineToken | null> {
    const res = await redeemFigurineCard({
      path: {
        searchCriteria: `code:${dto.code}`,
      },
      body: {
        uId: uid,
      },
    });
    if (!res.data?.uftId) {
      return null;
    }
    return this.get(res.data?.uftId);
  }

  async get(id: string): Promise<PalAppUserFigurineToken | null> {
    const res = await getUserFigurineToken({
      path: {
        userFigurineTokenId: id,
      },
    });
    return PalAppUserFigurineToken.transToInstance(res.data);
  }
}
