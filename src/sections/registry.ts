import type { Data } from '@/lib/types';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'image'
  | 'audio'
  | 'video'
  | 'date'
  | 'number'
  | 'range' // thanh kéo 0-100
  | 'toggle'
  | 'select'
  | 'list';

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  help?: string;
  options?: { value: string; label: string }[];
  // list
  itemLabel?: string;
  itemTitleKey?: string;
  itemSubKey?: string; // dòng phụ dưới tên mục
  bulk?: 'songs'; // nút dán nhiều mục một lần
  tick?: { key: string; label: string }; // danh sách: nút ✓ bật/tắt ngay trên dòng, không cần mở mục
  suggest?: boolean; // gợi ý lại giá trị đã nhập ở các mục khác
  fallback?: number; // vị trí thanh kéo khi chưa chỉnh lần nào
  check?: 'youtube'; // báo ngay khi link dán vào không đúng loại
  fields?: Field[];
  newItem?: Data;
}

export interface Variant {
  id: string;
  label: string;
}

export interface SectionDef {
  type: string;
  label: string;
  icon: string;
  description: string;
  variants: Variant[];
  fields: Field[];
  defaults: Data;
}

const img = (seed: string, w = 1200, h = 900) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

// Dùng chung cho game một máy và game từ xa
const CHALLENGES: Data[] = [
  { emoji: '🤗', label: 'Ôm 20 giây', text: 'Ôm nhau thật chặt trong 20 giây, không ai được buông trước.' },
  { emoji: '💌', label: 'Ba lời khen', text: 'Nói ba điều bạn thích nhất ở người ấy, không được trùng lần trước.' },
  { emoji: '🍜', label: 'Mời một bữa', text: 'Bữa ăn tới bạn mời, món do người ấy chọn.' },
  { emoji: '📸', label: 'Ảnh nhăn mặt', text: 'Chụp chung một tấm ảnh nhăn mặt xấu nhất có thể rồi lưu lại.' },
  { emoji: '🎤', label: 'Hát tặng', text: 'Hát tặng người ấy một đoạn trong bài hát của hai đứa.' },
  { emoji: '💆', label: 'Bóp vai', text: 'Bóp vai cho người ấy trong 5 phút.' },
  { emoji: '🗺️', label: 'Hẹn hò mới', text: 'Lên kế hoạch cho một buổi hẹn ở nơi hai bạn chưa từng đến.' },
  { emoji: '😘', label: 'Thơm má', text: 'Thơm má người ấy một cái thật kêu.' },
];
const CHALLENGE_FIELD: Field = {
  key: 'items', label: 'Các thử thách (2 đến 12 ô)', type: 'list', itemLabel: 'Ô', itemTitleKey: 'label',
  fields: [
    { key: 'emoji', label: 'Biểu tượng', type: 'text' },
    { key: 'label', label: 'Tên ngắn trên vòng quay', type: 'text', help: 'Tối đa 14 ký tự để không bị cắt' },
    { key: 'text', label: 'Nội dung thử thách', type: 'textarea' },
  ],
  newItem: { emoji: '💗', label: 'Thử thách mới', text: 'Viết nội dung thử thách ở đây…' },
};
const PAIRS_FIELD: Field = {
  key: 'pairs', label: 'Các cặp thẻ (tối đa 10)', type: 'list', itemLabel: 'Cặp', itemTitleKey: 'emoji',
  fields: [
    { key: 'emoji', label: 'Biểu tượng (emoji)', type: 'text', help: 'Dùng khi không chọn ảnh' },
    { key: 'image', label: 'Hoặc ảnh (tuỳ chọn)', type: 'image' },
  ],
  newItem: { emoji: '💗', image: '' },
};

export const SECTION_DEFS: SectionDef[] = [
  {
    type: 'hero',
    label: 'Mở đầu (Hero)',
    icon: '💞',
    description: 'Ảnh lớn, tên hai bạn và ngày đặc biệt',
    variants: [
      { id: 'fullscreen', label: 'Ảnh toàn màn hình' },
      { id: 'split', label: 'Chia đôi khung vòm' },
      { id: 'polaroid', label: 'Ba tấm polaroid' },
    ],
    fields: [
      { key: 'eyebrow', label: 'Dòng chữ nhỏ phía trên', type: 'text' },
      { key: 'title', label: 'Tiêu đề lớn', type: 'text', help: 'Để trống sẽ dùng "Tên A & Tên B" trong Cài đặt chung' },
      { key: 'subtitle', label: 'Mô tả', type: 'textarea' },
      { key: 'dateText', label: 'Ngày hiển thị', type: 'text', placeholder: '14 · 02 · 2020' },
      { key: 'image', label: 'Ảnh chính', type: 'image' },
      { key: 'fit', label: 'Cách hiện ảnh (bố cục toàn màn hình)', type: 'select', options: [{ value: 'cover', label: 'Phủ kín màn hình (hợp ảnh ngang)' }, { value: 'whole', label: 'Hiện gần trọn ảnh, chữ không đè lên mặt (hợp ảnh dọc)' }], help: 'Kiểu gần trọn ảnh: máy tính thì chữ nằm bên phải, điện thoại thì chữ nằm dưới ảnh' },
      { key: 'posX', label: 'Dịch ảnh sang trái / phải', type: 'range', fallback: 50, help: 'Kéo về bên trái để thấy phần bên trái của ảnh. Thấy rõ nhất khi xem ở khung điện thoại' },
      { key: 'posY', label: 'Dịch ảnh lên / xuống', type: 'range', fallback: 30, help: 'Kéo về bên phải để thấy phần dưới của ảnh' },
      { key: 'image2', label: 'Ảnh 2 (bố cục polaroid)', type: 'image' },
      { key: 'image3', label: 'Ảnh 3 (bố cục polaroid)', type: 'image' },
      { key: 'buttonText', label: 'Chữ trên nút', type: 'text' },
      { key: 'buttonLink', label: 'Liên kết nút', type: 'text', placeholder: '#chang-duong' },
    ],
    defaults: {
      eyebrow: 'Câu chuyện tình yêu của chúng mình',
      title: '',
      subtitle: 'Mỗi ngày bên nhau là một trang kỷ niệm đáng nhớ.',
      dateText: '14 · 02 · 2020',
      image: img('kyniem-hero', 1800, 1200),
      image2: img('kyniem-p2', 800, 900),
      image3: img('kyniem-p3', 800, 900),
      buttonText: 'Xem hành trình',
      buttonLink: '#chang-duong',
    },
  },
  {
    type: 'couple',
    label: 'Hai chúng mình',
    icon: '👫',
    description: 'Giới thiệu anh và em',
    variants: [
      { id: 'side', label: 'Hai bên & trái tim' },
      { id: 'cards', label: 'Thẻ ảnh dọc' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'nameA', label: 'Tên người thứ nhất', type: 'text', help: 'Trống = dùng Cài đặt chung' },
      { key: 'imageA', label: 'Ảnh người thứ nhất', type: 'image' },
      { key: 'bioA', label: 'Giới thiệu người thứ nhất', type: 'textarea' },
      { key: 'nameB', label: 'Tên người thứ hai', type: 'text', help: 'Trống = dùng Cài đặt chung' },
      { key: 'imageB', label: 'Ảnh người thứ hai', type: 'image' },
      { key: 'bioB', label: 'Giới thiệu người thứ hai', type: 'textarea' },
    ],
    defaults: {
      title: 'Hai chúng mình',
      subtitle: 'Hai mảnh ghép tìm thấy nhau',
      nameA: '',
      imageA: img('kyniem-a', 600, 600),
      bioA: 'Thích cà phê sáng, những chuyến đi xa và nụ cười của em.',
      nameB: '',
      imageB: img('kyniem-b', 600, 600),
      bioB: 'Mê hoa, mê mèo và mê luôn cả người con trai luôn chờ mình tan làm.',
    },
  },
  {
    type: 'counter',
    label: 'Bộ đếm ngày yêu',
    icon: '⏳',
    description: 'Đếm từng giây bên nhau hoặc đếm ngược ngày kỷ niệm',
    variants: [
      { id: 'cards', label: 'Thẻ số' },
      { id: 'minimal', label: 'Tối giản' },
      { id: 'countdown', label: 'Đếm ngược kỷ niệm' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'caption', label: 'Chú thích', type: 'text' },
      { key: 'startDate', label: 'Ngày bắt đầu', type: 'date', help: 'Trống = dùng ngày trong Cài đặt chung' },
      { key: 'image', label: 'Ảnh nền (tuỳ chọn)', type: 'image' },
    ],
    defaults: {
      title: 'Chúng mình đã bên nhau',
      caption: 'và vẫn đang tiếp tục đếm…',
      startDate: '',
      image: '',
    },
  },
  {
    type: 'story',
    label: 'Câu chuyện',
    icon: '📖',
    description: 'Một đoạn văn kèm ảnh kể chuyện',
    variants: [
      { id: 'left', label: 'Ảnh bên trái' },
      { id: 'right', label: 'Ảnh bên phải' },
      { id: 'center', label: 'Căn giữa' },
    ],
    fields: [
      { key: 'eyebrow', label: 'Dòng chữ nhỏ', type: 'text' },
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'text', label: 'Nội dung', type: 'textarea', help: 'Xuống dòng 2 lần để tách đoạn' },
      { key: 'image', label: 'Ảnh', type: 'image' },
      { key: 'signature', label: 'Chữ ký', type: 'text' },
    ],
    defaults: {
      eyebrow: 'Ngày đầu tiên',
      title: 'Lần đầu gặp gỡ',
      text: 'Một buổi chiều mưa, quán cà phê nhỏ cuối phố. Anh vô tình làm đổ ly trà sữa của em, và thế là câu chuyện bắt đầu.\n\nTừ một lời xin lỗi vụng về đến những tin nhắn chúc ngủ ngon mỗi tối — chúng mình đã đi cùng nhau một chặng đường thật dài.',
      image: img('kyniem-story', 900, 1100),
      signature: 'Yêu thương',
    },
  },
  {
    type: 'timeline',
    label: 'Chặng đường',
    icon: '🗺️',
    description: 'Những cột mốc đáng nhớ theo thời gian',
    variants: [
      { id: 'zigzag', label: 'Zigzag dọc' },
      { id: 'horizontal', label: 'Ngang cuộn' },
      { id: 'cards', label: 'Danh sách thẻ' },
      { id: 'years', label: 'Năm lớn bên trái' },
      { id: 'steps', label: 'Từng bước đánh số' },
      { id: 'stack', label: 'Thẻ xếp chồng khi cuộn' },
      { id: 'polaroid', label: 'Polaroid treo trên dây' },
    ],
    fields: [
      { key: 'anchor', label: 'Mã neo (để nút liên kết tới)', type: 'text', placeholder: 'chang-duong' },
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items',
        label: 'Các cột mốc',
        type: 'list',
        itemLabel: 'Cột mốc',
        itemTitleKey: 'title',
        fields: [
          { key: 'date', label: 'Thời gian', type: 'text' },
          { key: 'title', label: 'Tiêu đề', type: 'text' },
          { key: 'text', label: 'Mô tả', type: 'textarea' },
          { key: 'image', label: 'Ảnh', type: 'image' },
          { key: 'icon', label: 'Biểu tượng (emoji)', type: 'text' },
        ],
        newItem: { date: 'Tháng 1, 2025', title: 'Cột mốc mới', text: '', image: '', icon: '💗' },
      },
    ],
    defaults: {
      anchor: 'chang-duong',
      title: 'Chặng đường của chúng mình',
      subtitle: 'Từng bước nhỏ làm nên câu chuyện lớn',
      items: [
        { date: '14/02/2020', title: 'Ngày đầu gặp gỡ', text: 'Quán cà phê nhỏ, cơn mưa bất chợt và một nụ cười.', image: img('kyniem-t1', 800, 600), icon: '☕' },
        { date: '08/03/2020', title: 'Buổi hẹn đầu tiên', text: 'Xem phim, ăn kem, đi bộ dọc bờ hồ đến tận khuya.', image: img('kyniem-t2', 800, 600), icon: '🎬' },
        { date: '20/10/2021', title: 'Chuyến đi xa đầu tiên', text: 'Đà Lạt se lạnh, đồi thông và những bức ảnh mãi không quên.', image: img('kyniem-t3', 800, 600), icon: '🌲' },
        { date: '24/12/2023', title: 'Lời hứa', text: 'Dưới ánh đèn Giáng sinh, anh nói muốn đi cùng em thật lâu.', image: img('kyniem-t4', 800, 600), icon: '💍' },
        { date: 'Hôm nay', title: 'Và còn tiếp tục…', text: 'Mỗi ngày là một chương mới của chúng mình.', image: '', icon: '💗' },
      ],
    },
  },
  {
    type: 'gallery',
    label: 'Thư viện ảnh',
    icon: '🖼️',
    description: 'Khoảnh khắc đẹp của hai bạn',
    variants: [
      { id: 'masonry', label: 'Masonry' },
      { id: 'polaroid', label: 'Polaroid' },
      { id: 'carousel', label: 'Băng chuyền chạy ngang' },
      { id: 'grid', label: 'Lưới vuông' },
      { id: 'mosaic', label: 'Mosaic (bento)' },
      { id: 'filmstrip', label: 'Ảnh lớn + dải ảnh nhỏ' },
      { id: 'scrapbook', label: 'Sổ lưu niệm (đen trắng → màu)' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'images',
        label: 'Ảnh',
        type: 'list',
        itemLabel: 'Ảnh',
        itemTitleKey: 'caption',
        fields: [
          { key: 'src', label: 'Ảnh', type: 'image' },
          { key: 'caption', label: 'Chú thích', type: 'text' },
        ],
        newItem: { src: '', caption: '' },
      },
    ],
    defaults: {
      title: 'Khoảnh khắc',
      subtitle: 'Những điều nhỏ bé mà chúng mình muốn giữ mãi',
      images: [
        { src: img('kyniem-g1', 800, 1000), caption: 'Hoàng hôn đầu tiên' },
        { src: img('kyniem-g2', 900, 650), caption: 'Biển gọi' },
        { src: img('kyniem-g3', 800, 800), caption: 'Ly cà phê chung' },
        { src: img('kyniem-g4', 800, 1100), caption: 'Đà Lạt' },
        { src: img('kyniem-g5', 900, 600), caption: 'Sinh nhật em' },
        { src: img('kyniem-g6', 800, 950), caption: 'Phố đêm' },
      ],
    },
  },
  {
    type: 'quote',
    label: 'Trích dẫn',
    icon: '❝',
    description: 'Một câu nói ý nghĩa',
    variants: [
      { id: 'elegant', label: 'Thanh lịch' },
      { id: 'handwritten', label: 'Viết tay trên ảnh' },
    ],
    fields: [
      { key: 'text', label: 'Câu trích dẫn', type: 'textarea' },
      { key: 'author', label: 'Tác giả', type: 'text' },
      { key: 'image', label: 'Ảnh nền', type: 'image' },
    ],
    defaults: {
      text: 'Yêu không phải là nhìn nhau, mà là cùng nhau nhìn về một hướng.',
      author: 'Antoine de Saint-Exupéry',
      image: img('kyniem-quote', 1600, 900),
    },
  },
  {
    type: 'sayings',
    label: 'Câu nói ngắn',
    icon: '💬',
    description: 'Nhiều câu nói ngắn, dễ thương xen giữa các phần',
    variants: [
      { id: 'rotate', label: 'Hiện lần lượt từng câu' },
      { id: 'marquee', label: 'Dải chữ chạy ngang' },
      { id: 'cards', label: 'Thẻ nhỏ' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề (có thể để trống)', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'seconds', label: 'Số giây mỗi câu (kiểu hiện lần lượt)', type: 'number' },
      {
        key: 'items', label: 'Các câu nói', type: 'list', itemLabel: 'Câu', itemTitleKey: 'text',
        fields: [
          { key: 'text', label: 'Câu nói', type: 'textarea' },
          { key: 'author', label: 'Người nói (có thể để trống)', type: 'text' },
        ],
        newItem: { text: 'Một câu nói thật ngắn…', author: '' },
      },
    ],
    defaults: {
      title: '',
      subtitle: '',
      seconds: 5,
      items: [
        { text: 'Có em, ngày thường cũng thành ngày đẹp.', author: '' },
        { text: 'Đi đâu cũng được, miễn là đi cùng nhau.', author: '' },
        { text: 'Nhà là nơi có em đợi anh về.', author: '' },
        { text: 'Thương em từ những điều nhỏ nhất.', author: '' },
        { text: 'Hôm nay yêu em nhiều hơn hôm qua một chút.', author: '' },
        { text: 'Cảm ơn em vì đã nắm tay anh.', author: '' },
      ],
    },
  },
  {
    type: 'letter',
    label: 'Thư tình',
    icon: '💌',
    description: 'Lá thư gửi người thương',
    variants: [
      { id: 'envelope', label: 'Phong bì mở ra' },
      { id: 'paper', label: 'Giấy viết thư' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'greeting', label: 'Lời mở đầu', type: 'text' },
      { key: 'body', label: 'Nội dung thư', type: 'textarea' },
      { key: 'signature', label: 'Ký tên', type: 'text' },
      { key: 'buttonText', label: 'Chữ "mở thư"', type: 'text' },
    ],
    defaults: {
      title: 'Gửi người thương',
      greeting: 'Em yêu,',
      body: 'Cảm ơn em vì đã đến bên anh, vì những ngày nắng cũng như những ngày mưa.\n\nAnh không hứa sẽ luôn hoàn hảo, nhưng anh hứa sẽ luôn cố gắng để em được mỉm cười mỗi ngày.\n\nChúc mừng kỷ niệm của chúng mình.',
      signature: 'Mãi yêu em',
      buttonText: 'Chạm để mở thư',
    },
  },
  {
    type: 'bucket',
    label: 'Điều muốn làm cùng nhau',
    icon: '✅',
    description: 'Danh sách ước mơ của hai bạn',
    variants: [
      { id: 'checklist', label: 'Danh sách tick' },
      { id: 'grid', label: 'Lưới thẻ' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items',
        label: 'Các điều ước',
        type: 'list',
        itemLabel: 'Điều ước',
        itemTitleKey: 'text',
        fields: [
          { key: 'icon', label: 'Biểu tượng', type: 'text' },
          { key: 'text', label: 'Nội dung', type: 'text' },
          { key: 'done', label: 'Đã làm được', type: 'toggle' },
        ],
        newItem: { icon: '✨', text: 'Điều ước mới', done: false },
      },
    ],
    defaults: {
      title: 'Những điều muốn làm cùng nhau',
      subtitle: 'Từng điều một, mình sẽ cùng nhau đi hết',
      items: [
        { icon: '🌅', text: 'Ngắm bình minh trên biển', done: true },
        { icon: '✈️', text: 'Du lịch nước ngoài cùng nhau', done: false },
        { icon: '🐱', text: 'Nuôi một bé mèo', done: true },
        { icon: '🏡', text: 'Có một căn nhà nhỏ', done: false },
        { icon: '🎡', text: 'Đi vòng quay khổng lồ', done: false },
        { icon: '🍰', text: 'Cùng nhau làm bánh', done: true },
      ],
    },
  },
  {
    type: 'video',
    label: 'Video',
    icon: '🎞️',
    description: '1 video ngang hoặc dọc: YouTube hoặc file tải lên',
    variants: [
      { id: 'framed', label: 'Khung bo góc' },
      { id: 'cinema', label: 'Rạp phim (nền tối)' },
      { id: 'split', label: 'Video + lời kể' },
      { id: 'phone', label: 'Khung điện thoại (video dọc)' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'url', label: 'Link YouTube hoặc link file video', type: 'text', placeholder: 'https://www.youtube.com/watch?v=...' },
      { key: 'file', label: 'Hoặc tải video lên (mp4/webm)', type: 'video', help: 'Nếu có file tải lên thì dùng file này' },
      { key: 'orientation', label: 'Chiều video', type: 'select', options: [{ value: 'h', label: 'Ngang (16:9)' }, { value: 'v', label: 'Dọc (9:16 — quay bằng điện thoại)' }, { value: 's', label: 'Vuông (1:1)' }] },
      { key: 'poster', label: 'Ảnh bìa video', type: 'image' },
      { key: 'text', label: 'Lời kể (bố cục có lời kể)', type: 'textarea' },
      { key: 'caption', label: 'Chú thích', type: 'text' },
    ],
    defaults: { title: 'Thước phim của chúng mình', url: '', file: '', orientation: 'h', poster: '', text: 'Những khoảnh khắc nhỏ ghép lại thành một thước phim thật dài.', caption: '' },
  },
  {
    type: 'videos',
    label: 'Thư viện video',
    icon: '📹',
    description: 'Nhiều video, trộn được video ngang và dọc',
    variants: [
      { id: 'grid', label: 'Lưới thẻ (ngang + dọc)' },
      { id: 'reels', label: 'Dải video dọc kiểu Reels' },
      { id: 'playlist', label: 'Video lớn + danh sách' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items', label: 'Các video', type: 'list', itemLabel: 'Video', itemTitleKey: 'title',
        fields: [
          { key: 'title', label: 'Tên video', type: 'text' },
          { key: 'text', label: 'Mô tả ngắn', type: 'text' },
          { key: 'orientation', label: 'Chiều video', type: 'select', options: [{ value: 'h', label: 'Ngang (16:9)' }, { value: 'v', label: 'Dọc (9:16 — quay bằng điện thoại)' }, { value: 's', label: 'Vuông (1:1)' }] },
          { key: 'url', label: 'Link YouTube hoặc link file video', type: 'text' },
          { key: 'file', label: 'Hoặc tải video lên', type: 'video' },
          { key: 'poster', label: 'Ảnh bìa (tuỳ chọn)', type: 'image' },
        ],
        newItem: { title: 'Video mới', text: '', orientation: 'h', url: '', file: '', poster: '' },
      },
    ],
    defaults: {
      title: 'Những thước phim nhỏ',
      subtitle: 'Bấm vào để xem lại khoảnh khắc ấy',
      items: [
        { title: 'Chuyến đi đầu tiên', text: 'Video ngang', orientation: 'h', url: '', file: '', poster: img('kyniem-v1', 1280, 720) },
        { title: 'Điệu nhảy ngẫu hứng', text: 'Video dọc', orientation: 'v', url: '', file: '', poster: img('kyniem-v2', 720, 1280) },
        { title: 'Hoàng hôn', text: 'Video dọc', orientation: 'v', url: '', file: '', poster: img('kyniem-v3', 720, 1280) },
        { title: 'Sinh nhật em', text: 'Video ngang', orientation: 'h', url: '', file: '', poster: img('kyniem-v4', 1280, 720) },
      ],
    },
  },
  {
    type: 'slider',
    label: 'Slide ảnh',
    icon: '🎠',
    description: 'Trình chiếu ảnh tự chạy, có mũi tên và chấm',
    variants: [
      { id: 'fade', label: 'Toàn chiều rộng (mờ dần)' },
      { id: 'cards', label: 'Thẻ giữa nổi bật' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'seconds', label: 'Giây mỗi ảnh (0 = không tự chạy)', type: 'number' },
      {
        key: 'slides',
        label: 'Các slide',
        type: 'list',
        itemLabel: 'Slide',
        itemTitleKey: 'title',
        fields: [
          { key: 'image', label: 'Ảnh', type: 'image' },
          { key: 'title', label: 'Tiêu đề', type: 'text' },
          { key: 'text', label: 'Mô tả ngắn', type: 'text' },
        ],
        newItem: { image: '', title: '', text: '' },
      },
    ],
    defaults: {
      title: 'Album của chúng mình',
      subtitle: 'Lướt qua từng khoảnh khắc',
      seconds: 4,
      slides: [
        { image: img('kyniem-s1', 1600, 900), title: 'Mùa hè năm ấy', text: 'Biển, nắng và tiếng cười' },
        { image: img('kyniem-s2', 1600, 900), title: 'Đà Lạt se lạnh', text: 'Tay trong tay giữa đồi thông' },
        { image: img('kyniem-s3', 1600, 900), title: 'Sinh nhật em', text: 'Ngọn nến nhỏ, điều ước lớn' },
        { image: img('kyniem-s4', 1600, 900), title: 'Giáng sinh đầu tiên', text: 'Ấm áp bên nhau' },
      ],
    },
  },
  {
    type: 'stats',
    label: 'Những con số',
    icon: '🔢',
    description: 'Số liệu dễ thương: số ngày, số chuyến đi, số tin nhắn...',
    variants: [
      { id: 'cards', label: 'Thẻ có biểu tượng' },
      { id: 'inline', label: 'Dải số lớn' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items', label: 'Các con số', type: 'list', itemLabel: 'Số liệu', itemTitleKey: 'label',
        fields: [
          { key: 'icon', label: 'Biểu tượng (emoji)', type: 'text' },
          { key: 'value', label: 'Con số', type: 'number' },
          { key: 'suffix', label: 'Hậu tố (ví dụ +, %)', type: 'text' },
          { key: 'label', label: 'Nhãn', type: 'text' },
        ],
        newItem: { icon: '💗', value: 100, suffix: '', label: 'Điều mới' },
      },
    ],
    defaults: {
      title: 'Chúng mình bằng những con số',
      subtitle: 'Đếm sao cho hết',
      items: [
        { icon: '🌙', value: 1460, suffix: '+', label: 'Đêm chúc ngủ ngon' },
        { icon: '✈️', value: 12, suffix: '', label: 'Chuyến đi cùng nhau' },
        { icon: '💬', value: 98000, suffix: '+', label: 'Tin nhắn đã gửi' },
        { icon: '☕', value: 365, suffix: '', label: 'Ly cà phê chung' },
      ],
    },
  },
  {
    type: 'reasons',
    label: 'Lý do yêu',
    icon: '💝',
    description: 'Những điều bạn yêu ở người ấy',
    variants: [
      { id: 'cards', label: 'Thẻ đánh số' },
      { id: 'notes', label: 'Giấy nhớ nhiều màu' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items', label: 'Các lý do', type: 'list', itemLabel: 'Lý do', itemTitleKey: 'text',
        fields: [{ key: 'text', label: 'Nội dung', type: 'textarea' }],
        newItem: { text: 'Một điều dễ thương nữa…' },
      },
    ],
    defaults: {
      title: 'Những điều anh yêu ở em',
      subtitle: 'Danh sách này còn dài lắm',
      items: [
        { text: 'Nụ cười làm sáng cả một ngày mưa' },
        { text: 'Cách em lo lắng cho anh dù chỉ là chuyện nhỏ' },
        { text: 'Giọng nói ngái ngủ mỗi sáng' },
        { text: 'Em luôn tin anh, kể cả khi anh không tin mình' },
        { text: 'Đôi mắt cong cong khi em cười' },
        { text: 'Cả những lúc em dỗi nữa' },
      ],
    },
  },
  {
    type: 'chat',
    label: 'Tin nhắn / lời nhắn',
    icon: '💬',
    description: 'Khung chat kỷ niệm hoặc tường lời nhắn',
    variants: [
      { id: 'bubbles', label: 'Khung chat' },
      { id: 'wall', label: 'Tường lời nhắn' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items', label: 'Tin nhắn', type: 'list', itemLabel: 'Tin nhắn', itemTitleKey: 'text',
        fields: [
          { key: 'from', label: 'Người gửi', type: 'select', options: [{ value: 'a', label: 'Người thứ nhất' }, { value: 'b', label: 'Người thứ hai' }] },
          { key: 'text', label: 'Nội dung', type: 'textarea' },
          { key: 'time', label: 'Thời gian', type: 'text' },
        ],
        newItem: { from: 'a', text: 'Tin nhắn mới', time: '' },
      },
    ],
    defaults: {
      title: 'Những tin nhắn đầu tiên',
      subtitle: 'Vụng về mà đáng nhớ',
      items: [
        { from: 'a', text: 'Chào bạn, mình xin lỗi vì vụ ly trà sữa hôm nay 😅', time: '14/02/2020 · 21:04' },
        { from: 'b', text: 'Không sao đâu, nhưng bạn nợ mình một ly khác nhé', time: '21:06' },
        { from: 'a', text: 'Vậy mai mình đền ly to nhất luôn!', time: '21:07' },
        { from: 'b', text: 'Hẹn nha 🌸', time: '21:07' },
      ],
    },
  },
  {
    type: 'places',
    label: 'Nơi mình đã đi',
    icon: '📍',
    description: 'Những địa điểm và chuyến đi',
    variants: [
      { id: 'cards', label: 'Thẻ ảnh có ghim' },
      { id: 'ticket', label: 'Vé máy bay' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items', label: 'Địa điểm', type: 'list', itemLabel: 'Địa điểm', itemTitleKey: 'place',
        fields: [
          { key: 'place', label: 'Tên nơi', type: 'text' },
          { key: 'date', label: 'Thời gian', type: 'text' },
          { key: 'text', label: 'Cảm nhận', type: 'textarea' },
          { key: 'image', label: 'Ảnh', type: 'image' },
        ],
        newItem: { place: 'Nơi mới', date: '', text: '', image: '' },
      },
    ],
    defaults: {
      title: 'Nơi chúng mình đã đi qua',
      subtitle: 'Mỗi nơi là một ký ức',
      items: [
        { place: 'Đà Lạt', date: '10/2021', text: 'Sương sớm, đồi thông và cái lạnh làm mình xích lại gần nhau.', image: img('kyniem-pl1', 800, 600) },
        { place: 'Hội An', date: '04/2022', text: 'Đèn lồng, phố cổ và những bữa ăn ngon.', image: img('kyniem-pl2', 800, 600) },
        { place: 'Phú Quốc', date: '08/2023', text: 'Hoàng hôn đẹp nhất mà anh từng thấy.', image: img('kyniem-pl3', 800, 600) },
      ],
    },
  },
  {
    type: 'playlist',
    label: 'Bài hát của chúng mình',
    icon: '🎵',
    description: 'Danh sách những bài hát kỷ niệm',
    variants: [
      { id: 'vinyl', label: 'Đĩa than' },
      { id: 'list', label: 'Danh sách bài' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items', label: 'Bài hát', type: 'list', itemLabel: 'Bài hát', itemTitleKey: 'title',
        fields: [
          { key: 'title', label: 'Tên bài', type: 'text' },
          { key: 'artist', label: 'Ca sĩ', type: 'text' },
          { key: 'note', label: 'Kỷ niệm gắn với bài', type: 'text' },
          { key: 'image', label: 'Ảnh bìa', type: 'image' },
          { key: 'url', label: 'Link nghe (YouTube/Spotify)', type: 'text' },
        ],
        newItem: { title: 'Tên bài hát', artist: '', note: '', image: '', url: '' },
      },
    ],
    defaults: {
      title: 'Bài hát của chúng mình',
      subtitle: 'Mỗi bài là một đoạn ký ức',
      items: [
        { title: 'Bài hát đầu tiên', artist: 'Ca sĩ A', note: 'Nghe trong lần hẹn đầu tiên', image: img('kyniem-m1', 600, 600), url: '' },
        { title: 'Điệu nhảy dưới mưa', artist: 'Ca sĩ B', note: 'Khi mất điện cả khu phố', image: img('kyniem-m2', 600, 600), url: '' },
        { title: 'Về nhà', artist: 'Ca sĩ C', note: 'Bài hát của những chuyến đi xa', image: img('kyniem-m3', 600, 600), url: '' },
      ],
    },
  },
  {
    type: 'flip',
    label: 'Thẻ lật bí mật',
    icon: '🎴',
    description: 'Chạm vào thẻ để lật ra lời nhắn',
    variants: [{ id: 'flip', label: 'Thẻ lật 3D' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items', label: 'Các thẻ', type: 'list', itemLabel: 'Thẻ', itemTitleKey: 'front',
        fields: [
          { key: 'front', label: 'Mặt trước (câu hỏi)', type: 'text' },
          { key: 'back', label: 'Mặt sau (lời nhắn)', type: 'textarea' },
          { key: 'image', label: 'Ảnh mặt sau (tuỳ chọn)', type: 'image' },
        ],
        newItem: { front: 'Mở ra nhé', back: 'Lời nhắn bí mật…', image: '' },
      },
    ],
    defaults: {
      title: 'Chạm để mở',
      subtitle: 'Mỗi tấm thẻ giấu một lời nhắn',
      items: [
        { front: 'Điều anh muốn nói hôm nay', back: 'Cảm ơn em vì đã luôn ở đây.', image: '' },
        { front: 'Điều anh hứa', back: 'Sẽ cùng em đi hết những nơi em muốn đến.', image: '' },
        { front: 'Điều em không biết', back: 'Anh đã yêu em từ buổi chiều mưa đó.', image: '' },
      ],
    },
  },
  {
    type: 'banner',
    label: 'Banner ảnh lớn',
    icon: '🌅',
    description: 'Ảnh rộng kèm câu chữ và nút bấm',
    variants: [
      { id: 'cover', label: 'Phủ toàn chiều rộng' },
      { id: 'card', label: 'Thẻ nổi trên ảnh' },
    ],
    fields: [
      { key: 'image', label: 'Ảnh', type: 'image' },
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'text', label: 'Nội dung', type: 'textarea' },
      { key: 'buttonText', label: 'Chữ trên nút', type: 'text' },
      { key: 'buttonLink', label: 'Liên kết nút', type: 'text' },
    ],
    defaults: {
      image: img('kyniem-bn', 1800, 900),
      title: 'Và hành trình vẫn còn dài',
      text: 'Cảm ơn vì đã đi cùng nhau đến hôm nay.',
      buttonText: '',
      buttonLink: '',
    },
  },
  {
    type: 'richtext',
    label: 'Đoạn văn',
    icon: '✍️',
    description: 'Tiêu đề và đoạn văn thuần chữ',
    variants: [
      { id: 'center', label: 'Căn giữa' },
      { id: 'columns', label: 'Hai cột chữ' },
    ],
    fields: [
      { key: 'eyebrow', label: 'Dòng chữ nhỏ', type: 'text' },
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'text', label: 'Nội dung', type: 'textarea', help: 'Xuống dòng 2 lần để tách đoạn' },
    ],
    defaults: {
      eyebrow: 'Đôi lời',
      title: 'Viết cho những ngày sau',
      text: 'Có những điều không cần nói thành lời, chỉ cần nhìn nhau là hiểu.\n\nMong rằng những trang này sẽ luôn nhắc chúng mình nhớ về những ngày đã đi qua và những ngày sắp tới.',
    },
  },
  {
    type: 'faq',
    label: 'Hỏi đáp về chúng mình',
    icon: '❓',
    description: 'Những câu hỏi vui và câu trả lời',
    variants: [
      { id: 'accordion', label: 'Thu gọn/mở ra' },
      { id: 'cards', label: 'Thẻ hai cột' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items', label: 'Câu hỏi', type: 'list', itemLabel: 'Câu hỏi', itemTitleKey: 'q',
        fields: [{ key: 'q', label: 'Câu hỏi', type: 'text' }, { key: 'a', label: 'Trả lời', type: 'textarea' }],
        newItem: { q: 'Câu hỏi mới?', a: '' },
      },
    ],
    defaults: {
      title: 'Hỏi nhanh đáp gọn',
      subtitle: 'Những điều mọi người hay hỏi về chúng mình',
      items: [
        { q: 'Ai tỏ tình trước?', a: 'Cả hai đều nói là mình, nhưng người viết trang này xin phép không bình luận 😄' },
        { q: 'Món ăn đầu tiên cùng nhau?', a: 'Hai ly trà sữa, một đĩa bánh tráng trộn.' },
        { q: 'Nơi muốn đến tiếp theo?', a: 'Một nơi có tuyết, để em được ngắm lần đầu.' },
      ],
    },
  },
  {
    type: 'divider',
    label: 'Đường phân cách',
    icon: '➖',
    description: 'Trang trí ngăn giữa các khối',
    variants: [
      { id: 'hearts', label: 'Dãy trái tim' },
      { id: 'wave', label: 'Sóng nước' },
      { id: 'line', label: 'Đường kẻ' },
      { id: 'space', label: 'Khoảng trống' },
    ],
    fields: [{ key: 'text', label: 'Chữ ở giữa (tuỳ chọn)', type: 'text' }],
    defaults: { text: '' },
  },
  {
    type: 'kiss',
    label: 'Nút gửi nụ hôn',
    icon: '😘',
    description: 'Khách bấm để gửi nụ hôn, tim bay khắp màn hình',
    variants: [{ id: 'button', label: 'Nút trái tim lớn' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'buttonText', label: 'Chữ trên nút', type: 'text' },
      { key: 'thanks', label: 'Lời đáp sau khi bấm', type: 'text' },
    ],
    defaults: { title: 'Gửi một nụ hôn nào', subtitle: 'Bấm vào trái tim để gửi yêu thương', buttonText: 'Gửi nụ hôn', thanks: 'Đã nhận! Yêu nhiều lắm 💋' },
  },
  {
    type: 'poem',
    label: 'Thơ',
    icon: '✒️',
    description: 'Bài thơ viết tặng người thương',
    variants: [
      { id: 'paper', label: 'Trang giấy thơ' },
      { id: 'typewriter', label: 'Chữ hiện dần như đang gõ' },
      { id: 'photo', label: 'Thơ trên ảnh nền' },
      { id: 'acrostic', label: 'Thơ chữ cái đầu nổi bật' },
    ],
    fields: [
      { key: 'title', label: 'Tên bài thơ', type: 'text' },
      { key: 'text', label: 'Nội dung', type: 'textarea', help: 'Mỗi dòng là một câu thơ. Cách một dòng trống để sang khổ thơ mới.' },
      { key: 'author', label: 'Tác giả / lời đề tặng', type: 'text' },
      { key: 'image', label: 'Ảnh nền (cho kiểu "Thơ trên ảnh nền")', type: 'image' },
    ],
    defaults: {
      title: 'Gửi em',
      text: 'Có những ngày anh chẳng nói nên lời\nChỉ biết nhìn em, và thấy lòng yên ả\nEm là nắng sau cơn mưa vừa tạnh\nLà bình yên anh tìm mãi bấy lâu\n\nNếu mai này đường đời có đổi thay\nAnh vẫn chọn nắm tay em đi tiếp\nQua bao mùa hoa nở rồi hoa tàn\nTình mình vẫn xanh như ngày đầu gặp gỡ',
      author: 'Viết tặng em',
      image: img('kyniem-poem', 1600, 1000),
    },
  },
  {
    type: 'memory',
    label: 'Game: Lật thẻ ghép đôi',
    icon: '🃏',
    description: 'Trò chơi trí nhớ: lật và ghép các cặp giống nhau',
    variants: [{ id: 'default', label: 'Lật thẻ ghép đôi' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'winText', label: 'Lời chúc khi thắng', type: 'text' },
      PAIRS_FIELD,
    ],
    defaults: {
      title: 'Trò chơi trí nhớ',
      subtitle: 'Lật hai thẻ giống nhau để ghép thành cặp, giống như hai mình vậy',
      winText: 'Giỏi quá! Chúng mình luôn tìm thấy nhau.',
      pairs: [{ emoji: '💗', image: '' }, { emoji: '🌸', image: '' }, { emoji: '🍰', image: '' }, { emoji: '✈️', image: '' }, { emoji: '🎵', image: '' }, { emoji: '🌙', image: '' }],
    },
  },
  {
    type: 'quiz',
    label: 'Game: Câu đố về hai bạn',
    icon: '❓',
    description: 'Trắc nghiệm vui: ai hiểu người kia hơn?',
    variants: [{ id: 'default', label: 'Từng câu một' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'resultAll', label: 'Lời khi đúng hết', type: 'text' },
      { key: 'resultMid', label: 'Lời khi đúng quá nửa', type: 'text' },
      { key: 'resultLow', label: 'Lời khi đúng ít', type: 'text' },
      {
        key: 'items', label: 'Các câu hỏi', type: 'list', itemLabel: 'Câu hỏi', itemTitleKey: 'q',
        fields: [
          { key: 'q', label: 'Câu hỏi', type: 'text' },
          { key: 'options', label: 'Các đáp án (mỗi dòng một đáp án)', type: 'textarea' },
          { key: 'answer', label: 'Đáp án đúng là số mấy? (1, 2, 3...)', type: 'number' },
          { key: 'explain', label: 'Lời giải thích (tuỳ chọn)', type: 'text' },
        ],
        newItem: { q: 'Câu hỏi mới?', options: 'Đáp án A\nĐáp án B\nĐáp án C', answer: 1, explain: '' },
      },
    ],
    defaults: {
      title: 'Bạn hiểu chúng mình đến đâu?',
      subtitle: 'Trả lời vài câu hỏi nhỏ về hai đứa nhé',
      resultAll: 'Tuyệt vời! Bạn thật sự hiểu chúng mình 💗',
      resultMid: 'Khá lắm! Chỉ thiếu một chút nữa thôi.',
      resultLow: 'Ồ, bạn cần nghe thêm câu chuyện của chúng mình rồi!',
      items: [
        { q: 'Chúng mình gặp nhau lần đầu ở đâu?', options: 'Quán cà phê\nTrường học\nBạn bè giới thiệu\nTrên mạng', answer: 1, explain: 'Một buổi chiều mưa ở quán cà phê nhỏ.' },
        { q: 'Món ăn cả hai cùng thích nhất?', options: 'Lẩu\nBánh tráng trộn\nTrà sữa\nPizza', answer: 3, explain: 'Ly trà sữa đầu tiên là của hai đứa.' },
        { q: 'Nơi muốn cùng đi tiếp theo?', options: 'Biển\nĐà Lạt\nNhật Bản\nỞ nhà cũng được', answer: 3, explain: 'Chỉ cần có nhau là được!' },
      ],
    },
  },
  {
    type: 'catch',
    label: 'Game: Hái trái tim',
    icon: '💘',
    description: 'Chạm vào trái tim rơi xuống để ghi điểm',
    variants: [{ id: 'default', label: 'Hái tim rơi' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'level', label: 'Tốc độ', type: 'select', options: [{ value: 'fast', label: 'Nhanh, nhiều tim' }, { value: 'crazy', label: 'Rất nhanh, mưa tim' }, { value: 'easy', label: 'Chậm, ít tim' }] },
      { key: 'emoji', label: 'Biểu tượng rơi', type: 'text', help: 'Ví dụ: 💗 🌸 ⭐' },
      { key: 'seconds', label: 'Thời gian chơi (giây)', type: 'number' },
      { key: 'goal', label: 'Số tim cần hái để thắng', type: 'number' },
      { key: 'winText', label: 'Lời khi thắng', type: 'text' },
    ],
    defaults: { title: 'Hái trái tim', subtitle: 'Bạn hái được bao nhiêu trái tim của chúng mình?', level: 'fast', emoji: '💗', seconds: 20, goal: 25, winText: 'Bạn đã hái trọn trái tim rồi đó!' },
  },
  {
    type: 'duocaro',
    label: 'Chơi từ xa: Cờ caro trái tim',
    icon: '💕',
    description: 'Hai người ở hai máy, gửi link là chơi',
    variants: [{ id: 'default', label: 'Bàn cờ caro' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'size', label: 'Cỡ bàn cờ', type: 'select', options: [{ value: '9', label: '9 x 9 (ô to, hợp điện thoại)' }, { value: '11', label: '11 x 11' }], help: 'Áp dụng cho phòng tạo sau khi lưu' },
      { key: 'markA', label: 'Quân của người tạo phòng', type: 'text' },
      { key: 'markB', label: 'Quân của người được mời', type: 'text' },
      { key: 'winText', label: 'Lời khi thắng', type: 'text' },
    ],
    defaults: { title: 'Cờ caro trái tim', subtitle: 'Ở xa mấy cũng chơi được cùng nhau', size: '9', markA: '💗', markB: '🌸', winText: 'Người thua nợ một cái ôm nhé.' },
  },
  {
    type: 'duomemory',
    label: 'Chơi từ xa: Lật thẻ hai người',
    icon: '🃏',
    description: 'Thay phiên lật thẻ trên hai máy, ai nhiều cặp hơn thì thắng',
    variants: [{ id: 'default', label: 'Lật thẻ thi đấu' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'winText', label: 'Lời khi thắng', type: 'text' },
      PAIRS_FIELD,
    ],
    defaults: {
      title: 'Lật thẻ cùng nhau',
      subtitle: 'Mỗi người một máy, thay phiên tìm cặp giống nhau',
      winText: 'Trí nhớ tốt thật đấy!',
      pairs: ['💗', '🌸', '🍰', '✈️', '🎵', '🌙', '🧸', '🍓'].map((emoji) => ({ emoji, image: '' })),
    },
  },
  {
    type: 'duowheel',
    label: 'Chơi từ xa: Vòng quay chung',
    icon: '🎡',
    description: 'Một người quay, cả hai máy cùng thấy thử thách',
    variants: [{ id: 'default', label: 'Vòng quay chung' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'hint', label: 'Lời mời trước khi quay', type: 'text' },
      CHALLENGE_FIELD,
    ],
    defaults: {
      title: 'Vòng quay chung',
      subtitle: 'Xa nhau vẫn nhận thử thách cùng nhau',
      hint: 'Ai bấm Quay cũng được, cả hai máy cùng thấy kết quả.',
      items: [
        { emoji: '🤳', label: 'Gửi ảnh ngay', text: 'Chụp một tấm ngay bây giờ, không chỉnh sửa, gửi cho người kia.' },
        { emoji: '🎤', label: 'Hát một câu', text: 'Gửi một đoạn ghi âm bạn hát một câu bất kỳ.' },
        { emoji: '💌', label: 'Ba lời khen', text: 'Nhắn ba điều bạn thích nhất ở người ấy.' },
        { emoji: '📹', label: 'Gọi video', text: 'Gọi video cho nhau ít nhất 5 phút.' },
        { emoji: '🍜', label: 'Đặt món tặng', text: 'Đặt cho người ấy một món ăn hoặc một ly nước.' },
        { emoji: '🤫', label: 'Kể bí mật', text: 'Kể một chuyện bạn chưa từng kể với người ấy.' },
        { emoji: '📸', label: 'Ảnh cũ nhất', text: 'Tìm tấm ảnh cũ nhất của hai đứa trong máy rồi gửi lại.' },
        { emoji: '🗓️', label: 'Hẹn ngày gặp', text: 'Chọn ngày gặp nhau tiếp theo và một nơi muốn đến.' },
      ],
    },
  },
  {
    type: 'karaoke',
    label: 'Karaoke',
    icon: '🎤',
    description: 'Danh sách bài hát kèm lời, tự xếp theo ca sĩ và tác giả',
    variants: [
      { id: 'singer', label: 'Xếp theo ca sĩ trước' },
      { id: 'author', label: 'Xếp theo tác giả trước' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      {
        key: 'items', label: 'Các bài hát', type: 'list', itemLabel: 'Bài hát', itemTitleKey: 'title', itemSubKey: 'singer', bulk: 'songs', tick: { key: 'known', label: 'Biết hát' },
        help: 'Nhập theo thứ tự nào cũng được, trang tự xếp theo ca sĩ và tác giả. Bấm nút ✓ ở đầu mỗi dòng để đánh dấu bài bạn biết hát.',
        fields: [
          { key: 'title', label: 'Tên bài hát', type: 'text' },
          { key: 'singer', label: 'Ca sĩ', type: 'text', suggest: true, help: 'Nhiều ca sĩ thì cách nhau bằng dấu phẩy' },
          { key: 'author', label: 'Tác giả', type: 'text', suggest: true },
          { key: 'youtube', label: 'Link YouTube', type: 'text', check: 'youtube', placeholder: 'https://www.youtube.com/watch?v=...', help: 'Dán link video karaoke để hát theo. Không bắt buộc.' },
          { key: 'audio', label: 'Nhạc (mp3)', type: 'audio', help: 'Tối đa 20MB mỗi bài. Nên dùng bản không lời (beat) để hát theo.' },
          { key: 'lyrics', label: 'Lời bài hát', type: 'textarea' },
        ],
        newItem: { title: '', singer: '', author: '', youtube: '', audio: '', lyrics: '', known: false },
      },
    ],
    defaults: {
      title: 'Karaoke của chúng mình',
      subtitle: 'Chọn một bài rồi cùng hát nhé',
      items: [
        { title: 'Bài hát mẫu', singer: 'Tên ca sĩ', author: 'Tên tác giả', lyrics: 'Đây là chỗ hiện lời bài hát.\nMỗi câu nằm trên một dòng.\n\nCách một dòng trống\nđể tách các đoạn.' },
      ],
    },
  },
  {
    type: 'wheel',
    label: 'Game: Vòng quay tình yêu',
    icon: '🎡',
    description: 'Quay để nhận một thử thách dễ thương cho hai người',
    variants: [{ id: 'default', label: 'Vòng quay' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'hint', label: 'Lời mời trước khi quay', type: 'text' },
      CHALLENGE_FIELD,
    ],
    defaults: {
      title: 'Vòng quay tình yêu',
      subtitle: 'Quay trúng ô nào thì làm thử thách ô đó nhé',
      hint: 'Bấm Quay để nhận thử thách của hai bạn.',
      items: CHALLENGES,
    },
  },
  {
    type: 'whack',
    label: 'Game: Trái tim ú òa',
    icon: '🙈',
    description: 'Tim ló ra ở 9 ô rồi trốn mất, chạm thật nhanh, tránh xương rồng',
    variants: [{ id: 'default', label: 'Bảng 9 ô' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'emoji', label: 'Biểu tượng được điểm', type: 'text', help: 'Ví dụ: 💗 🌸 ⭐' },
      { key: 'badEmoji', label: 'Biểu tượng bị trừ điểm', type: 'text' },
      { key: 'seconds', label: 'Thời gian chơi (giây)', type: 'number' },
      { key: 'goal', label: 'Số điểm để thắng', type: 'number' },
      { key: 'winText', label: 'Lời khi thắng', type: 'text' },
    ],
    defaults: { title: 'Trái tim ú òa', subtitle: 'Tim ló ra rồi trốn mất, chạm thật nhanh nhé', emoji: '💗', badEmoji: '🌵', seconds: 25, goal: 20, winText: 'Nhanh tay như lúc nắm tay nhau vậy!' },
  },
  {
    type: 'sequence',
    label: 'Game: Nhớ thứ tự',
    icon: '🧠',
    description: 'Nhìn các ô sáng lên rồi bấm lại đúng thứ tự',
    variants: [{ id: 'default', label: 'Bốn ô màu' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'e1', label: 'Biểu tượng ô 1', type: 'text' },
      { key: 'e2', label: 'Biểu tượng ô 2', type: 'text' },
      { key: 'e3', label: 'Biểu tượng ô 3', type: 'text' },
      { key: 'e4', label: 'Biểu tượng ô 4', type: 'text' },
      { key: 'goal', label: 'Số lượt cần qua để thắng', type: 'number' },
      { key: 'winText', label: 'Lời khi thắng', type: 'text' },
    ],
    defaults: { title: 'Nhớ thứ tự', subtitle: 'Mỗi lượt dài thêm một nhịp, bạn nhớ được đến đâu?', e1: '💗', e2: '🌸', e3: '⭐', e4: '🍀', goal: 6, winText: 'Trí nhớ tuyệt vời, chắc nhớ cả ngày kỷ niệm nữa!' },
  },
  {
    type: 'odd',
    label: 'Game: Tìm hình khác',
    icon: '🔍',
    description: 'Tìm hình khác biệt trong bảng, càng lúc càng nhiều hình',
    variants: [{ id: 'default', label: 'Bảng hình' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'pairs', label: 'Các cặp hình', type: 'textarea', help: 'Mỗi dòng một cặp, cách nhau bằng dấu cách. Ví dụ: 💗 💖' },
      { key: 'seconds', label: 'Thời gian chơi (giây)', type: 'number' },
      { key: 'goal', label: 'Số hình cần tìm để thắng', type: 'number' },
      { key: 'winText', label: 'Lời khi thắng', type: 'text' },
    ],
    defaults: { title: 'Tìm hình khác', subtitle: 'Một hình không giống các hình còn lại', pairs: '💗 💖\n🌸 🌺\n🐶 🐻\n🍓 🍒\n😊 😄\n🐱 🦊\n🌷 🌹\n🍰 🧁', seconds: 30, goal: 12, winText: 'Mắt tinh quá, tìm đâu cũng thấy nhau!' },
  },
  {
    type: 'scratch',
    label: 'Game: Thẻ cào bất ngờ',
    icon: '🎟️',
    description: 'Cào lớp phủ để lộ lời nhắn hoặc món quà',
    variants: [{ id: 'default', label: 'Thẻ cào' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'coverText', label: 'Chữ trên lớp phủ', type: 'text' },
      {
        key: 'items', label: 'Các thẻ', type: 'list', itemLabel: 'Thẻ', itemTitleKey: 'text',
        fields: [{ key: 'text', label: 'Nội dung bất ngờ', type: 'text' }],
        newItem: { text: 'Một điều bất ngờ…' },
      },
    ],
    defaults: {
      title: 'Cào để nhận quà',
      subtitle: 'Dùng ngón tay (hoặc chuột) cào lớp phủ nhé',
      coverText: 'Cào để mở 💗',
      items: [{ text: '🎁 Một cái ôm thật chặt' }, { text: '🍜 Một bữa tối em chọn' }, { text: '🌹 Một lời yêu mới mỗi ngày' }],
    },
  },
  {
    type: 'ask',
    label: 'Game: Nút "Không" chạy trốn',
    icon: '🏃',
    description: 'Câu hỏi vui, nút "Không" luôn né tránh con trỏ',
    variants: [{ id: 'default', label: 'Câu hỏi tinh nghịch' }],
    fields: [
      { key: 'title', label: 'Câu hỏi', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'yesText', label: 'Chữ nút đồng ý', type: 'text' },
      { key: 'noText', label: 'Chữ nút từ chối', type: 'text' },
      { key: 'noReplies', label: 'Những câu nút từ chối đổi thành (mỗi dòng một câu)', type: 'textarea' },
      { key: 'yesMessage', label: 'Lời hiện ra khi bấm đồng ý', type: 'text' },
      { key: 'image', label: 'Ảnh khi đồng ý (tuỳ chọn)', type: 'image' },
    ],
    defaults: {
      title: 'Em có yêu anh không?',
      subtitle: 'Hãy trả lời thật lòng nhé 🥹',
      yesText: 'Có chứ!',
      noText: 'Không',
      noReplies: 'Chắc chưa?\nNghĩ lại đi mà\nThật sự không à?\nAnh buồn đó nha\nBấm "Có" đi mà 🥺',
      yesMessage: 'Anh biết mà! Yêu em nhiều lắm 💗',
      image: '',
    },
  },
  {
    type: 'puzzle',
    label: 'Game: Ghép hình',
    icon: '🧩',
    description: 'Ghép lại ảnh của hai bạn từ các mảnh bị xáo trộn',
    variants: [
      { id: 'slide', label: 'Trượt ô (có ô trống)' },
      { id: 'swap', label: 'Đổi chỗ hai mảnh' },
    ],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'subtitle', label: 'Mô tả', type: 'text' },
      { key: 'image', label: 'Ảnh cần ghép', type: 'image', help: 'Nên dùng ảnh vuông hoặc gần vuông, ảnh sẽ được cắt vuông' },
      { key: 'size', label: 'Số ô mỗi cạnh (3 = dễ, 4 = vừa, 5 = khó)', type: 'number' },
      { key: 'winText', label: 'Lời khi ghép xong', type: 'text' },
    ],
    defaults: {
      title: 'Ghép lại khoảnh khắc',
      subtitle: 'Sắp xếp các mảnh để hiện ra bức ảnh của chúng mình',
      image: img('kyniem-puzzle', 900, 900),
      size: 3,
      winText: 'Bạn đã ghép lại trọn vẹn khoảnh khắc ấy!',
    },
  },
  {
    type: 'footer',
    label: 'Lời kết',
    icon: '🌸',
    description: 'Phần kết trang',
    variants: [{ id: 'default', label: 'Lời kết' }],
    fields: [
      { key: 'title', label: 'Tiêu đề', type: 'text' },
      { key: 'text', label: 'Lời nhắn', type: 'textarea' },
      { key: 'names', label: 'Dòng tên (VD: Minh & Lan · từ 2020)', type: 'text', help: 'Để trống = tự lấy tên và năm trong tab Cài đặt. Nhập chữ vào đây để tự viết dòng này.' },
      { key: 'hideNames', label: 'Ẩn dòng tên', type: 'toggle' },
      { key: 'small', label: 'Dòng chữ nhỏ', type: 'text' },
    ],
    defaults: {
      title: 'Mãi bên nhau nhé',
      names: '',
      hideNames: false,
      text: 'Cảm ơn vì đã cùng nhau viết nên câu chuyện này.',
      small: 'Made with ♥',
    },
  },
];

export const DEF_MAP: Record<string, SectionDef> = Object.fromEntries(SECTION_DEFS.map((d) => [d.type, d]));

// Nhóm hiển thị trong cửa sổ "Thêm khối". Loại nào quên khai báo sẽ tự vào nhóm "Khác".
const GROUP_TYPES: { id: string; label: string; icon: string; types: string[] }[] = [
  { id: 'open', label: 'Mở đầu và kết', icon: '💞', types: ['hero', 'couple', 'counter', 'footer'] },
  { id: 'story', label: 'Kỷ niệm', icon: '📖', types: ['story', 'timeline', 'places', 'stats', 'bucket', 'playlist'] },
  { id: 'media', label: 'Ảnh và video', icon: '🖼️', types: ['gallery', 'slider', 'banner', 'video', 'videos'] },
  { id: 'words', label: 'Lời yêu thương', icon: '💌', types: ['letter', 'poem', 'quote', 'sayings', 'reasons', 'chat', 'faq', 'richtext'] },
  { id: 'game', label: 'Vui chơi', icon: '🎮', types: ['karaoke', 'catch', 'whack', 'memory', 'sequence', 'odd', 'puzzle', 'quiz', 'wheel', 'scratch', 'ask'] },
  { id: 'duo', label: 'Chơi từ xa', icon: '💕', types: ['duocaro', 'duomemory', 'duowheel'] },
  { id: 'extra', label: 'Trang trí', icon: '🎀', types: ['flip', 'kiss', 'divider'] },
];
export const SECTION_GROUPS: { id: string; label: string; icon: string; defs: SectionDef[] }[] = (() => {
  const known = new Set(GROUP_TYPES.flatMap((g) => g.types));
  const out = GROUP_TYPES.map(({ types, ...g }) => ({ ...g, defs: types.map((t) => DEF_MAP[t]).filter(Boolean) }));
  const rest = SECTION_DEFS.filter((d) => !known.has(d.type));
  return rest.length ? [...out, { id: 'other', label: 'Khác', icon: '✨', defs: rest }] : out;
})();

export function newId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function makeSection(type: string, variant?: string) {
  const def = DEF_MAP[type];
  return {
    id: newId(),
    type,
    variant: variant ?? def.variants[0].id,
    visible: true,
    data: JSON.parse(JSON.stringify(def.defaults)),
  };
}
