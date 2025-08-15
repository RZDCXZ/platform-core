import { faker } from "@faker-js/faker";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { delay } from "@repo/ts-utils/helpers";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { settings } from "src/config";
import {
  DiscountOrderTicketModule,
  DOTOperationAction,
  DOTStatus,
} from "src/discount-order-ticket";
import {
  PlanChannel,
  PlanModule,
  PlanPeriod,
  PlanService,
  PlanType,
} from "src/plan";
import { PalUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

describe("DiscountOrderTicket process (e2e)", () => {
  let app: INestApplication;
  let planService: PlanService;
  let user: PalUser;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-discount-order-ticket-approval-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        EventEmitterModule.forRoot(),
        PlanModule,
        DiscountOrderTicketModule,
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();

    planService = moduleFixture.get<PlanService>(PlanService);

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  const createDiscountOrderTicket = async () => {
    const plan = await planService.create({
      name: "test plan name",
      channelItems: [
        {
          channel: PlanChannel.TEST,
          config: "sss",
        },
      ],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.MONTH,
      originalPrice: "20",
      discountPrice: "18.9",
      firsttimePrice: "10.9",
      enableFirsttimePrice: true,
    });

    const createDiscountOrderTicketResp = await request(app.getHttpServer())
      .post("/discount-order-tickets")
      .send({
        planId: plan.id,
        customerId: user.id,
        customerName: user.username,
        deviceId: "661e2800cd52020ddfe21a1c",
        deviceSn: "test-device-sn",
        note: "test-note",
        images: [faker.image.url()],
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const discountOrderTicket = createDiscountOrderTicketResp.body;

    return discountOrderTicket;
  };

  it("should approve a discount order ticket", async () => {
    const discountOrderTicket = await createDiscountOrderTicket();

    const approveDiscountOrderTicketResp = await request(app.getHttpServer())
      .post(`/discount-order-tickets/${discountOrderTicket.id}/@approve`)
      .send({
        note: "test-approve-note",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // @approve接口会创建订单，触发ORDER_CREATED事件，创建payment，触发MEMBERSHIP_RENEWED事件，需要等待一段时间
    await delay(2000);

    const approvedDiscountOrderTicket = approveDiscountOrderTicketResp.body;

    expect(approvedDiscountOrderTicket.status).toBe(DOTStatus.APPROVED);
    // length of operations should be 1
    expect(approvedDiscountOrderTicket.operations.length).toBe(2);
    expect(approvedDiscountOrderTicket.operations[0].action).toBe(
      DOTOperationAction.SUBMIT,
    );
    expect(approvedDiscountOrderTicket.operations[1].action).toBe(
      DOTOperationAction.APPROVE,
    );
    expect(approvedDiscountOrderTicket.operations[1].note).toBe(
      "test-approve-note",
    );
    expect(approvedDiscountOrderTicket.operations[1].operatorId).toBe(user.id);
  });

  it("should reject a discount order ticket", async () => {
    const discountOrderTicket = await createDiscountOrderTicket();

    const rejectDiscountOrderTicketResp = await request(app.getHttpServer())
      .post(`/discount-order-tickets/${discountOrderTicket.id}/@reject`)
      .send({
        note: "test-reject-note",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const rejectedDiscountOrderTicket = rejectDiscountOrderTicketResp.body;

    expect(rejectedDiscountOrderTicket.status).toBe(DOTStatus.REJECTED);
    // length of operations should be 1
    expect(rejectedDiscountOrderTicket.operations.length).toBe(2);
    expect(rejectedDiscountOrderTicket.operations[0].action).toBe(
      DOTOperationAction.SUBMIT,
    );
    expect(rejectedDiscountOrderTicket.operations[1].action).toBe(
      DOTOperationAction.REJECT,
    );
    expect(rejectedDiscountOrderTicket.operations[1].note).toBe(
      "test-reject-note",
    );
    expect(rejectedDiscountOrderTicket.operations[1].operatorId).toBe(user.id);
  });

  it("should reopen a rejected discount order ticket", async () => {
    const discountOrderTicket = await createDiscountOrderTicket();

    const rejectDiscountOrderTicketResp = await request(app.getHttpServer())
      .post(`/discount-order-tickets/${discountOrderTicket.id}/@reject`)
      .send({
        note: "test-reject-note",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const rejectedDiscountOrderTicket = rejectDiscountOrderTicketResp.body;

    expect(rejectedDiscountOrderTicket.status).toBe(DOTStatus.REJECTED);
    // length of operations should be 1
    expect(rejectedDiscountOrderTicket.operations.length).toBe(2);
    expect(rejectedDiscountOrderTicket.operations[0].action).toBe(
      DOTOperationAction.SUBMIT,
    );
    expect(rejectedDiscountOrderTicket.operations[1].action).toBe(
      DOTOperationAction.REJECT,
    );
    expect(rejectedDiscountOrderTicket.operations[1].note).toBe(
      "test-reject-note",
    );
    expect(rejectedDiscountOrderTicket.operations[1].operatorId).toBe(user.id);

    const reopenDiscountOrderTicketResp = await request(app.getHttpServer())
      .post(`/discount-order-tickets/${discountOrderTicket.id}/@reopen`)
      .send({
        note: "test-reopen-note",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const reopenedDiscountOrderTicket = reopenDiscountOrderTicketResp.body;

    expect(reopenedDiscountOrderTicket.status).toBe(DOTStatus.PENDING);
    // length of operations should be 2
    expect(reopenedDiscountOrderTicket.operations.length).toBe(3);
    expect(reopenedDiscountOrderTicket.operations[0].action).toBe(
      DOTOperationAction.SUBMIT,
    );
    expect(reopenedDiscountOrderTicket.operations[1].action).toBe(
      DOTOperationAction.REJECT,
    );
    expect(reopenedDiscountOrderTicket.operations[2].action).toBe(
      DOTOperationAction.REOPEN,
    );
    expect(reopenedDiscountOrderTicket.operations[2].note).toBe(
      "test-reopen-note",
    );
    expect(reopenedDiscountOrderTicket.operations[2].operatorId).toBe(user.id);
  });
});
