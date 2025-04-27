/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";
import { createPartner } from "cypress/support/seed";

describe("Partner Edit View", () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split("@");

  // 测试用户
  let userWithoutPermission: UserAndNamespace;
  let userWithEditPermission: UserAndNamespace;

  // 用户配置
  const testUserWithoutPermission = {
    nickname: `${nickname}-no-perm`,
    email: `${nickname}-no-perm@faker.${ns}`,
    password: "Hai12345",
    ns: `faker-no-perm.${ns}`,
    roles: [],
  };

  const testUserWithEditPermission = {
    nickname: `${nickname}-edit`,
    email: `${nickname}-edit@faker.${ns}`,
    password: "Hai12345",
    ns: `faker-edit.${ns}`,
    roles: ["pt:hvv.pm:edit", "pt:hvv.pm:view", "pt:hvv.pm:admin"],
  };

  const testPartner = {
    id: faker.string.uuid(),
    name: `${nickname}-partner-edit`,
    loginNsKey: `faker-edit.${ns}`,
    loginEmailDomain: `faker-edit.${ns}`,
  };

  before(() => {
    // 创建测试用户
    cy.seedUser(testUserWithoutPermission).then((result) => {
      userWithoutPermission = result;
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
      cy.visit(`/partners/${testPartner.id}/edit`);
      cy.url().should("include", "/403");
    });
  });

  context("合作伙伴编辑功能", () => {
    beforeEach(() => {
      cy.viewport(1000, 660);
      cy.loginViaUi(
        testUserWithEditPermission.email,
        testUserWithEditPermission.password,
        testUserWithEditPermission.ns,
      );
      cy.visit("/partners");
    });
    it("应允许编辑并保存合作伙伴信息", () => {
      // 查找并点击编辑按钮
      cy.get('[data-cy="partner-edit-button"]', { timeout: 10000 }).should(
        "exist",
      );
      cy.get('[data-cy="partner-edit-button"]').first().click();
      cy.location("pathname", { timeout: 60000 }).should(
        "match",
        /^\/partners\/[a-f0-9]{24}\/edit$/,
      );
      const updatedPartnerData = {
        name: faker.company.name(),
        loginNsKey: faker.string.alphanumeric(10),
        loginEmailDomain: faker.internet.domainName(),
        fullName: faker.company.name(),
        usciCode: faker.string.alphanumeric(18),
        contactName: faker.person.fullName(),
        contactNum: faker.phone.number(),
        licensePic: faker.image.avatarGitHub(),
        acl: {
          roles: [faker.lorem.word(), faker.lorem.word()],
          deviceSeries: [
            parseInt(faker.string.numeric()),
            parseInt(faker.string.numeric()),
          ],
          namespaces: [faker.lorem.word(), faker.lorem.word()],
          products: [faker.lorem.word(), faker.lorem.word()],
        },
      };

      // 填写表单
      cy.get('[data-cy="partner-name"]').clear().type(updatedPartnerData.name);
      cy.get('[data-cy="partner-login-email-domain"]')
        .clear()
        .type(updatedPartnerData.loginEmailDomain);
      cy.get('[data-cy="partner-full-name"]')
        .clear()
        .type(updatedPartnerData.fullName);
      cy.get('[data-cy="partner-usci-code"]')
        .clear()
        .type(updatedPartnerData.usciCode);
      cy.get('[data-cy="partner-contact-name"]')
        .clear()
        .type(updatedPartnerData.contactName);
      cy.get('[data-cy="partner-contact-num"]')
        .clear()
        .type(updatedPartnerData.contactNum);

      // 清除并选择新的 loginNsKey
      // cy.get('[data-cy="partner-select"]').first().click();
      // // 获取所有选项的列表
      // cy.get('[role="option"]', { timeout: 60000 }).then((options) => {
      //   const randomIndex = Math.floor(Math.random() * options.length);
      //   const randomOption = options[randomIndex];
      //   cy.wrap(randomOption).click({ force: true });
      // });
      // cy.get("body").click({ force: true });
      // // 清除并选择新的 acl.roles
      // cy.get('[data-cy="partner-select"]').eq(1).scrollIntoView().click();

      // const allowedRoles = ["hvv.pm:edit", "hvv.pm:view", "hvv.pm:admin"];
      // const randomRole =
      //   allowedRoles[Math.floor(Math.random() * allowedRoles.length)];

      // cy.contains('[role="option"]', randomRole, { timeout: 60000 }).click({
      //   force: true,
      // });

      // cy.get("body").click({ force: true });
      // // 清除并选择新的 acl.deviceSeries
      // // cy.get('[data-cy="partner-select"]').eq(2).scrollIntoView().click();
      // // // 随机选择一个选项
      // // cy.get('[role="option"]', { timeout: 60000 }).then((options) => {
      // //   const randomIndex = Math.floor(Math.random() * options.length);
      // //   const randomOption = options[randomIndex];
      // //   cy.wrap(randomOption).click({ force: true });
      // // });
      // // cy.get('[data-cy="partner-select"]').eq(2).click();
      // // 清除并选择新的 acl.namespaces

      // cy.get('[data-cy="partner-select"]').eq(3).scrollIntoView().click();

      // cy.get('[role="option"]', { timeout: 60000 }).then((options) => {
      //   const randomIndex = Math.floor(Math.random() * options.length);
      //   const randomOption = options[randomIndex];

      //   cy.wrap(randomOption).click({ force: true });
      // });

      // cy.get("body").click({ force: true });

      // // 清除并选择新的 acl.products

      // cy.get('[data-cy="partner-select"]').eq(4).scrollIntoView().click();

      // cy.get('[role="option"]', { timeout: 60000 }).then((options) => {
      //   const randomIndex = Math.floor(Math.random() * options.length);
      //   const randomOption = options[randomIndex];

      //   cy.wrap(randomOption).click({ force: true });
      // });

      // cy.get("body").click({ force: true });
      // 提交表单
      cy.get('[data-cy="save-button"]').click();

      // // 验证保存成功后的页面跳转
      // cy.contains("合作伙伴已更新").should("exist");
    });
  });

  after(() => {
    // 清理测试数据
    cy.cleanupUser(userWithoutPermission);
    cy.cleanupUser(userWithEditPermission);
  });
});
