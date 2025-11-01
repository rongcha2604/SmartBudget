import { Transaction, Budget, TransactionType, CategoryItem, Account, AccountType } from './types';

export const CATEGORIES: CategoryItem[] = [
  // ===== THU NHẬP =====
  { name: 'Lương', icon: 'cash', type: 'income', color: '#22C55E' },
  { name: 'Thưởng', icon: 'wallet', type: 'income', color: '#10B981' },
  { name: 'Đầu tư', icon: 'savings', type: 'income', color: '#059669' },
  { name: 'Thu nhập khác', icon: 'cash', type: 'income', color: '#34D399' },
  
  // ===== CHI TIÊU =====
  { name: 'Ăn uống', icon: 'food', type: 'expense', color: '#EF4444' },
  { name: 'Di chuyển', icon: 'transport', type: 'expense', color: '#3B82F6' },
  { name: 'Mua sắm', icon: 'shopping', type: 'expense', color: '#A855F7' },
  { name: 'Giải trí', icon: 'entertainment', type: 'expense', color: '#8B5CF6' },
  { name: 'Sức khỏe', icon: 'health', type: 'expense', color: '#EC4899' },
  { name: 'Giáo dục', icon: 'education', type: 'expense', color: '#14B8A6' },
  { name: 'Hóa đơn', icon: 'bill', type: 'expense', color: '#F97316' },
  { name: 'Tiền điện', icon: 'lightbulb', type: 'expense', color: '#FBBF24' },
  { name: 'Tiền nước', icon: 'bill', type: 'expense', color: '#06B6D4' },
  { name: 'Internet', icon: 'cloud', type: 'expense', color: '#3B82F6' },
  { name: 'Điện thoại', icon: 'bill', type: 'expense', color: '#F97316' },
  { name: 'Tiền nhà', icon: 'wallet', type: 'expense', color: '#FB923C' },
  { name: 'Quà tặng', icon: 'gift', type: 'expense', color: '#EC4899' },
  { name: 'Từ thiện', icon: 'gift', type: 'expense', color: '#8B5CF6' },
  { name: 'Du lịch', icon: 'wallet', type: 'expense', color: '#10B981' },
  { name: 'Sửa chữa', icon: 'settings', type: 'expense', color: '#6B7280' },
  { name: 'Bảo hiểm', icon: 'wallet', type: 'expense', color: '#6366F1' },
  
  // ===== ĐẶC BIỆT =====
  { name: 'Tiết kiệm', icon: 'savings', type: 'both', color: '#14B8A6' },
  { name: 'Điều chỉnh số dư', icon: 'edit', type: 'both', color: '#6B7280' },
  { name: 'Khác', icon: 'other', type: 'both', color: '#A855F7' },
];

const today = new Date();
const yesterday = new Date(today);
yesterday.setDate(yesterday.getDate() - 1);
const twoDaysAgo = new Date(today);
twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);


// Initial Accounts
export const INITIAL_ACCOUNTS: Account[] = [
  {
    id: 'acc-1',
    name: 'Tiền mặt',
    type: 'CASH' as AccountType,
    balance: 0,
    color: '#10B981',
    icon: 'cash',
    description: 'Tiền mặt trong ví'
  },
  {
    id: 'acc-2',
    name: 'Ngân hàng',
    type: 'BANK' as AccountType,
    balance: 0,
    color: '#3B82F6',
    icon: 'savings',
    description: 'Tài khoản ngân hàng'
  },
  {
    id: 'acc-3',
    name: 'Momo',
    type: 'E_WALLET' as AccountType,
    balance: 0,
    color: '#EC4899',
    icon: 'cash',
    description: 'Ví điện tử Momo'
  }
];

export const ACCOUNT_TYPE_CONFIG = {
  CASH: { label: 'Tiền mặt', icon: 'cash', color: '#10B981' },
  BANK: { label: 'Ngân hàng', icon: 'savings', color: '#3B82F6' },
  CREDIT_CARD: { label: 'Thẻ tín dụng', icon: 'cash', color: '#F59E0B' },
  E_WALLET: { label: 'Ví điện tử', icon: 'cash', color: '#EC4899' },
  SAVINGS: { label: 'Tiết kiệm', icon: 'savings', color: '#8B5CF6' }
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
    { id: '1', amount: 25000000, category: 'Lương', date: new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0], note: 'Lương tháng', type: TransactionType.INCOME, accountId: 'acc-2' },
    { id: '2', amount: 50000, category: 'Ăn uống', date: today.toISOString().split('T')[0], note: 'Cơm trưa văn phòng', type: TransactionType.EXPENSE, accountId: 'acc-1' },
    { id: '3', amount: 20000, category: 'Di chuyển', date: today.toISOString().split('T')[0], note: 'Gửi xe', type: TransactionType.EXPENSE, accountId: 'acc-1' },
    { id: '4', amount: 500000, category: 'Hóa đơn', date: yesterday.toISOString().split('T')[0], note: 'Tiền Internet', type: TransactionType.EXPENSE, accountId: 'acc-2' },
    { id: '5', amount: 150000, category: 'Giải trí', date: yesterday.toISOString().split('T')[0], note: 'Vé xem phim', type: TransactionType.EXPENSE, accountId: 'acc-3' },
    { id: '6', amount: 300000, category: 'Ăn uống', date: yesterday.toISOString().split('T')[0], note: 'Đi siêu thị', type: TransactionType.EXPENSE, accountId: 'acc-2' },
    { id: '7', amount: 2000000, category: 'Tiết kiệm', date: twoDaysAgo.toISOString().split('T')[0], note: 'Tiết kiệm tháng', type: TransactionType.EXPENSE, accountId: 'acc-2' },
];

export const INITIAL_BUDGETS: Budget[] = [
    { id: '1', category: 'Ăn uống', limit: 4000000 },
    { id: '2', category: 'Giải trí', limit: 1500000 },
    { id: '3', category: 'Di chuyển', limit: 1000000 },
    { id: '4', category: 'Hóa đơn', limit: 3000000 },
];

// Daily motivational quotes - rotate by day (100 quotes)
export const DAILY_QUOTES = [
  "Tiết kiệm không phải keo kiệt, mà là biết trân trọng giá trị của lao động.",
  "Người giàu không kiếm được nhiều hơn, họ chi tiêu khôn ngoan hơn.",
  "Tiền không mua được hạnh phúc, nhưng giúp ta tự do chọn cách sống.",
  "Mỗi đồng bạn giữ lại hôm nay là một giọt mồ hôi của ngày mai được nghỉ ngơi.",
  "Đừng để tiền điều khiển bạn — hãy để bạn điều khiển tiền.",
  "Tiền là công cụ, không phải mục tiêu.",
  "Người hiểu giá trị của từng đồng sẽ không bao giờ nghèo mãi.",
  "Càng hiểu về tài chính, bạn càng tự do.",
  "Tự do tài chính bắt đầu từ kỷ luật nhỏ mỗi ngày.",
  "Không ai trở nên nghèo vì tiết kiệm, chỉ vì tiêu xài quá tay.",
  "Mỗi lần định mua thứ không cần, hãy nghĩ đến mục tiêu bạn đang theo đuổi.",
  "Ghi chép chi tiêu không nhàm chán — nó là bản đồ dẫn tới tự do.",
  "Không ghi lại, bạn sẽ không biết tiền mình đi đâu.",
  "Mỗi ly cà phê bạn mua có thể là một viên gạch xây giấc mơ bị lấy mất.",
  "Đừng mua thứ bạn muốn hôm nay để mất thứ bạn cần ngày mai.",
  "Cắt giảm không phải mất mát, mà là ưu tiên.",
  "Ngừng đổ lỗi cho thu nhập thấp, hãy xem lại chi tiêu cao.",
  "Một ngày không chi tiêu vô nghĩa là một ngày bạn tiến gần đến tự do hơn.",
  "Kỷ luật là cầu nối giữa ước mơ và tự do tài chính.",
  "Hãy sống dưới mức thu nhập của bạn, để mai này sống thoải mái hơn mức đó.",
  "Tiết kiệm không khiến bạn nghèo — nó khiến bạn mạnh mẽ.",
  "Một chút mỗi ngày, một kho báu mỗi năm.",
  "Hãy để tiền làm việc cho bạn, không phải ngược lại.",
  "Người biết tiết kiệm là người biết lo xa.",
  "Tiền nhỏ nếu giữ được lâu sẽ thành tài sản lớn.",
  "Bắt đầu tiết kiệm sớm, bạn sẽ cảm ơn chính mình sau này.",
  "Tài sản thật sự không nằm trong ví, mà nằm trong thói quen.",
  "Tiết kiệm hôm nay là tự do ngày mai.",
  "Một người thông minh tiêu ít hơn họ kiếm.",
  "Không cần giàu mới tiết kiệm, nhưng phải tiết kiệm mới có thể giàu.",
  "Đầu tư vào bản thân là khoản sinh lời cao nhất.",
  "Học cách kiếm tiền, không chỉ học cách tiêu tiền.",
  "Tiết kiệm mà không đầu tư là giữ hạt giống mà không gieo trồng.",
  "Mỗi cuốn sách bạn đọc là một tài sản vô hình.",
  "Tiền sẽ quay lại, nhưng thời gian thì không.",
  "Đừng chỉ để tiền ngủ, hãy để nó làm việc.",
  "Một tài khoản tiết kiệm đầy không bằng một bộ kỹ năng tốt.",
  "Khi bạn giỏi hơn, tiền tự tìm đến.",
  "Đầu tư nhỏ hôm nay là bước đệm cho tự do ngày mai.",
  "Hãy làm cho tiền sinh sôi, không để nó mòn đi.",
  "Sống tối giản giúp bạn thấy rõ điều gì thực sự quan trọng.",
  "Giàu có không nằm ở nhiều tài sản, mà ở ít ham muốn.",
  "Đừng chạy đua theo người khác — hãy sống đúng khả năng của mình.",
  "Hạnh phúc đến từ việc biết đủ, không phải mua thêm.",
  "Đôi khi 'không mua' là món quà bạn tặng chính mình.",
  "Mỗi quyết định chi tiêu là một lá phiếu cho tương lai bạn muốn.",
  "Đơn giản hóa cuộc sống, nhân đôi bình yên.",
  "Càng ít sở hữu, bạn càng ít bị ràng buộc.",
  "Không phải bạn cần nhiều tiền hơn, mà là cần ít ham muốn hơn.",
  "Sống chậm, chi tiêu chậm, hạnh phúc nhanh.",
  "Tiền là tôi tớ tốt, nhưng là chủ nhân tồi.",
  "Tiết kiệm hôm nay, an yên ngày mai.",
  "Chi tiêu thông minh là đầu tư cho tương lai.",
  "Mỗi đồng tiết kiệm là một bước gần hơn tới tự do.",
  "Đừng đếm tiền, hãy khiến tiền đếm cho bạn.",
  "Tự do tài chính bắt đầu bằng một quyết định nhỏ.",
  "Hôm nay bớt mua, mai sau bớt lo.",
  "Giàu không phải vì may mắn, mà vì kỷ luật.",
  "Cắt giảm không phải mất, mà là chọn điều xứng đáng.",
  "Tiết kiệm không cần lý do — chỉ cần mục tiêu.",
  "Không cần nhiều, chỉ cần bắt đầu.",
  "Tiết kiệm 1.000 mỗi ngày vẫn hơn 0.",
  "Đừng chờ có nhiều mới tiết kiệm — tiết kiệm để có nhiều.",
  "Hãy bắt đầu bằng những đồng nhỏ, chúng dạy bạn cách giữ những đồng lớn.",
  "Mỗi đồng là một bài học về trách nhiệm.",
  "Nếu không kiểm soát được chi tiêu nhỏ, bạn sẽ mất kiểm soát khi giàu.",
  "Mỗi sáng thức dậy, hỏi: 'Hôm nay tôi có thể tiết kiệm gì?'",
  "Tài chính vững vàng bắt đầu từ bước nhỏ nhất.",
  "Đừng để ngày mai trả giá cho sự tùy tiện hôm nay.",
  "Càng sớm học cách tiết kiệm, càng sớm tự do.",
  "Làm bao nhiêu không quan trọng bằng giữ được bao nhiêu.",
  "Tiền lương là hạt giống — hãy gieo nó khôn ngoan.",
  "Người giỏi không chỉ kiếm giỏi mà giữ giỏi.",
  "Mỗi tháng, hãy trả cho tương lai của bạn trước tiên.",
  "Tăng thu nhập dễ, giữ kỷ luật mới khó.",
  "Mỗi doanh nhân thành công đều bắt đầu bằng bảng chi tiêu.",
  "Đừng tiêu hết tiền rồi mới tiết kiệm phần còn lại.",
  "Hãy tiết kiệm trước, tiêu phần còn lại.",
  "Không có kế hoạch tài chính là đang lên kế hoạch thất bại.",
  "Tài chính ổn định giúp bạn tự tin khởi nghiệp.",
  "Tiền nhiều hay ít không quyết định bình yên trong tâm.",
  "Khi bạn quản được tiền, bạn quản được cuộc sống.",
  "Đừng chạy theo xa hoa — hãy tìm sự đủ đầy.",
  "Giảm tiêu dùng, tăng hạnh phúc.",
  "Hạnh phúc đến từ những gì bạn không cần mua.",
  "Sống đơn giản là cách làm giàu nhanh nhất.",
  "Đừng để đồng tiền cướp mất những phút giây bình yên.",
  "Mỗi lần kiềm chế ham muốn, bạn đang mua thêm tự do.",
  "Sự giàu có thật là được ngủ ngon mỗi tối.",
  "Biết đủ là biết giàu.",
  "Tiết kiệm là thói quen, không phải hành động một lần.",
  "Ngày nào còn chi tiêu khôn ngoan, ngày đó bạn vẫn tiến lên.",
  "Từng bước nhỏ tạo nên thành tựu lớn.",
  "Một năm sau, bạn sẽ biết ơn mình vì đã bắt đầu hôm nay.",
  "Không ai thành công trong đêm, họ chỉ bền bỉ mỗi ngày.",
  "Đừng so sánh túi tiền, hãy so sánh thói quen.",
  "Mỗi đồng tiết kiệm là một viên gạch xây ước mơ.",
  "Bạn không cần hoàn hảo, chỉ cần kiên trì.",
  "Hôm nay tiết kiệm, mai sau tự hào.",
  "Hãy để kỷ luật làm việc cho bạn, thay vì hối tiếc.",
];