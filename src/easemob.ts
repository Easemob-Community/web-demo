import EC from 'easemob-websdk';

const appKey = import.meta.env.VITE_EASEMOB_APP_KEY as string;

export const conn = new EC.connection({ appKey });

conn.listen({
  onOpened: () => log('[SDK] 连接成功'),
  onClosed: () => log('[SDK] 连接已关闭'),
  onTextMessage: (msg: unknown) => log(`[消息] ${JSON.stringify(msg)}`),
  onError: (err: unknown) => log(`[错误] ${JSON.stringify(err)}`),
});

export function log(text: string) {
  const el = document.getElementById('log');
  if (el) {
    el.textContent += `${text}\n`;
    el.scrollTop = el.scrollHeight;
  }
  console.log(text);
}
