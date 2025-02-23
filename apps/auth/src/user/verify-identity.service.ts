import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { lodash } from '@repo/ts-utils/lodash';
import axios from 'axios';

import { errCodes } from 'src/common';
import { settings } from 'src/config';

@Injectable()
export class VerifyIdentityService {
  async verify(name: string, identity: string) {
    if (settings.identityVerify.fake === true) {
      const { fakeName, fakeIdentity } = settings.identityVerify;
      if (fakeName === name && fakeIdentity === identity) {
        return true;
      }

      return false;
    }

    const params = {
      userName: name,
      identifyNum: identity,
    };
    const response = await axios.get(
      'http://id2meta.market.alicloudapi.com/id2meta',
      {
        params,
        headers: {
          Authorization: `APPCODE ${settings.identityVerify.appCode}`,
        },
      },
    );

    if (lodash.get(response.data, 'code') === '200') {
      return lodash.get(response.data, 'data.bizCode') === '1';
    }
    console.error('Failed to verify identity', {
      params,
      response: response.data || response,
    });
    if (lodash.get(response.data, 'code') === '401') {
      const field = lodash.includes(
        lodash.get(response.data, 'message', ''),
        'userName',
      )
        ? 'name'
        : 'identity';
      throw new BadRequestException({
        code: errCodes.VALIDATE_FAILED,
        message: `${field} invalid`,
        details: [
          {
            message: `${field} invalid`,
            field: field,
          },
        ],
      });
    }
    throw new InternalServerErrorException({
      code: errCodes.INTERNAL_ERROR,
      message: `Internal server error`,
    });
  }
}
