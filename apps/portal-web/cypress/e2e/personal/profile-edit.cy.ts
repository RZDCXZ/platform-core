/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";

describe("Profile Edit", () => {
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
    cy.visit("/personal/profile/edit");
  });

  context("功能验证", () => {
    it("应验证必填字段", () => {
      cy.get('[data-cy="nickname-input"]').clear();
      cy.get('[data-cy="submit-button"]').click();

      cy.get('[data-cy="error-message"]')
        .should("have.length", 1)
        .each(($error) => {
          expect($error.text()).to.match(/不能为空/);
        });
    });
  });

  context("验证头像", () => {
    it("应是可编辑的", () => {
      cy.get(".filepond--action-edit-item", { timeout: 10000 }).should("exist");
    });

    it("应是可删除的", () => {
      cy.get(".filepond--action-remove-item", { timeout: 10000 }).should(
        "exist",
      );
    });
  });

  context("保存功能", () => {
    it("应成功更新个人信息", () => {
      const newNickname = faker.person.firstName();

      cy.get('[data-cy="nickname-input"]').clear().type(newNickname);
      cy.get('[data-cy="submit-button"]').click();

      cy.url().should("include", "/personal/profile");

      // 验证昵称是否更新
      cy.get('[data-cy="nickname-input"]').should("have.value", newNickname);
    });
  });

  after(() => {
    // 清理测试用户
    cy.cleanupUser(seedResult);
  });
});
