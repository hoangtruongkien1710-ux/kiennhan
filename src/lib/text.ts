// Bỏ dấu, viết thường: để tìm kiếm không cần gõ dấu và để gộp tên viết khác nhau ("SƠN TÙNG" = "Sơn Tùng")
export const plain = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();

// Dán nhiều bài hát một lần. Mỗi bài: dòng đầu "Tên bài | Ca sĩ | Tác giả", các dòng sau là lời, giữa hai bài có dòng "---".
// Nếu không có "---" và dòng nào cũng có dấu "|" thì hiểu là mỗi dòng một bài, chưa có lời.
export function parseSongs(raw: string): { title: string; singer: string; author: string; lyrics: string }[] {
  const text = raw.replace(/\r/g, '').trim();
  if (!text) return [];
  const rows = text.split('\n').filter((l) => l.trim());
  const blocks = !/^\s*-{3,}\s*$/m.test(text) && rows.every((l) => l.includes('|')) ? rows : text.split(/^\s*-{3,}\s*$/m);
  return blocks
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      const [head, ...rest] = b.split('\n');
      const [title = '', singer = '', author = ''] = head.split('|').map((s) => s.trim());
      return { title, singer, author, lyrics: rest.join('\n').trim() };
    })
    .filter((s) => s.title);
}
