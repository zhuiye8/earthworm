import { defineNuxtRouteMiddleware } from "nuxt/app";

import { isAuthenticated, signIn } from "~/services/auth";

/**
 * 编辑器权限验证中间件
 * 确保只有登录用户才能访问编辑器
 */
export default defineNuxtRouteMiddleware((to, from) => {
  if (!isAuthenticated()) {
    // 未登录时跳转到登录页
    signIn(to.fullPath); // 传入回调路径，登录后返回
  }
});
