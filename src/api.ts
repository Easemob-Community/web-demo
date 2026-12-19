// web-demo 与 server-demo 的 HTTP 通信层（仅存在于 demo 层，kit 不依赖 AppServer）。

/** AppServer 登录响应 */
export interface LoginResponse {
  username: string
  easemobUserId: string
  agoraUid: number
  appKey: string
  token: string
  expiresIn: number
  sessionToken: string
}

const apiBase = (import.meta.env.VITE_APP_SERVER_BASE as string | undefined)?.replace(/\/$/, '') ?? ''

function urlOf(path: string): string {
  // 开发环境下若未显式配置跨域地址则走 Vite 代理 /api
  return apiBase ? `${apiBase}${path}` : path
}

/** 注册新用户 */
export async function registerAccount(username: string, password: string): Promise<void> {
  const res = await fetch(urlOf('/api/register'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error || `注册失败（${res.status}）`)
  }
}

/** 登录 AppServer 并换取环信 IM Token 与 App 登录态 */
export async function loginAccount(username: string, password: string): Promise<LoginResponse> {
  const res = await fetch(urlOf('/api/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error || `登录失败（${res.status}）`)
  }
  return (await res.json()) as LoginResponse
}

/** 使用 sessionToken 向 server-demo 续签环信 IM Token */
export async function renewEasemobToken(sessionToken: string): Promise<{ token: string; expiresIn: number }> {
  const res = await fetch(urlOf('/api/easemob/token'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
  })
  if (!res.ok) {
    throw new Error(`续签 Token 失败（${res.status}）`)
  }
  return (await res.json()) as { token: string; expiresIn: number }
}
