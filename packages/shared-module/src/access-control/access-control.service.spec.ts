import * as fs from "fs";

import { Test, TestingModule } from "@nestjs/testing";

import { AccessControlService } from "./access-control.service";

describe("AccessControlService", () => {
  let service: AccessControlService;
  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AccessControlService],
    }).compile();

    service = module.get<AccessControlService>(AccessControlService);
  });

  afterAll(async () => {
    if (fs.existsSync("access-test.yml")) fs.unlinkSync("access-test.yml");
    if (fs.existsSync("access-test.yaml")) fs.unlinkSync("access-test.yaml");
    if (fs.existsSync("access-test.json")) fs.unlinkSync("access-test.json");
  });

  describe("loadAccessRouteMap", () => {
    it("should load yaml file", async () => {
      const content = `
      '*, *': sys:root,sys:service,auth:admin
      'POST|PATCH|PUT, users/*': auth:user_manager
      `;
      fs.writeFileSync("access-test.yml", content, "utf-8");
      expect(service.loadAccessRouteMap("access-test.yml")).toMatchObject({
        "*, *": "sys:root,sys:service,auth:admin",
        "POST|PATCH|PUT, users/*": "auth:user_manager",
      });
    });

    it("should load json file", async () => {
      const content = `
      {
        "*, *": "sys:root,sys:service,auth:admin",
        "POST|PATCH|PUT, users/*": "auth:user_manager"
      }
      `;
      fs.writeFileSync("access-test.json", content, "utf-8");
      expect(service.loadAccessRouteMap("access-test.json")).toMatchObject({
        "*, *": "sys:root,sys:service,auth:admin",
        "POST|PATCH|PUT, users/*": "auth:user_manager",
      });
    });
  });

  describe("getAccessRouteObject", () => {
    it("should get access route object", async () => {
      const routeMap = {
        "*, *": "sys:root,sys:service,auth:admin",
        "GET|PUT, /users": "auth:admin",
      };
      expect(service.getAccessRouteObject(routeMap)).toMatchObject([
        {
          method: "*",
          path: "*",
          roles: "sys:root,sys:service,auth:admin",
        },
        {
          method: "GET|PUT",
          path: "/users",
          roles: "auth:admin",
        },
      ]);
    });
  });

  describe("findMatchedRoutes", () => {
    it("should find matched routes", async () => {
      const accessRouteObj = [
        {
          method: "*",
          path: "*",
          roles: "sys:root,sys:service,auth:admin",
        },
        {
          method: "GET|PUT",
          path: "/users",
          roles: "auth:admin",
        },
        {
          method: "GET",
          path: "/users/*",
          roles: "auth:user_manager",
        },
        {
          method: "GET",
          path: "/users/:userId",
          roles: "auth:user_manager",
        },
        {
          method: "GET",
          path: "/namespaces/*/users",
          roles: "auth:user_manager",
        },
      ];

      expect(
        service.findMatchedRoutes(accessRouteObj, "/me", "GET"),
      ).toStrictEqual([accessRouteObj[0]]);
      expect(
        service.findMatchedRoutes(accessRouteObj, "/users", "PATCH"),
      ).toStrictEqual([accessRouteObj[0]]);
      expect(
        service.findMatchedRoutes(accessRouteObj, "/users", "GET"),
      ).toStrictEqual([accessRouteObj[0], accessRouteObj[1]]);
      expect(
        service.findMatchedRoutes(accessRouteObj, "/users", "PUT"),
      ).toStrictEqual([accessRouteObj[0], accessRouteObj[1]]);
      expect(
        service.findMatchedRoutes(accessRouteObj, "/users/123", "GET"),
      ).toStrictEqual([
        accessRouteObj[0],
        accessRouteObj[2],
        accessRouteObj[3],
      ]);
      expect(
        service.findMatchedRoutes(
          accessRouteObj,
          "/namespaces/123/users",
          "GET",
        ),
      ).toStrictEqual([accessRouteObj[0], accessRouteObj[4]]);
    });
  });

  describe("checkRole", () => {
    it("should match denied roles", async () => {
      expect(service.checkRole("!admin,root", ["root"])).toBeFalsy();
    });

    it("should match access roles", async () => {
      expect(service.checkRole("admin,root", ["root"])).toBeTruthy();
    });

    it("should not match roles", async () => {
      expect(service.checkRole("admin,root", ["user"])).toBeNull();
      expect(service.checkRole("!admin,root", ["user"])).toBeNull();
    });
  });
});
