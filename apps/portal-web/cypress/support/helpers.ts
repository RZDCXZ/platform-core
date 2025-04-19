import { fakerZH_CN as faker } from '@faker-js/faker';

export enum Permissions {
  PARTNER_PROFILE_VIEWER = 'pt:hvv.pp:viewer',
  PARTNER_PROFILE_EDITOR = 'pt:hvv.pp:editor',
  PARTNER_PROFILE_ADMIN = 'pt:hvv.pp:admin',
}
export const mockTestUser = (permissions: Permissions[], nsKey?: string) => {
  const testEmail = faker.internet.email();
  const [nickname, ns] = testEmail.split('@');
  const suffix =
    nsKey ?? `faker${faker.number.int({ min: 1, max: 100 })}.${ns}`;
  return {
    nickname,
    email: `${nickname}@${suffix}`,
    password: 'Hai12345',
    ns: suffix,
    roles: permissions,
  };
};
