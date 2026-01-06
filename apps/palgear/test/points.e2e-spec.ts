import fs from "fs";

import { faker } from "@faker-js/faker";
import {
  createProjectGear,
  deleteProjectGear,
  Gear,
} from "@haivivi/aiot-sdk-ts-fetch";
import { Namespace, refreshSession } from "@haivivi/auth-sdk-ts-fetch";
import {
  bindDevice,
  createMembership,
  createVirtualDevice,
  deleteMembership,
  deleteVirtualDevice,
  VirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { JwtModule } from "@nestjs/jwt";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AiotClientModule } from "src/aiot-client";
import { AiotClientService } from "src/aiot-client/aiot-client.service";
import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { settings } from "src/config";
import { PalClientModule } from "src/pal-client";
import { PointsModule } from "src/points";
import { RedisModule } from "src/redis";

import { generateSn, mockUser, User } from "./factory";

describe("points (e2e)", () => {
  let app: INestApplication;
  const mongoUrl = `${settings.mongo.testBaseUrl}/palgear-points-e2e`;

  let userMoked: {
    user: User;
    namespace: Namespace;
    token?: string;
    key?: string;
  };

  let membershipId: string;
  let gear: Gear;
  let virtualDevice: VirtualDevice;
  let gearToken: string;

  const device = {
    eid: faker.string.uuid(),
    sn: generateSn(),
    id: faker.database.mongodbObjectId(),
  };

  beforeEach(async () => {
    const { sn, eid } = device;
    const gearRes = await createProjectGear({
      path: { projectSearchCriteria: `key:${settings.aiot.project.key}` },
      body: {
        eid,
        sn,
      },
    });
    gear = gearRes.data;

    const virtualDeviceRes = await createVirtualDevice({
      body: { uid: userMoked.user.id },
    });
    virtualDevice = virtualDeviceRes.data;

    await bindDevice({
      path: { virtualDeviceId: virtualDevice.id },
      body: { eid },
    });

    const sessionRes = await refreshSession({
      body: {
        key: eid,
      },
    });
    const session = sessionRes.data;
    gearToken = session.token;
  });

  afterEach(async () => {
    if (gear?.id) {
      await deleteProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: gear.id,
        },
      });
    }
    if (virtualDevice?.id) {
      await deleteVirtualDevice({
        path: { virtualDeviceId: virtualDevice.id },
      });
    }
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        AiotClientModule,
        PalClientModule,
        PointsModule,
        EventEmitterModule.forRoot(),
        RedisModule,
        JwtModule.register({
          global: true,
          privateKey: fs.readFileSync("ssl/private.key", "utf-8"),
          publicKey: fs.readFileSync("ssl/public.key", "utf-8"),
          signOptions: {
            allowInsecureKeySizes: true,
            algorithm: "RS256",
            expiresIn: "60d",
          },
        }),
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    })
      // Avoid calling AIOT /projects upsert during test bootstrap (it requires auth and is not needed for points e2e).
      .overrideProvider(AiotClientService)
      .useValue({ initProject: async () => undefined })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();

    userMoked = await mockUser(true);

    // ensure membership exists for points APIs
    const membershipRes = await createMembership({
      body: {
        uid: userMoked.user.id,
        pointBalance: 100,
      },
    });
    membershipId = membershipRes.data.id;
  });

  afterAll(async () => {
    if (membershipId) {
      await deleteMembership({ path: { membershipId } });
    }
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    await app.close();
  });

  it("consume points and list point records", async () => {
    const amount = 5;
    const description = "购买道具";

    const consumeRes = await request(app.getHttpServer())
      .post("/points/@consume")
      .send({
        type: "GEAR_GAME_CONSUME",
        amount,
        description,
      })
      .set("Authorization", "Bearer " + gearToken)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(consumeRes.body.total).toBe(95);

    const listRes = await request(app.getHttpServer())
      .get("/points")
      .query({
        _limit: 10,
        _sort: "-createAt",
      })
      .set("Authorization", "Bearer " + gearToken)
      .set("Accept", "application/json")
      .expect(200);

    expect(typeof listRes.body.total).toBe("number");
    expect(Array.isArray(listRes.body.list)).toBe(true);
    expect(listRes.body.list.length).toBeGreaterThan(0);

    const found = listRes.body.list.some(
      (r: any) => r?.title === description && r?.amount === -amount,
    );
    expect(found).toBe(true);

    const consumeRes1 = await request(app.getHttpServer())
      .post("/points/@consume")
      .send({
        type: "GEAR_GAME_CONSUME",
        amount: 10000,
        description,
      })
      .set("Authorization", "Bearer " + gearToken)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    expect(consumeRes1.body.insufficient).toBe(true);
    expect(consumeRes1.body.total).toBe(95);
  });

  it("points pagination via _limit", async () => {
    const listRes = await request(app.getHttpServer())
      .get("/points")
      .query({
        _limit: 1,
        _sort: "-createAt",
      })
      .set("Authorization", "Bearer " + gearToken)
      .set("Accept", "application/json")
      .expect(200);

    expect(Array.isArray(listRes.body.list)).toBe(true);
    expect(listRes.body.list.length).toBeLessThanOrEqual(1);
  });
});
