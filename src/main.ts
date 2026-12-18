import { client, log } from './easemob';

// 挂载到 window 供 HTML 内联调用
declare global {
  interface Window {
    login: () => void;
    sendMsg: () => void;
  }
}

window.login = async function () {
  const userId = (document.getElementById('userId') as HTMLInputElement).value.trim();
  const token = (document.getElementById('token') as HTMLInputElement).value.trim();
  if (!userId || !token) {
    log('[错误] 请输入用户 ID 和 Token');
    return;
  }
  log(`[登录] 正在登录 ${userId}...`);
  try {
    await client.login({ userId, token });
    log('[登录] 成功');
  } catch (err) {
    log(`[错误] 登录失败：${String(err)}`);
  }
};

window.sendMsg = async function () {
  const conversationType = (document.getElementById('chatType') as HTMLSelectElement).value as
    | 'singleChat'
    | 'groupChat';
  const conversationId = (document.getElementById('targetId') as HTMLInputElement).value.trim();
  const content = (document.getElementById('msgContent') as HTMLInputElement).value.trim();

  if (!conversationId || !content) {
    log('[错误] 请输入目标 ID 和消息内容');
    return;
  }

  try {
    const msg = client.chatManager.createTextMessage({ conversationId, conversationType, content });
    await client.chatManager.sendMessage(msg);
    log(`[发送][${conversationType}] → ${conversationId}: ${content}`);
  } catch (err) {
    log(`[错误] 发送失败：${String(err)}`);
  }
};
