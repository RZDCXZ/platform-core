import type { Payment } from "./type";
import type { ListPaymentsResponse } from "@haivivi/pal-sdk-ts-fetch";

export const toPayments = (payments: ListPaymentsResponse): Payment[] =>
  payments.map((payment) => ({
    channel: payment.channel,
    uid: payment.uid,
    userScope: payment.userScope,
    subscription: payment.subscription,
    order: payment.order,
    planId: payment.planId,
    data: payment.data,
    orderCreateAt: payment.orderCreateAt,
    subscriptionCreateAt: payment.subscriptionCreateAt,
    txn: payment.txn,
    externalId: payment.externalId,
    purchaseAt: payment.purchaseAt,
    amount: payment.amount,
    receiptAt: payment.receiptAt,
    id: payment.id,
    createAt: payment.createAt,
    updateAt: payment.updateAt,
    createBy: payment.createBy,
    updateBy: payment.updateBy,
  }));
