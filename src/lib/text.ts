// Bỏ dấu, viết thường: để tìm kiếm không cần gõ dấu và để gộp tên viết khác nhau ("SƠN TÙNG" = "Sơn Tùng")
export const plain = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();

// Mã video trong link YouTube (watch, youtu.be, shorts, live, embed), không phải YouTube thì trả về rỗng
export const youtubeOf = (url: string) => (/(?:youtube(?:-nocookie)?\.com|youtu\.be)\//i.test(url) && /(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(url)?.[1]) || '';

// Dán nhiều bài hát một lần. Mỗi bài: dòng đầu "Tên bài | Ca sĩ | Tác giả | link YouTube" (link có thể bỏ), các dòng sau là lời, giữa hai bài có dòng "---".
// Nếu không có "---" và dòng nào cũng có dấu "|" thì hiểu là mỗi dòng một bài, chưa có lời.
export function parseSongs(raw: string): { title: string; singer: string; author: string; youtube: string; lyrics: string }[] {
  const text = raw.replace(/\r/g, '').trim();
  if (!text) return [];
  const rows = text.split('\n').filter((l) => l.trim());
  const blocks = !/^\s*-{3,}\s*$/m.test(text) && rows.every((l) => l.includes('|')) ? rows : text.split(/^\s*-{3,}\s*$/m);
  return blocks
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      const [head, ...rest] = b.split('\n');
      const cols = head.split('|').map((s) => s.trim());
      const youtube = cols.find(youtubeOf) || '';
      const [title = '', singer = '', author = ''] = cols.filter((c) => c !== youtube || !c);
      return { title, singer, author, youtube, lyrics: rest.join('\n').trim() };
    })
    .filter((s) => s.title);
}
