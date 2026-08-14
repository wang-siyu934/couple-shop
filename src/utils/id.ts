// 简易 ID 生成器（无需引入额外依赖）
export function genId(): string {
  const head = Date.now().toString(36);
  const tail = Math.random().toString(36).slice(2, 8);
  return `${head}-${tail}`;
}
