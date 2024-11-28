import { Order } from 'src/order';
import { Payment } from 'src/payment';
import { Subscription } from 'src/subscription';

export class OrderCreatedEvent {
  constructor(
    public readonly order: Order,
    public readonly gtmLabels?: string[],
  ) {}
}

export class SubscriptionCreatedRenewedEvent {
  constructor(
    public readonly subscription: Subscription,
    public readonly gtmLabels?: string[],
  ) {}
}

export class MembershipRenewedEvent {
  constructor(
    public readonly payment: Payment,
    public readonly gtmLabels?: string[],
  ) {}
}
