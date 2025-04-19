/// <reference types="cypress" />

import type { UserAndNamespace } from 'cypress/support/commands';
import { mockTestUser, Permissions } from 'cypress/support/helpers';

describe('Partner Profile Page', () => {
  let seedViewerResult: UserAndNamespace;
  let seedNoPermissionUserResult: UserAndNamespace;

  const viewer = mockTestUser([Permissions.PARTNER_PROFILE_VIEWER]);
  const noPermissionUser = mockTestUser([]);

  before(() => {
    cy.seedUser(viewer).then((result) => {
      seedViewerResult = result;
      cy.log(`Test user created: ${result.user.email}`);
    });
    cy.seedUser(noPermissionUser).then((result) => {
      seedNoPermissionUserResult = result;
      cy.log(`Test user created: ${result.user.email}`);
    });
  });

  context('Test Permissions', () => {
    it('should redirect to Partner Profile Page when user has permission to access', () => {
      cy.loginViaUi(viewer.email, viewer.password, viewer.ns);
      cy.visit('/partner-profile/user-mgt');
      cy.location('pathname', { timeout: 10000 }).should(
        'eq',
        '/partner-profile/user-mgt',
      );
    });

    it('should hide partner profile button', () => {
      cy.loginViaUi(
        noPermissionUser.email,
        noPermissionUser.password,
        noPermissionUser.ns,
      );
      cy.visit('/partner-profile/user-mgt');
      cy.location('pathname', { timeout: 10000 }).should('eq', '/403');
    });
  });

  after(() => {
    cy.cleanupUser(seedViewerResult);
    cy.cleanupUser(seedNoPermissionUserResult);
  });
});
