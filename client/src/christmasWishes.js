// 1,000 Lời Chúc Giáng Sinh Độc Đáo & Ấm Áp (20 × 10 × 5 = 1,000 lời chúc riêng biệt)

const OPENERS = [
  { cat: 'An Lành', text: 'Chúc bạn một mùa Giáng Sinh an lành,' },
  { cat: 'Hạnh Phúc', text: 'Giáng Sinh về, chúc bạn thật nhiều niềm vui,' },
  { cat: 'Ấm Áp', text: 'Giữa tiết trời se lạnh mùa Noel, chúc bạn luôn ấm áp,' },
  { cat: 'May Mắn', text: 'Chúc bạn đón đêm Giáng Sinh rực rỡ ánh đèn,' },
  { cat: 'Bình An', text: 'Nguyện chúc cho bạn và gia đình một mùa Noel bình yên,' },
  { cat: 'Tươi Vui', text: 'Merry Christmas! Chúc bạn mỗi ngày đều rạng rỡ,' },
  { cat: 'Chánh Niệm', text: 'Mùa đông này, chúc tâm bạn luôn tĩnh lặng và nhẹ nhàng,' },
  { cat: 'Thành Công', text: 'Chúc bạn một mùa Giáng Sinh tràn đầy năng lượng tích cực,' },
  { cat: 'Yêu Thương', text: 'Gửi đến bạn ngàn lời chúc Giáng Sinh ngọt ngào nhất,' },
  { cat: 'Rạng Rỡ', text: 'Chúc tiếng chuông Giáng Sinh mang đến cho bạn thật nhiều phép màu,' },
  { cat: 'Sum Vầy', text: 'Chúc bạn có một đêm Noel thật đầm ấm bên người thương,' },
  { cat: 'Tài Lộc', text: 'Chúc bạn Giáng Sinh vui vẻ, cuối năm rủng rỉnh lộc may,' },
  { cat: 'Sức Khỏe', text: 'Chúc bạn luôn dồi dào sức khỏe trong mùa Giáng Sinh này,' },
  { cat: 'Hy Vọng', text: 'Dưới ánh sao Giáng Sinh, chúc mọi ước mơ của bạn sớm thành hiện thực,' },
  { cat: 'Hoan Hỷ', text: 'Chúc bạn luôn giữ được nụ cười tươi tắn suốt mùa lễ hội,' },
  { cat: 'Vững Vàng', text: 'Chúc bạn khép lại một năm thật trọn vẹn và tự hào,' },
  { cat: 'Ngọt Ngào', text: 'Chúc bạn nhận được thật nhiều quà xinh và lời chúc dễ thương,' },
  { cat: 'Thảnh Thơi', text: 'Chúc bạn tạm gác lại mọi deadline âu lo đêm Noel,' },
  { cat: 'Tỏa Sáng', text: 'Chúc bạn luôn tỏa sáng theo cách riêng của mình trong mùa đông này,' },
  { cat: 'Cát Tường', text: 'Chúc bạn một mùa Giáng Sinh vạn sự hanh thông,' }
];

const CORES = [
  'trái tim luôn ngập tràn yêu thương và sự sẻ chia',
  'mọi muộn phiền của năm cũ đều tan biến theo làn tuyết',
  'công việc thuận lợi, học tập hanh thông và gặp nhiều quý nhân',
  'luôn có những người bạn chân thành đồng hành trên mọi nẻo đường',
  'sức khỏe dẻo dai, tinh thần sảng khoái và ngủ thật ngon mỗi tối',
  'tìm thấy niềm vui nhỏ bé trong từng tách trà ấm và từng khoảnh khắc bình dị',
  'túi luôn đầy ắp lộc may, lòng luôn an nhiên tự tại',
  'mọi dự định ấp ủ đều nở hoa kết trái rực rỡ',
  'gia đình hòa thuận, tiếng cười giòn tan vang khắp mái nhà',
  'bước sang năm mới với thật nhiều cơ hội và trải nghiệm tuyệt vời'
];

const CLOSERS = [
  '— Giáng Sinh An Lành & Hạnh Phúc! 🎄',
  '— Chúc bạn một đêm Noel thật đáng nhớ! 🎅',
  '— Mong mọi điều tốt đẹp nhất sẽ gõ cửa nhà bạn! ✨',
  '— An khang, bình an và luôn mỉm cười nhé! 🔔',
  '— Merry Christmas & Happy New Year! ❄️'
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
    total: TOTAL_CHRISTMAS_WISHES,
    category: opener.cat,
    text: `${opener.text} ${core} ${closer}`
  };
}

export function getRandomChristmasWish() {
  const idx = Math.floor(Math.random() * TOTAL_CHRISTMAS_WISHES);
  return getChristmasWish(idx);
}
