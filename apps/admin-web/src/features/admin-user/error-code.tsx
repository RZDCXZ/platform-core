export const UserApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    phoneEncrypted: '手机号已存在',
    username: '用户名已存在',
    email: '邮箱已存在',
  },
  USER_OR_PASSWORD_ERROR: {
    oldPassword: '原密码错误',
  },
  WEAK_PASSWORD: {
    password: '密码不符合规则',
    newPassword: '密码不符合规则',
  },
};

export const NamespaceApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    key: '分组ID已存在',
  },
  PROJECT_NOT_FOUND: {
    projectId: '推送服务项目key不存在',
  },
};
