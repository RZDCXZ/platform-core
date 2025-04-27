/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";
import { createPartner } from "cypress/support/seed";

describe("Partners List View", () => {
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
    roles: ["pt:hvv.pm:view", "pt:hvv.pm:admin"],
  };

  const testUserWithEditPermission = {
    nickname: `${nickname}-edit`,
    email: `${nickname}-edit@faker.${ns}`,
    password: "Hai12345",
    ns: `faker-edit.${ns}`,
    roles: ["pt:hvv.pm:edit", "pt:hvv.pm:view", "pt:hvv.pm:admin"],
  };

  const testPartner = {
    name: `${nickname}-partner-view`,
    loginNsKey: `faker-edit.${ns}`,
    loginEmailDomain: `faker-edit.${ns}`,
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
      createPartner(testPartner).catch(() => {
        // ignore
      });
    });
  });

  context("权限验证", () => {
    it("无权限用户应重定向到无权限页面", () => {
      cy.loginViaUi(
        testUserWithoutPermission.email,
        testUserWithoutPermission.password,
        testUserWithoutPermission.ns,
      );
      cy.visit("/partners");
      cy.url().should("include", "/403");
    });

    it("有view权限用户应显示页面但无编辑按钮", () => {
      cy.loginViaUi(
        testUserWithViewPermission.email,
        testUserWithViewPermission.password,
        testUserWithViewPermission.ns,
      );
      cy.visit("/partners");

      cy.get('[data-cy="partner-edit-button"]').should("not.exist");
      cy.get('[data-cy="partner-delete-button"]').should("not.exist");
    });
  });

  context("合作伙伴列表展示", () => {
    beforeEach(() => {
      cy.loginViaUi(
        testUserWithEditPermission.email,
        testUserWithEditPermission.password,
        testUserWithEditPermission.ns,
      );
      cy.visit("/partners");
    });

    it("应显示编辑和删除按钮", () => {
      cy.get('[data-cy="partner-edit-button"]').should("exist");
      cy.get('[data-cy="partner-detail-button"]').should("exist");
      cy.get('[data-cy="partner-delete-button"]').should("exist");
      // 查找并点击编辑按钮
      cy.get('[data-cy="partner-edit-button"]')
        .first()
        .scrollIntoView()
        .should("be.visible")
        .click();
      cy.location("pathname", { timeout: 60000 }).should(
        "match",
        /^\/partners\/[a-f0-9]{24}\/edit$/,
      );
      cy.visit("/partners");
      // 查找并点击详情按钮
      cy.get('[data-cy="partner-detail-button"]')
        .first()
        .scrollIntoView()
        .should("be.visible")
        .click();
      cy.location("pathname", { timeout: 60000 }).should(
        "match",
        /^\/partners\/[a-f0-9]{24}/,
      );
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithViewPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
