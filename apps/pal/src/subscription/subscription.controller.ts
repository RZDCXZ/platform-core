import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

import { errCodes } from 'src/common';

import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { ListSubscriptionQuery } from './dto/list-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { Subscription } from './entities/subscription.entity';
import { SubscriptionService } from './subscription.service';

@ApiTags('subscriptions')
@ApiBearerAuth()
@Controller('subscriptions')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  /**
   * Create Subscription
   */
  @ApiOperation({ operationId: 'createSubscription' })
  @ApiCreatedResponse({
    description: 'The subscription has been successfully created.',
    type: Subscription,
  })
  @Post()
  create(@Body() createDto: CreateSubscriptionDto) {
    return this.subscriptionService.create(createDto);
  }

  /**
   * List Subscriptions
   */
  @ApiOperation({ operationId: 'listSubscriptions' })
  @ApiOkResponse({
    description: 'A paged array of subscription.',
    type: [Subscription],
  })
  @Get()
  async list(@Query() query: ListSubscriptionQuery, @Res() res: Response) {
    const count = await this.subscriptionService.count(query);
    const data = await this.subscriptionService.list(query);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Find Subscription by id
   */
  @ApiOperation({ operationId: 'getSubscription' })
  @ApiOkResponse({
    description: 'The subscription with expected id.',
    type: Subscription,
  })
  @Get(':subscriptionId')
  async get(@Param('subscriptionId') subscriptionId: string) {
    const Subscription = await this.subscriptionService.get(subscriptionId);
    if (!Subscription)
      throw new NotFoundException({
        code: errCodes.SUBSCRIPTION_NOT_FOUND,
        message: `Subscription ${subscriptionId} not found.`,
        details: [
          {
            field: 'subscriptionId',
            message: `Subscription ${subscriptionId} not found.`,
          },
        ],
      });
    return Subscription;
  }

  /**
   * Update Subscription
   */
  @ApiOperation({ operationId: 'updateSubscription' })
  @ApiOkResponse({
    description: 'The subscription updated.',
    type: Subscription,
  })
  @Patch(':subscriptionId')
  async update(
    @Param('subscriptionId') subscriptionId: string,
    @Body() updateDto: UpdateSubscriptionDto,
  ) {
    const Subscription = await this.subscriptionService.update(
      subscriptionId,
      updateDto,
    );
    if (!Subscription)
      throw new NotFoundException({
        code: errCodes.SUBSCRIPTION_NOT_FOUND,
        message: `Subscription ${subscriptionId} not found.`,
        details: [
          {
            field: 'subscriptionId',
            message: `Subscription ${subscriptionId} not found.`,
          },
        ],
      });
    return Subscription;
  }

  /**
   * Delete Subscription
   */
  @ApiOperation({ operationId: 'deleteSubscription' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':subscriptionId')
  async delete(@Param('subscriptionId') subscriptionId: string) {
    await this.subscriptionService.delete(subscriptionId);
  }

  /**
   * renew subscription, for cron usage
   */
  @ApiOperation({ operationId: 'batchRenewSubscription' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('@batchRenew')
  async batchRenewSubscription() {
    await this.subscriptionService.batchRenewSubscription();
  }
}
