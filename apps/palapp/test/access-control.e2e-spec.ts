import { faker } from '@faker-js/faker';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AccessControlService } from '@repo/shared-module/access-control/access-control.service';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Types } from 'mongoose';
import request from 'supertest';

import { AppModule } from 'src/app.module';

describe('Access control (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/palapp-access-control-e2e';

  beforeEach(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(uri), AppModule],
    })
      .overrideProvider(AccessControlService)
      .useFactory({
        factory: () => {
          const accessControlService = new AccessControlService();
          jest
            .spyOn(accessControlService, 'loadAccessRouteMap')
            .mockReturnValue({
              '*, *': 'sys:root,sys:service,palapp:admin',
              'GET, /virtual-devices/*': 'palapp:test',
              'GET|POST, /virtual-devices': '!palapp:user',
            });
          return accessControlService;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
  });

  afterEach(async () => {
    await app.close();
    await mongod.stop();
  });

  it(`access control for public api`, async () => {
    await request(app.getHttpServer())
      .get('/settings')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
  });

  it(`access control for protected api`, async () => {
    const subject = new Types.ObjectId().toString();
    const createResp = await request(app.getHttpServer())
      .post(`/virtual-devices`)
      .send({
        uid: subject,
      })
      .set(
        'Authorization',
        `Bearer ${jwtService.sign({ super: true }, { expiresIn: '10s', subject })}`,
      )
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);
    const virtualDevice = createResp.body;

    // 认证失败
    await request(app.getHttpServer())
      .get('/virtual-devices')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(401);

    // super 用户
    await request(app.getHttpServer())
      .get('/virtual-devices')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign(
          { super: true },
          { expiresIn: '10s', subject: new Types.ObjectId().toString() },
        )}`,
      )
      .expect(200);

    // 错误的请求方法 无权限
    await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        name: faker.person.firstName(),
      })
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign({ roles: ['palapp:test'] }, { expiresIn: '10s', subject })}`,
      )
      .expect(403);

    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign({ roles: ['palapp:test'] }, { expiresIn: '10s', subject })}`,
      )
      .expect(200);

    // 无权限 (正向)
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign({ roles: ['user'] }, { expiresIn: '10s', subject })}`,
      )
      .expect(403);

    // 无权限 (反向)
    await request(app.getHttpServer())
      .get(`/virtual-devices`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign({ roles: ['palapp:user'] }, { expiresIn: '10s', subject })}`,
      )
      .expect(403);
  });
});
