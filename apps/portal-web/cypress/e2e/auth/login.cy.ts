/// <reference types="cypress" />
import { fakerZH_CN as faker } from '@faker-js/faker';

import type { UserAndNamespace } from 'cypress/support/commands';

describe('Logging In', () => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split('@');

  let seedResult: UserAndNamespace;

  const testUser = {
    nickname,
    email: `${nickname}@faker.${ns}`,
    password: 'Hai12345',
    ns: `faker.${ns}`,
    roles: ['pt:hvv.pp', 'pt:hvv.pwc', 'pt:hvv.pm:test'],
  };

  before(() => {
    cy.seedUser(testUser).then((result) => {
      seedResult = result;
      cy.log(`Test user created: ${result.user.email}`);
    });
  });

  context('When the user is not authorized', () => {
    it('should redirect to login page without authorization', () => {
      cy.visit('/');
      cy.url().should('include', '/auth/login');
      cy.get('#email').should('exist');
      cy.get('#password').should('exist');
      cy.get('#password').should('have.attr', 'type', 'password');
      cy.get('#scope').should('exist');
      cy.get('#scope').should('not.be.visible');
    });

    it('should send form error without email', () => {
      cy.visit('/auth/login');
      cy.get('#password').type(testUser.password);
      cy.get('#password').type(testUser.password);
      cy.contains('button', '登录').click();
      cy.contains('span', '请输入邮箱地址').should('be.visible');
    });

    it('should send form error without password', () => {
      cy.visit('/auth/login');
      cy.get('#email').type(testUser.email);
      cy.get('#email').type(testUser.email);
      cy.contains('button', '登录').click();
      cy.contains('span', '请输入密码').should('be.visible');
    });

    it('should send an unauthorized error', () => {
      // 匹配包含必要登录参数的请求
      cy.intercept('POST', '/auth/login', (req) => {
        try {
          const body = JSON.parse(req.body as string) as Record<
            string,
            string
          >[];
          if (
            'email' in body[0] &&
            'password' in body[0] &&
            'scope' in body[0]
          ) {
            req.alias = 'loginRequest';
          }
          req.continue();
        } catch (e) {
          req.continue();
        }
      }).as('pageRequest');
      // 匹配包含必要登录参数的请求
      cy.intercept('POST', '/auth/login', (req) => {
        try {
          const body = JSON.parse(req.body as string) as Record<
            string,
            string
          >[];
          if (
            'email' in body[0] &&
            'password' in body[0] &&
            'scope' in body[0]
          ) {
            req.alias = 'loginRequest';
          }
          req.continue();
        } catch (e) {
          req.continue();
        }
      }).as('pageRequest');

      cy.visit('/auth/login');
      cy.get('#email').type(testUser.email);
      cy.get('#password').type(testUser.password);
      cy.get('#email').type(testUser.email);
      cy.get('#password').type(testUser.password);
      cy.contains('button', '不是该企业').click();
      cy.get('#scope').should('be.visible');
      cy.get('#scope').clear().type(`unauthorized.${testUser.ns}`);
      cy.get('#scope').clear().type(`unauthorized.${testUser.ns}`);
      cy.contains('button', '登录').click();

      // 等待特定的登录请求
      // 等待特定的登录请求
      cy.wait('@loginRequest').its('response.statusCode').should('eq', 303);

      cy.get('[role="alert"]').should('exist');
    });
  });

  context('When the user is authorized', () => {
    it('should redirect after successful login', () => {
      // 匹配包含必要登录参数的请求
      cy.intercept('POST', '/auth/login?redirectTo=/', (req) => {
        try {
          const body = JSON.parse(req.body as string) as Record<
            string,
            string
          >[];
          if (
            'email' in body[0] &&
            'password' in body[0] &&
            'scope' in body[0]
          ) {
            req.alias = 'loginRequest';
          }
          req.continue();
        } catch (e) {
          req.continue();
        }
      }).as('pageRequest');
      // 匹配包含必要登录参数的请求
      cy.intercept('POST', '/auth/login?redirectTo=/', (req) => {
        try {
          const body = JSON.parse(req.body as string) as Record<
            string,
            string
          >[];
          if (
            'email' in body[0] &&
            'password' in body[0] &&
            'scope' in body[0]
          ) {
            req.alias = 'loginRequest';
          }
          req.continue();
        } catch (e) {
          req.continue();
        }
      }).as('pageRequest');

      cy.visit('/');
      cy.get('#email').type(testUser.email);
      cy.get('#password').type(testUser.password);
      cy.get('#email').type(testUser.email);
      cy.get('#password').type(testUser.password);
      cy.contains('button', '不是该企业').click();
      cy.get('#scope').clear().type(testUser.ns);
      cy.get('#scope').clear().type(testUser.ns);
      cy.contains('button', '登录').click();

      cy.wait('@loginRequest').its('response.statusCode').should('eq', 200);
      cy.get('[role="navigation"]', { timeout: 25000 }).should('exist');
    });
  });

  after(() => {
    cy.cleanupUser(seedResult);
  });

  after(() => {
    cy.cleanupUser(seedResult);
  });
});
