import EC from 'easemob-websdk';
import { conn, log } from './easemob';

// 挂载到 window 供 HTML 内联调用
declare global {
  interface Window {
    login: () => void;
    sendMsg: () => void;
  }
}

window.login = function () {
  const userId = (document.getElementById('userId') as HTMLInputElement).value.trim();
  const token = (document.getElementById('token') as HTMLInputElement).value.trim();
  if (!userId || !token) {
    log('[错误] 请输入用户 ID 和 Token');
    return;
  }
  log(`[登录] 正在登录 ${userId}...`);
  conn.open({ user: userId, agoraToken: token });
};

window.sendMsg = function () {
  const chatType = (document.getElementById('chatType') as HTMLSelectElement).value as
    | 'singleChat'
    | 'groupChat'
    | 'chatRoom';
  const targetId = (document.getElementById('targetId') as HTMLInputElement).value.trim();
  const content = (document.getElementById('msgContent') as HTMLInputElement).value.trim();

  if (!targetId || !content) {
    log('[错误] 请输入目标 ID 和消息内容');
    return;
  }

  // roomType: chatRoom=true, 其余=false
  const isRoom = chatType === 'chatRoom';
  const isGroup = chatType === 'groupChat';

  const id = conn.getUniqueId();
  const msg = new EC.message('txt', id);
  msg.set({
    msg: content,
    to: targetId,
    roomType: isRoom,
    group: isGroup ? targetId : undefined,
  });

  conn.send(msg.body);
  log(`[发送][${chatType}] → ${targetId}: ${content}`);
};
