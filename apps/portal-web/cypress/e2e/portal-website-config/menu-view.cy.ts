/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";
import { upsertPortalMenu } from "cypress/support/seed";

describe("Portal Menu View", () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split("@");

  // 测试用户
  let userWithoutPermission: UserAndNamespace;
  let userWithViewPermission: UserAndNamespace;
  let userWithEditPermission: UserAndNamespace;

  // 用户配置
  const testUserWithoutPermission = {
    nickname: `${nickname}-no-perm`,
    email: `${nickname}-no-perm@faker.${ns}`,
    password: "Hai12345",
    ns: `faker-no-perm.${ns}`,
    roles: [],
  };

  const testUserWithViewPermission = {
    nickname: `${nickname}-view`,
    email: `${nickname}-view@faker.${ns}`,
    password: "Hai12345",
    ns: `faker-view.${ns}`,
    roles: ["pt:hvv.pwc:view"],
  };

  const testUserWithEditPermission = {
    nickname: `${nickname}-edit`,
    email: `${nickname}-edit@faker.${ns}`,
    password: "Hai12345",
    ns: `faker-edit.${ns}`,
    roles: ["pt:hvv.pwc:edit", "pt:hvv.pwc:admin", "pt:hvv.pwc:view"],
  };

  // 菜单测试数据
  const testMenuData = {
    items: [
      {
        title: "主菜单1",
        url: "/main1",
        children: [
          {
            title: "子菜单1-1",
            url: "/sub1-1",
            children: [],
          },
        ],
      },
      {
        title: "主菜单2",
        url: "/main2",
        children: [],
      },
    ],
  };

  before(() => {
    // 创建测试用户
    cy.seedUser(testUserWithoutPermission).then((result) => {
      userWithoutPermission = result;
    });
    cy.seedUser(testUserWithViewPermission).then((result) => {
      userWithViewPermission = result;
    });
    cy.seedUser(testUserWithEditPermission).then((result) => {
      userWithEditPermission = result;
    });

    // 插入菜单数据
    cy.wrap(upsertPortalMenu(testMenuData));
  });

  context("权限验证", () => {
    it("无权限用户应重定向到403页面", () => {
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
      cy.visit("/portal-website-config/menu");
      cy.url().should("include", "/403");
    });

    it("有view权限用户应显示页面但无编辑按钮", () => {
      cy.loginViaUi(
        testUserWithViewPermission.email,
        testUserWithViewPermission.password,
        testUserWithViewPermission.ns,
      );
      cy.visit("/portal-website-config/menu");

      cy.get('[data-cy="menu-edit-button"]').should("not.exist");
    });
  });

  context("菜单展示", () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithEditPermission.email,
        testUserWithEditPermission.password,
        testUserWithEditPermission.ns,
      );
      cy.visit("/portal-website-config/menu");
    });

    it("应正确显示菜单结构", () => {
      // 验证主菜单数量
      cy.get('[data-cy="menu-container"]').children().should("have.length", 2);

      // 验证第一个主菜单
      cy.get('[data-cy="menu-container"]')
        .children()
        .first()
        .within(() => {
          cy.get('[data-cy="menu-title"]').should("contain", "主菜单1");
          cy.get('[data-cy="menu-url"]').should("contain", "/main1");

          // 验证子菜单
          cy.get('[data-cy="submenu-container"]')
            .children()
            .first()
            .within(() => {
              cy.get('[data-cy="menu-title"]').should("contain", "子菜单1-1");
              cy.get('[data-cy="menu-url"]').should("contain", "/sub1-1");
            });
        });
    });

    it("应显示编辑按钮并可跳转", () => {
      cy.get('[data-cy="menu-edit-button"]').should("exist").click();

      cy.url().should("include", "/portal-website-config/menu");
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithViewPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
