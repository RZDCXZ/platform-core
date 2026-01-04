import { fakerZH_CN as faker } from "@faker-js/faker";
import { CreateDiscountOrderTicketDto, DiscountOrderTicket, PlanChannel, PlanType } from "@haivivi/pal-sdk-ts";
import { range } from "lodash";

import { pal, pms } from "src/services";

import { getEmployeeWithToken, getUsersWithToken } from "..";

export const cookDiscountOrderTickets = async (count = 50) => {
  const plansResp = await pal.listPlans({
    _limit: 1000,
    type: PlanType.ONE_TIME,
    channels: [PlanChannel.DISCOUNT_ORDER_TICKET],
  });
  const plans = plansResp.data;
  const users = await getUsersWithToken();
  const employee = (await getEmployeeWithToken(true)).filter((item) => item.roles.includes("sys:pal-admin"));
  const devicesResp = await pms.listDevices({ _limit: 1000 });
  const devices = devicesResp.data;

  const discountOrderTicketDtos: { dto: CreateDiscountOrderTicketDto; token: string }[] = range(count).map(() => {
    const user = faker.helpers.arrayElement(users);
    const device = faker.helpers.arrayElement(devices);
    const plan = faker.helpers.arrayElement(plans);
    const creator = faker.helpers.arrayElement(employee);

    return {
      dto: {
        planId: plan.id,
        customerId: user.id,
        customerName: user.nickname || user.username,
        deviceId: device.id,
        deviceSn: device.sn,
        plan: plan.name,
        note: faker.lorem.sentence(),
        images: [faker.image.url()],
      },
      token: creator.token,
    };
  });

  const discountOrderTickets: DiscountOrderTicket[] = [];

  await Promise.all(
    discountOrderTicketDtos.map(({ dto, token }) =>
      pal
        .createDiscountOrderTicket(
          {
            body: dto,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
        .then((resp) => {
          discountOrderTickets.push(resp.data);
        })
    )
  );

  // 选出来10 个 DiscountOrderTicket approve
  const approvedDiscountOrderTickets = faker.helpers.arrayElements(discountOrderTickets, 10);
  await Promise.all(
    approvedDiscountOrderTickets.map((discountOrderTicket) =>
      pal.approveDiscountOrderTicket(
        { discountOrderTicketId: discountOrderTicket.id, body: { note: faker.lorem.sentence() } },
        {
          headers: {
            Authorization: `Bearer ${faker.helpers.arrayElement(employee).token}`,
          },
        }
      )
    )
  );

  const approvedDiscountOrderTicketsIds = approvedDiscountOrderTickets.map((r) => r.id);

  // 选出来 10 个 DiscountOrderTicket reject
  const rejectedDiscountOrderTickets = faker.helpers.arrayElements(
    discountOrderTickets.filter((r) => !approvedDiscountOrderTicketsIds.includes(r.id)),
    8
  );
  await Promise.all(
    rejectedDiscountOrderTickets.map((discountOrderTicket) =>
      pal.rejectDiscountOrderTicket(
        { discountOrderTicketId: discountOrderTicket.id, body: { note: faker.lorem.sentence() } },
        {
          headers: {
            Authorization: `Bearer ${faker.helpers.arrayElement(employee).token}`,
          },
        }
      )
    )
  );
};
