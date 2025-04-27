/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";
import { upsertPortalMenu } from "cypress/support/seed";

describe("Portal Menu Edit", () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split("@");

  // 测试用户
  let userWithoutPermission: UserAndNamespace;
  let userWithEditPermission: UserAndNamespace;
  let userWithViewPermission: UserAndNamespace;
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
    roles: ["pt:hvv.pwc:view", "pt:hvv.pwc:admin"],
  };

  const testUserWithEditPermission = {
    nickname: `${nickname}-edit`,
    email: `${nickname}-edit@faker.${ns}`,
    password: "Hai12345",
    ns: `faker-edit.${ns}`,
    roles: ["pt:hvv.pwc:edit", "pt:hvv.pwc:admin", "pt:hvv.pwc:view"],
  };

  // 初始菜单数据
  const initialMenuData = {
    items: [
      {
        title: "初始主菜单",
        url: "/initial-main",
        children: [
          {
            title: "初始子菜单",
            url: "/initial-sub",
            children: [],
          },
        ],
      },
    ],
  };

  before(() => {
    // 创建测试用户
    cy.seedUser(testUserWithoutPermission).then((result) => {
      userWithoutPermission = result;
    });
    cy.seedUser(testUserWithEditPermission).then((result) => {
      userWithEditPermission = result;
    });
    cy.seedUser(testUserWithViewPermission).then((result) => {
      userWithViewPermission = result;
    });

    // 插入初始数据
    cy.wrap(upsertPortalMenu(initialMenuData));
  });

  context("权限验证", () => {
    it("无权限用户应重定向到403页面", () => {
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
      cy.visit("/portal-website-config/menu/edit");
      cy.url().should("include", "/403");
    });

    it("有view权限用户应看不到新增和删除按钮", () => {
      cy.loginViaUi(
        testUserWithViewPermission.email,
        testUserWithViewPermission.password,
        testUserWithViewPermission.ns,
      );
      cy.visit("/portal-website-config/menu/edit");

      // 验证主菜单操作按钮
      cy.get('[data-cy="add-main-menu"]').should("not.exist");
      cy.get('[data-cy="delete-button"]').should("not.exist");

      // 验证子菜单操作按钮
      cy.get('[data-cy="add-submenu"]').should("not.exist");
      cy.get('[data-cy="delete-button"]').should("not.exist");
    });
  });

  context("编辑功能", () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithEditPermission.email,
        testUserWithEditPermission.password,
        testUserWithEditPermission.ns,
      );
      cy.visit("/portal-website-config/menu/edit");
    });

    it("应正确加载初始数据", () => {
      cy.get('[data-cy="menu-title-input"]')
        .first()
        .should("have.value", "初始主菜单");
      cy.get('[data-cy="menu-url-input"]')
        .first()
        .should("have.value", "/initial-main");
    });

    it("应验证必填字段", () => {
      cy.get('[data-cy="menu-title-input"]').first().should("not.be.disabled");
      cy.get('[data-cy="menu-title-input"]').first().clear();
      cy.get('[data-cy="save-button"]').click();

      cy.get('[data-cy="error-message"]')
        .should("be.visible")
        .and("contain", "菜单标题不能为空");
    });

    it("应支持添加主菜单", () => {
      cy.get('[data-cy="add-main-menu"]').click();
      cy.get('[data-cy="menu-item"]').should("have.length", 2);
    });

    it("应支持添加子菜单", () => {
      cy.get('[data-cy="add-submenu"]').first().click();
      cy.get('[data-cy="submenu-item"]').should("have.length", 2);
    });

    it("应支持删除菜单项", () => {
      cy.get('[data-cy="delete-button"]').first().click();
      cy.get('[data-cy="menu-item"]').should("not.exist");
    });

    it("应成功提交更新", () => {
      cy.get('[data-cy="menu-title-input"]').first().should("not.be.disabled");
      const newTitle = "更新后的菜单";
      cy.get('[data-cy="menu-title-input"]').first().clear();
      cy.wait(1000);
      cy.get('[data-cy="menu-title-input"]').first().type(newTitle);

      cy.get('[data-cy="save-button"]').click();
      cy.url().should("include", "/portal-website-config/menu");
      cy.contains("portal 菜单已更新").should("exist");
      cy.get('[data-cy="menu-title-input"]')
        .first()
        .should("have.value", newTitle);
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithViewPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
