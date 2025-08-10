import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { CampaignModule } from "src/campaign";
import { settings } from "src/config";
import { Plan, PlanChannel, PlanPeriod, PlanService, PlanType } from "src/plan";

import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { mockUser } from "./factory/user";
describe("device gift card campaigns (e2e)", () => {
  let app: INestApplication;
  let planService: PlanService;
  let token: string;
  let plan: Plan;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-campaigns-e2e`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(mongoUrl), AuthModule, CampaignModule],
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
    token = userMocked.token;

    plan = await planService.create({
      name: "test plan name",
      channelItems: [
        {
          channel: PlanChannel.DEVICE_GIFT_CARD,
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
  });

  afterAll(async () => {
    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("should create a device gift card campaign", async () => {
    const resp = await request(app.getHttpServer())
      .post("/campaigns")
      .send({
        gtmLabels: ["label1", "label2"],
        expireAt: dayjs().add(1, "day").toDate(),
        quantity: 100,
        planId: plan.id,
        name: "test",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    expect(resp.body.gtmLabels).toEqual(["label1", "label2"]);
    expect(resp.body.expireAt).not.toBeNull();
    expect(resp.body.freePlan).toBeDefined();

    // should list by freePlan.id
    const listResp = await request(app.getHttpServer())
      .get("/campaigns")
      .query({ "freePlan.id": plan.id })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(listResp.body.length).toBe(1);
  });

  it("should list device gift card campaigns by gtmLabels", async () => {
    await request(app.getHttpServer())
      .post("/campaigns")
      .send({
        gtmLabels: ["special-label1", "special-label2"],
        expireAt: dayjs().add(1, "day").toDate(),
        quantity: 100,
        name: "test",
        planId: plan.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    await request(app.getHttpServer())
      .post("/campaigns")
      .send({
        gtmLabels: ["special-label3", "special-label4"],
        expireAt: dayjs().add(1, "day").toDate(),
        quantity: 100,
        name: "test",
        planId: plan.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    // find one with special-label1 and special-label2
    let resp = await request(app.getHttpServer())
      .get("/campaigns")
      .query({ gtmLabels: ["special-label1", "special-label2"] })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(resp.body.length).toBe(1);

    resp = await request(app.getHttpServer())
      .get("/campaigns")
      .query({ gtmLabels: ["special-label2", "special-label3"] })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(resp.body.length).toBe(2);
  });
});
