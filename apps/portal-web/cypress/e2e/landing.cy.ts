/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";
import {
  upsertPortalAd,
  upsertPortalAppList,
  upsertPortalBaseInfo,
} from "cypress/support/seed";

describe("Landing Page", () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split("@");

  let seedResult: UserAndNamespace;

  const testUser = {
    nickname,
    email: `${nickname}@faker.${ns}`,
    password: "Hai12345",
    ns: `faker.${ns}`,
    roles: ["pt:hvv.pp", "pt:hvv.pwc", "pt:hvv.pm:test"],
  };

  const testPortalBaseinfo = {
    logo: faker.image.avatarGitHub(),
    contactNum: faker.phone.number(),
    welcomeMessage: faker.word.words({ count: { min: 5, max: 10 } }),
  };

  const testPortalAd = {
    images: Array.from({ length: faker.number.int({ min: 3, max: 6 }) }, () =>
      faker.image.avatarGitHub(),
    ),
  };

  const testPortalAppList = {
    items: [
      {
        icon: faker.image.avatarGitHub(),
        name: "企业档案",
        notes: "Partner Profile",
        appId: "partner-profile",
        appPermId: "hvv.pp",
        runParams: "/partner-profile",
        showInList: true,
      },
      {
        icon: faker.image.avatarGitHub(),
        name: "Portal 设置",
        notes: "Portal Website Configture",
        appId: "portal-website-config",
        appPermId: "hvv.pwc",
        runParams: "/portal-website-config/base-info",
        showInList: true,
      },
      {
        icon: faker.image.avatarGitHub(),
        name: "合作伙伴管理",
        notes: "Partner Manager",
        appId: "partner-management",
        appPermId: "hvv.pm:",
        runParams: "/partners",
        showInList: true,
      },
    ],
  };

  before(() => {
    cy.seedUser(testUser).then((result) => {
      seedResult = result;
      cy.log(`Test user created: ${result.user.email}`);
    });

    cy.wrap(upsertPortalBaseInfo(testPortalBaseinfo));
    cy.wrap(upsertPortalAd(testPortalAd));
    cy.wrap(upsertPortalAppList(testPortalAppList));
  });

  beforeEach(() => {
    cy.loginViaUi(testUser.email, testUser.password, testUser.ns);
    cy.loginViaUi(testUser.email, testUser.password, testUser.ns);
  });

  // 顶部导航栏
  context("Top Bar", () => {
    it("should display the top bar", () => {
      cy.visit("/");
      cy.get('[data-cy="landing-page-topbar"]').should("exist");
    });

    it("should show default logo images", () => {
      cy.wrap(
        upsertPortalBaseInfo({
          ...testPortalBaseinfo,
          logo: "",
        }),
      );

      cy.wrap(
        upsertPortalBaseInfo({
          ...testPortalBaseinfo,
          logo: "",
        }),
      );

      cy.visit("/");
      cy.get('[data-cy="landing-page-topbar"] [alt="logo-dark"]')
        .should("have.attr", "src")
        .and("include", "logo-blue");
      cy.get('[data-cy="landing-page-topbar"] [alt="logo-light"]')
        .should("have.attr", "src")
        .and("include", "logo");
    });

    it("should display user-specific logos", () => {
      cy.wrap(upsertPortalBaseInfo(testPortalBaseinfo));

      cy.visit("/");
      cy.get('[data-cy="landing-page-topbar"] [alt="logo-dark"]')
        .should("have.attr", "src")
        .and("include", "http");
      cy.get('[data-cy="landing-page-topbar"] [alt="logo-light"]')
        .should("have.attr", "src")
        .and("include", "http");
    });
    it("should display user-specific logos", () => {
      cy.wrap(upsertPortalBaseInfo(testPortalBaseinfo));

      cy.visit("/");
      cy.get('[data-cy="landing-page-topbar"] [alt="logo-dark"]')
        .should("have.attr", "src")
        .and("include", "http");
      cy.get('[data-cy="landing-page-topbar"] [alt="logo-light"]')
        .should("have.attr", "src")
        .and("include", "http");
    });
  });

  // 用户信息卡片
  context("User Info Card", () => {
    it("should display the user info card", () => {
      cy.visit("/");

      // 验证卡片存在

      // 验证卡片存在
      cy.get('[data-cy="user-info-card"]').should("exist");

      // 验证用户头像
      cy.get('[data-cy="user-info-card"] .ui-avatar img')
        .should("have.attr", "src")
        .and("include", "default-avatar");

      // 验证用户昵称
      cy.get('[data-cy="user-info-card"] .text-lg').should(
        "have.text",
        testUser.nickname,
      );

      // 验证用户命名空间
      cy.get('[data-cy="user-info-card"] svg + span').should(
        "have.text",
        testUser.ns,
      );

      // 验证用户头像
      cy.get('[data-cy="user-info-card"] .ui-avatar img')
        .should("have.attr", "src")
        .and("include", "default-avatar");

      // 验证用户昵称
      cy.get('[data-cy="user-info-card"] .text-lg').should(
        "have.text",
        testUser.nickname,
      );

      // 验证用户命名空间
      cy.get('[data-cy="user-info-card"] svg + span').should(
        "have.text",
        testUser.ns,
      );
    });
  });

  // 广告卡片
  context("Ad Card", () => {
    it("should not display the ad card when there is no ad", () => {
      cy.wrap(upsertPortalAd({ images: [] }));

      cy.wrap(upsertPortalAd({ images: [] }));

      cy.visit("/");
      cy.get('[data-cy="ad-card"]').should("not.exist");
    });

    it("should display the ad card when ad data is available", () => {
      cy.wrap(upsertPortalAd(testPortalAd));

      cy.wrap(upsertPortalAd(testPortalAd));

      cy.visit("/");

      // 验证广告卡片存在

      // 验证广告卡片存在
      cy.get('[data-cy="ad-card"]').should("exist");

      // 验证所有图片是否与测试数据匹配
      cy.get('[data-cy="ad-card"] .slick-slide:not(.slick-cloned) img')
        .should("have.length", testPortalAd.images.length)
        .each(($img, index) => {
          cy.wrap($img)
            .should("have.attr", "src")
            .and("equal", testPortalAd.images[index]);
        });

      // 验证所有图片是否与测试数据匹配
      cy.get('[data-cy="ad-card"] .slick-slide:not(.slick-cloned) img')
        .should("have.length", testPortalAd.images.length)
        .each(($img, index) => {
          cy.wrap($img)
            .should("have.attr", "src")
            .and("equal", testPortalAd.images[index]);
        });
    });
  });

  // 应用列表卡片
  context("App List Card", () => {
    it("should not display the app list card when no apps are available", () => {
      cy.wrap(upsertPortalAppList({ items: [] }));

      cy.wrap(upsertPortalAppList({ items: [] }));

      cy.visit("/");
      cy.get('[data-cy="app-list-card"]').should("not.exist");
    });

    it("should display the app list card when apps are available", () => {
      cy.wrap(upsertPortalAppList(testPortalAppList));

      cy.wrap(upsertPortalAppList(testPortalAppList));

      cy.visit("/");

      // 验证应用列表卡片存在

      // 验证应用列表卡片存在
      cy.get('[data-cy="app-list-card"]').should("exist");

      // 验证应用列表数据
      cy.get('[data-cy="app-list-card"] .ui-card-body a').each(
        ($app, index) => {
          const app = testPortalAppList.items[index];

          // 验证应用名称
          cy.wrap($app).find("p").should("have.text", app.name);

          // 验证链接地址
          cy.wrap($app).should("have.attr", "href").and("equal", app.runParams);

          // 验证图标
          cy.wrap($app)
            .find("img")
            .should("have.attr", "src")
            .and(($src) => {
              // 验证原始 URL 或编码后的 URL 是否存在
              expect($src).to.satisfy(
                (src: string) =>
                  src.includes(app.icon) ||
                  src.includes(encodeURIComponent(app.icon)),
              );
            });
        },
      );

      // 验证应用列表数据
      cy.get('[data-cy="app-list-card"] .ui-card-body a').each(
        ($app, index) => {
          const app = testPortalAppList.items[index];

          // 验证应用名称
          cy.wrap($app).find("p").should("have.text", app.name);

          // 验证链接地址
          cy.wrap($app).should("have.attr", "href").and("equal", app.runParams);

          // 验证图标
          cy.wrap($app)
            .find("img")
            .should("have.attr", "src")
            .and(($src) => {
              // 验证原始 URL 或编码后的 URL 是否存在
              expect($src).to.satisfy(
                (src: string) =>
                  src.includes(app.icon) ||
                  src.includes(encodeURIComponent(app.icon)),
              );
            });
        },
      );
    });

    it("should display only apps the user has permission to access", () => {
      // 修改第一个应用的权限为用户没有的权限
      const testAppListWithFakePermission = {
        ...testPortalAppList,
        items: [
          {
            ...testPortalAppList.items[0],
            appPermId: "fake.hvv.pp", // 修改为用户没有的权限
          },
          ...testPortalAppList.items.slice(1), // 保持其他应用不变
        ],
      };

      cy.wrap(upsertPortalAppList(testAppListWithFakePermission));
      cy.visit("/");

      // 验证应用列表卡片存在
      cy.get('[data-cy="app-list-card"]').should("exist");

      // 验证只显示有权限的后两个应用
      cy.get('[data-cy="app-list-card"] .ui-card-body a')
        .should("have.length", 2) // 应该只显示两个应用
        .each(($app, index) => {
          const app = testAppListWithFakePermission.items[index + 1]; // 跳过第一个应用

          // 验证应用名称
          cy.wrap($app).find("p").should("have.text", app.name);

          // 验证链接地址
          cy.wrap($app).should("have.attr", "href").and("equal", app.runParams);

          // 验证图标
          cy.wrap($app)
            .find("img")
            .should("have.attr", "src")
            .and(($src) => {
              // 验证原始 URL 或编码后的 URL 是否存在
              expect($src).to.satisfy(
                (src: string) =>
                  src.includes(app.icon) ||
                  src.includes(encodeURIComponent(app.icon)),
              );
            });
        });

      // 验证应用列表卡片存在
      cy.get('[data-cy="app-list-card"]').should("exist");

      // 验证只显示有权限的后两个应用
      cy.get('[data-cy="app-list-card"] .ui-card-body a')
        .should("have.length", 2) // 应该只显示两个应用
        .each(($app, index) => {
          const app = testAppListWithFakePermission.items[index + 1]; // 跳过第一个应用

          // 验证应用名称
          cy.wrap($app).find("p").should("have.text", app.name);

          // 验证链接地址
          cy.wrap($app).should("have.attr", "href").and("equal", app.runParams);

          // 验证图标
          cy.wrap($app)
            .find("img")
            .should("have.attr", "src")
            .and(($src) => {
              // 验证原始 URL 或编码后的 URL 是否存在
              expect($src).to.satisfy(
                (src: string) =>
                  src.includes(app.icon) ||
                  src.includes(encodeURIComponent(app.icon)),
              );
            });
        });
    });

    it("should display only apps that are marked to show in the list", () => {
      // 修改最后一个应用的 showInList 为 false
      const testAppListWithHiddenApp = {
        ...testPortalAppList,
        items: [
          ...testPortalAppList.items.slice(0, 2), // 保持前两个应用不变
          {
            ...testPortalAppList.items[2],
            showInList: false, // 设置最后一个应用不显示
          },
        ],
      };

      cy.wrap(upsertPortalAppList(testAppListWithHiddenApp));
      cy.visit("/");

      // 验证应用列表卡片存在
      cy.get('[data-cy="app-list-card"]').should("exist");

      // 验证只显示前两个标记为显示的应用
      cy.get('[data-cy="app-list-card"] .ui-card-body a')
        .should("have.length", 2) // 应该只显示两个应用
        .each(($app, index) => {
          const app = testAppListWithHiddenApp.items[index];

          // 验证应用名称
          cy.wrap($app).find("p").should("have.text", app.name);

          // 验证链接地址
          cy.wrap($app).should("have.attr", "href").and("equal", app.runParams);

          // 验证图标
          cy.wrap($app)
            .find("img")
            .should("have.attr", "src")
            .and(($src) => {
              // 验证原始 URL 或编码后的 URL 是否存在
              expect($src).to.satisfy(
                (src: string) =>
                  src.includes(app.icon) ||
                  src.includes(encodeURIComponent(app.icon)),
              );
            });
        });

      // 验证应用列表卡片存在
      cy.get('[data-cy="app-list-card"]').should("exist");

      // 验证只显示前两个标记为显示的应用
      cy.get('[data-cy="app-list-card"] .ui-card-body a')
        .should("have.length", 2) // 应该只显示两个应用
        .each(($app, index) => {
          const app = testAppListWithHiddenApp.items[index];

          // 验证应用名称
          cy.wrap($app).find("p").should("have.text", app.name);

          // 验证链接地址
          cy.wrap($app).should("have.attr", "href").and("equal", app.runParams);

          // 验证图标
          cy.wrap($app)
            .find("img")
            .should("have.attr", "src")
            .and(($src) => {
              // 验证原始 URL 或编码后的 URL 是否存在
              expect($src).to.satisfy(
                (src: string) =>
                  src.includes(app.icon) ||
                  src.includes(encodeURIComponent(app.icon)),
              );
            });
        });
    });
  });

  after(() => {
    cy.cleanupUser(seedResult);
  });

  after(() => {
    cy.cleanupUser(seedResult);
  });
});
