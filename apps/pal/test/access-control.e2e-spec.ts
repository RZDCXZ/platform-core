import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Types } from 'mongoose';
import request from 'supertest';

import { AccessControlService } from 'src/access-control';
import { AppModule } from 'src/app.module';
import { InvitationService } from 'src/invitation';

import { mockUser } from './factory';

describe('Access control (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let mongod: MongoMemoryServer;
  let invitationService: InvitationService;
  let authClient: AuthCoreAPIClient;

  // const mongoUrl = `${settings.mongo.test}/pal-access-control-e2e`;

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
              '*, *': 'sys:root,sys:service,pal:admin',
              'GET, /invitations/*': 'pal:user',
              'GET, /invitations': '!pal:user',
            });
          return accessControlService;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
    invitationService = moduleFixture.get<InvitationService>(InvitationService);

    authClient = moduleFixture.get('AUTH_CLIENT');
  });

  afterEach(async () => {
    await app.close();
    await mongod.stop();
  });

  it(`access control for public api`, async () => {
    await request(app.getHttpServer())
      .get('/hello')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
  });

  it(`access control for protected api`, async () => {
    const userMocked = await mockUser(authClient, true);
    const user = userMocked.user;

    const invitation = await invitationService.create({
      createBy: user.id,
      virtualDeviceId: new Types.ObjectId().toString(),
    });

    // 认证失败
    await request(app.getHttpServer())
      .get('/invitations')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(401);

    // super 用户
    await request(app.getHttpServer())
      .get('/invitations')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign(
          { super: true },
          { expiresIn: '5m', subject: new Types.ObjectId().toString() },
        )}`,
      )
      .expect(200);

    // 错误的请求方法 无权限
    await request(app.getHttpServer())
      .patch(`/invitations/${invitation.id}`)
      .send({
        createBy: new Types.ObjectId().toString(),
      })
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign({ roles: ['pal:user'] }, { expiresIn: '5m', subject: 'xxxx' })}`,
      )
      .expect(403);

    await request(app.getHttpServer())
      .get(`/invitations/${invitation.id}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign({ roles: ['pal:user'] }, { expiresIn: '5m', subject: 'xxxx' })}`,
      )
      .expect(200);

    // 无权限 (正向)
    await request(app.getHttpServer())
      .get('/invitations')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign({ roles: ['user'] }, { expiresIn: '5m', subject: 'xxxx' })}`,
      )
      .expect(403);

    // 无权限 (反向)
    await request(app.getHttpServer())
      .get('/invitations')
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .set(
        'Authorization',
        `Bearer ${jwtService.sign({ roles: ['pal:user'] }, { expiresIn: '5m', subject: 'xxxx' })}`,
      )
      .expect(403);
  });
});
