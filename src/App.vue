<template>
  <div class="demo-shell">
    <!-- 顶部演示控制栏 -->
    <header class="demo-topbar">
      <div class="demo-brand">
        <strong>环信 UIKit 5.x Web Demo</strong>
        <span v-if="loggedInUser" class="demo-user-pill">
          {{ loggedInUser }}（{{ offlineMode ? '离线预览' : '真实 SDK' }}）
        </span>
      </div>

      <div class="demo-controls">
        <select v-model="layoutMode" class="demo-select" aria-label="布局模式">
          <option value="auto">布局：自适应</option>
          <option value="desktop">布局：桌面三栏</option>
          <option value="mobile">布局：移动单栏</option>
        </select>

        <button type="button" class="demo-btn" @click="toggleTheme">
          {{ themeMode === 'light' ? '深色模式' : '浅色模式' }}
        </button>

        <button v-if="loggedInUser" type="button" class="demo-btn demo-btn--danger" @click="onLogout">
          退出登录
        </button>
      </div>
    </header>

    <!-- 未登录：AppServer 登录/注册卡片 + 离线预览入口 -->
    <main v-if="!loggedInUser" class="demo-auth-wrap">
      <div class="demo-auth-card">
        <h2>登录环信 IM</h2>
        <p class="demo-auth-sub">通过 server-demo 签发环信 5.x Token，或直接进入离线预览体验组件库。</p>

        <input v-model="username" type="text" class="demo-input" placeholder="用户名（如 alice）" />
        <input
          v-model="password"
          type="password"
          class="demo-input"
          placeholder="密码（至少 6 位）"
          @keydown.enter.prevent="onLogin"
        />

        <div v-if="authError" class="demo-error">{{ authError }}</div>

        <div class="demo-auth-actions">
          <button type="button" class="demo-btn demo-btn--primary" :disabled="submitting" @click="onLogin">
            {{ submitting ? '登录中...' : '登录' }}
          </button>
          <button type="button" class="demo-btn" :disabled="submitting" @click="onRegister">
            注册账号
          </button>
        </div>

        <div class="demo-divider">或</div>
        <button type="button" class="demo-btn demo-btn--soft" @click="onEnterOfflinePreview">
          进入离线预览模式（免 server-demo）
        </button>
      </div>
    </main>

    <!-- 已登录：挂载 @emkit/vue KitHost -->
    <main v-else class="demo-kit-stage">
      <KitHost
        :kit="defaultKit"
        :layout="layoutMode"
        :theme-mode="themeMode"
        :current-user="loggedInUser"
      />
    </main>

    <!-- 宿主 Toast 提示容器（接收 kit 事件并提示） -->
    <div v-if="toasts.length > 0" class="demo-toast-stack">
      <div v-for="t in toasts" :key="t.id" class="demo-toast">{{ t.text }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
// web-demo 主界面：演示登录、主题/布局切换、KitHost 挂载与宿主 Toast 提示
import { ref } from 'vue'
import { defaultKit, KitHost } from '@emkit/vue'
import { loginAccount, registerAccount } from './api'
import { initDemoKit, setAuthTokens } from './kit-setup'

const username = ref('')
const password = ref('')
const authError = ref('')
const submitting = ref(false)
const loggedInUser = ref('')
const offlineMode = ref(false)
const layoutMode = ref<'auto' | 'desktop' | 'mobile'>('auto')
const themeMode = ref<'light' | 'dark'>('light')

interface ToastItem {
  id: number
  text: string
}
const toasts = ref<ToastItem[]>([])
let toastSeq = 0

function pushToast(text: string): void {
  const id = ++toastSeq
  toasts.value.push({ id, text })
  window.setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }, 3000)
}

function toggleTheme(): void {
  themeMode.value = themeMode.value === 'light' ? 'dark' : 'light'
}

async function onRegister(): Promise<void> {
  authError.value = ''
  if (!username.value.trim() || password.value.length < 6) {
    authError.value = '请输入用户名与至少 6 位密码'
    return
  }
  submitting.value = true
  try {
    await registerAccount(username.value.trim(), password.value)
    pushToast('注册成功，请点击登录')
  } catch (err) {
    authError.value = err instanceof Error ? err.message : String(err)
  } finally {
    submitting.value = false
  }
}

async function onLogin(): Promise<void> {
  authError.value = ''
  if (!username.value.trim() || !password.value) {
    authError.value = '请输入用户名和密码'
    return
  }
  submitting.value = true
  try {
    const res = await loginAccount(username.value.trim(), password.value)
    setAuthTokens(res.token, res.sessionToken)
    initDemoKit({ offlinePreview: false, appKey: res.appKey, toast: pushToast })
    await defaultKit.login(res.easemobUserId)
    offlineMode.value = false
    loggedInUser.value = res.easemobUserId
    pushToast(`登录成功：${res.easemobUserId}`)
  } catch (err) {
    authError.value = err instanceof Error ? err.message : String(err)
  } finally {
    submitting.value = false
  }
}

async function onEnterOfflinePreview(): Promise<void> {
  initDemoKit({ offlinePreview: true, toast: pushToast })
  await defaultKit.login('demo_user')
  offlineMode.value = true
  loggedInUser.value = 'demo_user'
  pushToast('已进入离线预览模式')
}

async function onLogout(): Promise<void> {
  await defaultKit.logout()
  loggedInUser.value = ''
  offlineMode.value = false
  pushToast('已退出登录')
}
</script>

<style>
* {
  box-sizing: border-box;
}
html,
body,
#app {
  margin: 0;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: #f0f2ef;
  color: #16201e;
}
.demo-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.demo-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 18px;
  background: #ffffff;
  border-bottom: 1px solid #d8dedb;
}
.demo-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.demo-user-pill {
  padding: 2px 10px;
  border-radius: 999px;
  background: #d9ece8;
  color: #0e8a78;
  font-size: 12px;
  font-weight: 600;
}
.demo-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}
.demo-select,
.demo-btn {
  padding: 6px 12px;
  border: 1px solid #d8dedb;
  border-radius: 8px;
  background: #ffffff;
  color: #16201e;
  font-size: 13px;
  cursor: pointer;
}
.demo-btn--primary {
  border-color: #0e8a78;
  background: #0e8a78;
  color: #ffffff;
  font-weight: 600;
}
.demo-btn--soft {
  width: 100%;
  background: #edf3f1;
  color: #0e8a78;
  border-color: #d9ece8;
  font-weight: 600;
}
.demo-btn--danger {
  color: #e5484d;
  border-color: #f3c6c8;
}
.demo-auth-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.demo-auth-card {
  width: 100%;
  max-width: 380px;
  padding: 24px;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(16, 36, 32, 0.08);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.demo-auth-card h2 {
  margin: 0;
  font-size: 20px;
}
.demo-auth-sub {
  margin: 0;
  font-size: 13px;
  color: #5a6663;
}
.demo-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d8dedb;
  border-radius: 8px;
  font-size: 14px;
}
.demo-error {
  font-size: 12px;
  color: #e5484d;
}
.demo-auth-actions {
  display: flex;
  gap: 8px;
}
.demo-auth-actions .demo-btn {
  flex: 1;
}
.demo-divider {
  text-align: center;
  font-size: 12px;
  color: #7e8c88;
}
.demo-kit-stage {
  flex: 1;
  min-height: 0;
}
.demo-toast-stack {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.demo-toast {
  padding: 10px 14px;
  border-radius: 10px;
  background: #16201e;
  color: #ffffff;
  font-size: 13px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
}
</style>
