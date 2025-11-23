// 基础路由模块 - 包含首页、认证、个人配置等基础功能

export const homeRoutes = {
  index: {
    path: "/",
  },
};

export const pagesRoutes = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  dashboard: {
    path: "/dashboard",
  },
};

export const personalRoutes = {
  index: {
    path: "/personal/profile",
  },
  profile: {
    index: {
      path: "/personal/profile",
    },
    edit: {
      path: "/personal/profile/edit",
    },
  },
  password: {
    index: {
      path: "/personal/password",
    },
  },
};
