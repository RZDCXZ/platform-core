/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";
import { mockTestUser, Permissions } from "cypress/support/helpers";
import { createNamespace, createUser } from "cypress/support/seed";

describe("Namespace Delete Modal", () => {
  let seedViewerResult: UserAndNamespace;
  let seedEditorResult: UserAndNamespace;
  let seedAdminResult: UserAndNamespace;

  const admin = mockTestUser([Permissions.PARTNER_PROFILE_ADMIN]);
  const viewer = mockTestUser([Permissions.PARTNER_PROFILE_VIEWER], admin.ns);
  const editor = mockTestUser([Permissions.PARTNER_PROFILE_EDITOR], admin.ns);

  const fakerName = faker.string.alpha({ length: 8, casing: "lower" });
  const namespaceWithUser = {
    name: `${fakerName}1`,
    key: `${fakerName}1`,
  };
  const namespaceWithoutUser = {
    name: `${fakerName}2`,
    key: `${fakerName}2`,
  };

  before(() => {
    cy.seedUser(viewer).then((result) => {
      seedViewerResult = result;
      cy.log(
        `Test user with viewer permission is created : ${result.user.email}`,
      );
    });
    cy.seedUser(editor).then((result) => {
      seedEditorResult = result;
      cy.log(
        `Test user with editor permission is created : ${result.user.email}`,
      );
    });
    cy.seedUser(admin)
      .then((result) => {
        seedAdminResult = result;
        cy.log(
          `Test user with admin permission is created : ${result.user.email}`,
        );
      })
      .then(() => {
        return createNamespace({
          name: namespaceWithoutUser.name,
          key: namespaceWithoutUser.key,
          parent: admin.ns,
        });
      })
      .then(() => {
        return createNamespace({
          name: namespaceWithUser.name,
          key: namespaceWithUser.key,
          parent: admin.ns,
        });
      })
      .then(() => {
        return createUser({
          email: faker.internet.email(),
          ns: `${admin.ns}/${namespaceWithUser.key}`,
        });
      });
  });

  context("Test Delete Permission", () => {
    // viewer 权限用户不具有删除组织的权限 删除按钮不可见
    it("should hide delete button for user with viewer permission", () => {
      cy.loginViaUi(viewer.email, viewer.password, viewer.ns);
      cy.visit("/partner-profile/user-mgt");
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithUser.key}"]`)
        .should("be.visible")
        .parent()
        .then(($el) => {
          $el.click();
        });
      cy.get('[data-cy="tree-delete-button"]').should("not.exist");
    });

    // editor 权限用户不具有删除组织的权限 删除按钮不可见
    it("should hide delete button for user with editor permission", () => {
      cy.loginViaUi(editor.email, editor.password, editor.ns);
      cy.visit("/partner-profile/user-mgt");
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithUser.key}"]`)
        .should("be.visible")
        .parent()
        .then(($el) => {
          $el.click();
        });
      cy.get('[data-cy="tree-delete-button"]').should("not.exist");
    });

    // admin 权限用户不具有删除组织的权限 删除按钮不可见
    it("should hide delete button for user with admin permission", () => {
      cy.loginViaUi(admin.email, admin.password, admin.ns);
      cy.visit("/partner-profile/user-mgt");
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithUser.key}"]`)
        .should("be.visible")
        .parent()
        .then(($el) => {
          $el.click();
        });
      cy.get('[data-cy="tree-delete-button"]').should("exist");
    });
  });

  context("Test Delete Namespace", () => {
    beforeEach(() => {
      cy.loginViaUi(admin.email, admin.password, admin.ns);
      cy.visit("/partner-profile/user-mgt");
    });

    // 当组织内有用户的时候 提示无法删除
    it("should display error because namespace has users", () => {
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithUser.key}"]`)
        .should("be.visible")
        .parent()
        .then(($el) => {
          $el.click();
        });

      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithUser.key}"]`)
        .parent()
        .within(() => {
          cy.get('[data-cy="tree-delete-button"]').click();
        });
      cy.contains("请将该分组下用户移出后再次尝试删除").should("exist");
    });

    // 测试取消按钮
    it("should change nothing", () => {
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithoutUser.key}"]`)
        .should("be.visible")
        .parent()
        .then(($el) => {
          $el.click();
        });
      cy.wait(1000);

      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithoutUser.key}"]`)
        .parent()
        .within(() => {
          cy.get('[data-cy="tree-delete-button"]').click();
        });

      cy.get('[data-cy="dialog-box"]').should("be.visible"); // 弹窗出现

      cy.get('[data-cy="delete-namespace-cancel"]').should("be.visible");
      cy.get('[data-cy="delete-namespace-confirm"]').should("be.visible");

      cy.get('[data-cy="delete-namespace-cancel"]').click();
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithoutUser.name}"]`)
        .should("exist");
    });

    it("should delete partner profile", () => {
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithoutUser.key}"]`)
        .should("be.visible")
        .parent()
        .then(($el) => {
          $el.click();
        });
      cy.wait(1000);

      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithoutUser.key}"]`)
        .parent()
        .within(() => {
          cy.get('[data-cy="tree-delete-button"]').click();
        });
      cy.get('[data-cy="delete-namespace-confirm"]').click();
      cy.contains("分组删除成功").should("be.visible");
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${namespaceWithoutUser.name}"]`)
        .should("not.exist");
    });
  });

  after(() => {
    cy.cleanupUser(seedViewerResult);
    cy.cleanupUser(seedEditorResult);
    cy.cleanupUser(seedAdminResult);
  });
});
