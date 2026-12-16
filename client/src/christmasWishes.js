// 1,000 Lời Chúc Giáng Sinh Ban Ngân Hàng Số • Agribank (20 × 10 × 5 = 1,000 lời chúc)

const OPENERS = [
  { cat: 'Chuyển Đổi Số', text: 'Giáng Sinh an lành! Chúc thành viên Ban Ngân hàng số' },
  { cat: 'Bứt Phá', text: 'Mùa Noel rực rỡ, chúc đại gia đình Ban Ngân hàng số' },
  { cat: 'Vận Hành Mượt', text: 'Đêm Giáng Sinh ấm áp, chúc bạn và đội ngũ Ngân hàng số' },
  { cat: 'Tiên Phong', text: 'Merry Christmas! Chúc người chiến sĩ chuyển đổi số Agribank' },
  { cat: 'Sáng Tạo', text: 'Giữa không khí Noel tưng bừng, chúc bạn tại Ban Ngân hàng số' },
  { cat: 'Trải Nghiệm Số', text: 'Chúc bạn một mùa Giáng Sinh tràn đầy cảm hứng công nghệ,' },
  { cat: 'An Toàn Hệ Thống', text: 'Noel bình an! Chúc mọi hệ thống số của chúng ta luôn vững vàng,' },
  { cat: 'KPI Vượt Chuẩn', text: 'Chúc bạn khép lại một năm chuyển đổi số đầy tự hào,' },
  { cat: 'Đoàn Kết', text: 'Gửi tới đồng nghiệp thân thương của Ban Ngân hàng số lời chúc ấm áp,' },
  { cat: 'Tỏa Sáng', text: 'Dưới ánh đèn Giáng Sinh, chúc mỗi sáng kiến số của bạn' },
  { cat: 'Khách Hàng Yêu', text: 'Chúc sản phẩm số của Ban Ngân hàng số ngày càng được khách hàng tin yêu,' },
  { cat: 'Thảnh Thơi', text: 'Đêm Noel này, chúc bạn tạm gác lại mọi deadline triển khai dự án,' },
  { cat: 'Tài Lộc', text: 'Giáng Sinh vui vẻ! Chúc bạn cuối năm thưởng lớn, lộc về đầy túi,' },
  { cat: 'Sức Khỏe', text: 'Chúc các cán bộ, chuyên viên Ban Ngân hàng số luôn dồi dào sức khỏe,' },
  { cat: 'Đổi Mới', text: 'Chúc tinh thần đổi mới sáng tạo của Ban Ngân hàng số luôn rực cháy,' },
  { cat: 'Agribank Plus', text: 'Chúc hệ sinh thái số Agribank ngày càng vươn xa mạnh mẽ,' },
  { cat: 'Hạnh Phúc', text: 'Chúc bạn và gia đình một mùa Giáng Sinh an khang, sum vầy,' },
  { cat: 'Vững Vàng', text: 'Chúc bạn luôn giữ vững bản lĩnh, nhiệt huyết trên hành trình số hóa,' },
  { cat: 'May Mắn', text: 'Chúc tiếng chuông Giáng Sinh mang đến thật nhiều may mắn cho bạn,' },
  { cat: 'Cát Tường', text: 'Chúc mọi kế hoạch số hóa và mục tiêu năm mới của bạn' }
];

const CORES = [
  'mọi hệ thống vận hành trơn tru 24/7, không một lỗi nhỏ đêm Noel',
  'các dự án chuyển đổi số về đích đúng hẹn, bứt phá mọi chỉ tiêu KPI',
  'mang đến trải nghiệm ngân hàng số mượt mà, tiện ích nhất cho hàng triệu khách hàng',
  'luôn tràn đầy ý tưởng sáng tạo để đưa sản phẩm số Agribank dẫn đầu thị trường',
  'đồng đội luôn gắn kết, phối hợp nhịp nhàng và hỗ trợ nhau hết mình',
  'thanh toán không tiền mặt lan tỏa mạnh mẽ, giao dịch số tăng trưởng vượt bậc',
  'tìm thấy niềm vui trong từng tính năng mới ra mắt và từng phản hồi tích cực',
  'cân bằng hoàn hảo giữa công việc số hóa bận rộn và những phút giây bên gia đình',
  'sức khỏe dẻo dai, tinh thần sảng khoái để chinh phục những đỉnh cao công nghệ mới',
  'bước sang năm mới với thật nhiều đột phá, thành công rực rỡ cùng Ban Ngân hàng số'
];

const CLOSERS = [
  '— Ban Ngân hàng số chúc mừng Giáng Sinh! 🎄',
  '— Chúc mừng Giáng Sinh An Lành & Bứt Phá! 🚀',
  '— Agribank · Ban Ngân hàng số luôn đồng hành cùng bạn! ✨',
  '— Merry Christmas & Happy Digital New Year! ❄️',
  '— Vững bước chuyển đổi số, rạng rỡ đón năm mới! 🔔'
];

export const TOTAL_CHRISTMAS_WISHES = OPENERS.length * CORES.length * CLOSERS.length; // 1000

export function getChristmasWish(index) {
  const safeIdx = ((index % TOTAL_CHRISTMAS_WISHES) + TOTAL_CHRISTMAS_WISHES) % TOTAL_CHRISTMAS_WISHES;
  const openerIdx = Math.floor(safeIdx / (CORES.length * CLOSERS.length));
  const rem = safeIdx % (CORES.length * CLOSERS.length);
  const coreIdx = Math.floor(rem / CLOSERS.length);
  const closerIdx = rem % CLOSERS.length;

  const opener = OPENERS[openerIdx];
  const core = CORES[coreIdx];
  const closer = CLOSERS[closerIdx];

  return {
    number: String(safeIdx + 1).padStart(4, '0'),
    category: opener.cat,
    text: `${opener.text} ${core} ${closer}`
  };
}

export function getRandomChristmasWish() {
  return getChristmasWish(Math.floor(Math.random() * TOTAL_CHRISTMAS_WISHES));
}
