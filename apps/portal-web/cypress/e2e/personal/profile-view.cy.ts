/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";

describe("Profile View", () => {
  const testEmail = faker.internet.email();
  const [nickname] = testEmail.split("@");

  // 测试用户配置
  const testUser = {
    nickname,
    email: testEmail,
    password: "Hai12345",
    ns: `faker.${nickname}`,
    avatar: faker.image.avatarGitHub(),
  };

  let seedResult: UserAndNamespace;

  before(() => {
    // 创建测试用户
    cy.seedUser(testUser).then((result) => {
      seedResult = result;
    });
  });

  beforeEach(() => {
    // 每次测试前登录
    cy.loginViaUi(testUser.email, testUser.password, testUser.ns);
    cy.visit("/personal/profile");
  });

  context("基本信息展示", () => {
    it("应正确显示用户头像", () => {
      cy.get('[data-cy="user-avatar"]')
        .should("be.visible")
        .and("have.class", "ui-avatar");
    });

    it("应正确显示用户昵称", () => {
      cy.get('[data-cy="user-nickname"]').should("contain", testUser.nickname);
    });
  });

  context("编辑功能", () => {
    it("应显示编辑按钮", () => {
      cy.get('[data-cy="edit-button"]').should("be.visible");
    });

    it("应正确跳转到编辑页面", () => {
      cy.get('[data-cy="edit-button"]').click();
      cy.url().should("include", "/personal/profile/edit");
    });
  });

  after(() => {
    // 清理测试用户
    cy.cleanupUser(seedResult);
  });
});
