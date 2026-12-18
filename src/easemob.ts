import { ChatClient, ChatManager } from 'easemob-websdk';

const appKey = import.meta.env.VITE_EASEMOB_APP_KEY as string;

export const client = ChatClient.init({ appKey, managers: [ChatManager] });

client.addEventHandler('web-demo', {
  onConnected: () => log('[SDK] 连接成功'),
  onDisconnected: () => log('[SDK] 连接已断开'),
  onMessage: (msg) => log(`[消息] ${JSON.stringify(msg)}`),
});

export function log(text: string) {
  const el = document.getElementById('log');
  if (el) {
    el.textContent += `${text}\n`;
    el.scrollTop = el.scrollHeight;
  }
  console.log(text);
}
