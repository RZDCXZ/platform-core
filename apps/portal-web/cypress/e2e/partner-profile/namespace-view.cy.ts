/// <reference types="cypress" />

import { fakerZH_CN as faker } from "@faker-js/faker";

import type { UserAndNamespace } from "cypress/support/commands";
import { mockTestUser, Permissions } from "cypress/support/helpers";
import { createNamespace } from "cypress/support/seed";

describe("Namespace View Page", () => {
  let seedViewerResult: UserAndNamespace;
  let seedEditorResult: UserAndNamespace;
  let seedAdminResult: UserAndNamespace;

  const admin = mockTestUser([Permissions.PARTNER_PROFILE_ADMIN]);
  const viewer = mockTestUser([Permissions.PARTNER_PROFILE_VIEWER], admin.ns);
  const editor = mockTestUser([Permissions.PARTNER_PROFILE_EDITOR], admin.ns);

  const fakerName = faker.string.alpha({ length: 8, casing: "lower" });
  const defaultNamespace = {
    name: fakerName,
    key: fakerName,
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
          name: defaultNamespace.name,
          key: defaultNamespace.key,
          parent: admin.ns,
        });
      });
  });
  context("Test View Permission", () => {
    // viewer 权限用户具有查看用户的权限
    it("should display view button for user with viewer permission", () => {
      cy.loginViaUi(viewer.email, viewer.password, viewer.ns);
      cy.visit("/partner-profile/user-mgt");
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${defaultNamespace.key}"]`)
        .should("be.visible")
        .parent()
        .then(($el) => {
          $el.click();
        });
      cy.get('[data-cy="tree-view-button"]').should("be.visible");
      cy.get('[data-cy="tree-view-button"]').click();
      cy.location("pathname", { timeout: 10000 }).should(
        "match",
        /^\/partner-profile\/user-mgt\/namespaces\/[a-f0-9]{24}$/,
      );
    });

    // editor 权限用户具有查看用户的权限
    it("should display view button for user with editor permission", () => {
      cy.loginViaUi(editor.email, editor.password, editor.ns);
      cy.visit("/partner-profile/user-mgt");
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${defaultNamespace.key}"]`)
        .should("be.visible")
        .parent()
        .then(($el) => {
          $el.click();
        });
      cy.get('[data-cy="tree-view-button"]').should("be.visible");
      cy.get('[data-cy="tree-view-button"]').click();
      cy.location("pathname", { timeout: 10000 }).should(
        "match",
        /^\/partner-profile\/user-mgt\/namespaces\/[a-f0-9]{24}$/,
      );
    });

    // admin 权限用户具有查看用户的权限
    it("should display view button for user with admin permission", () => {
      cy.loginViaUi(admin.email, admin.password, admin.ns);
      cy.visit("/partner-profile/user-mgt");
      cy.get(`[data-cy="namespace-tree"]`)
        .find(`div[data-tip="${defaultNamespace.key}"]`)
        .should("be.visible")
        .parent()
        .then(($el) => {
          $el.click();
        });
      cy.get('[data-cy="tree-view-button"]').should("be.visible");
      cy.get('[data-cy="tree-view-button"]').click();
      cy.location("pathname", { timeout: 10000 }).should(
        "match",
        /^\/partner-profile\/user-mgt\/namespaces\/[a-f0-9]{24}$/,
      );
    });
  });

  after(() => {
    cy.cleanupUser(seedViewerResult);
    cy.cleanupUser(seedEditorResult);
    cy.cleanupUser(seedAdminResult);
  });
});
