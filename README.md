# 💰 Smart Budget - Quản Lý Thu Chi Thông Minh

<div align="center">

![Smart Budget Banner](https://img.shields.io/badge/Smart-Budget-8B5CF6?style=for-the-badge&logo=react&logoColor=white)
![Version](https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript)

**App quản lý thu chi cá nhân hiện đại với giao diện đẹp mắt & tính năng đầy đủ**

[Web App](#-run-locally) • [Android App](#-android-app) • [Features](#-tính-năng) • [Tech Stack](#️-tech-stack)

</div>

---

## ✨ Tính năng

### 📊 **Dashboard Chuyên Nghiệp**
- Tổng quan tài chính toàn diện
- Quick stats (hôm nay, tuần này, tháng này)
- So sánh chi tiêu với tháng trước
- Biểu đồ phân bổ chi tiêu
- Giao dịch gần đây

### 💳 **Quản Lý Tài Khoản**
- Đa tài khoản (Tiền mặt, Ngân hàng, E-wallet)
- Chuyển tiền giữa các tài khoản
- Điều chỉnh số dư (bảo vệ bằng admin password)
- Theo dõi balance real-time

### 💸 **Giao Dịch**
- Thêm/Sửa/Xóa giao dịch
- 60+ danh mục chi tiêu (Icon đẹp mắt)
- Tìm kiếm & Filter nâng cao
- Sort theo nhiều tiêu chí

### 🎯 **Ngân Sách & Mục Tiêu**
- Đặt giới hạn chi tiêu theo category
- Theo dõi mục tiêu tiết kiệm
- Cảnh báo khi vượt budget
- Progress tracking

### 📈 **Báo Cáo & Phân Tích**
- Bar Chart (Thu/Chi theo ngày)
- Line Chart (Balance theo thời gian)
- Area Chart (Xu hướng thu chi)
- Pie Chart (Chi tiêu theo category)
- Financial health score
- Savings rate

### 🔐 **Bảo Mật**
- PIN lock app
- Admin password cho chức năng nhạy cảm
- Security questions để khôi phục
- Password hashing

### ☁️ **Đồng Bộ & Backup**
- Google Drive sync (tùy chọn)
- Export/Import JSON
- Export CSV
- Sao lưu thủ công

### 🎨 **Giao Diện**
- Modern & Professional UI
- Dark mode support
- Responsive (Mobile, Tablet, Desktop)
- Smooth animations
- Glassmorphism effects

---

## 🚀 Run Locally

### **Prerequisites:**
- Node.js (v16+)
- npm hoặc yarn

### **Bước 1: Clone & Install**

```bash
# Clone repo
git clone <repo-url>

# Di chuyển vào thư mục
cd QuanLyThuChiAI-New

# Install dependencies
npm install
```

### **Bước 2: Setup Environment (Tùy chọn)**

Tạo file `.env.local` (nếu muốn dùng Google Drive sync):

```bash
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

> 📝 Xem chi tiết setup tại: [`ENV_SETUP_GUIDE.md`](ENV_SETUP_GUIDE.md)

### **Bước 3: Chạy Dev Server**

```bash
npm run dev
```

App sẽ chạy tại: **http://localhost:3000**

### **Bước 4: Build Production**

```bash
npm run build
```

Output: `dist/`

---

## 📱 Android App

App này có thể build thành **Android App** để chạy trên điện thoại/emulator!

### **Quick Start:**

```bash
# Sync code với Android
npm run android:sync

# Mở Android Studio
npm run android:open

# Hoặc chạy trực tiếp
npm run android:run
```

### **📚 Hướng dẫn chi tiết:**

- **Full guide:** [`BUILD_ANDROID.md`](BUILD_ANDROID.md)
- **Quick start:** [`ANDROID_QUICKSTART.md`](ANDROID_QUICKSTART.md)

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Frontend** | React 19 + TypeScript |
| **Build Tool** | Vite 6 |
| **Styling** | TailwindCSS (inline) |
| **Charts** | Recharts |
| **Storage** | localStorage |
| **Mobile** | Capacitor 7 |
| **Export** | jsPDF, xlsx |
| **Cloud** | Google Drive API |

---

## 📂 Project Structure

```
QuanLyThuChiAI-New/
├── android/              # Android native project
├── components/           # React components
│   ├── Dashboard.tsx
│   ├── Accounts.tsx
│   ├── TransactionModal.tsx
│   └── ...
├── hooks/                # Custom hooks
│   └── useLocalStorage.ts
├── services/             # External services
│   └── googleDriveService.ts
├── utils/                # Utilities
├── constants.tsx         # App constants (60+ categories)
├── types.ts              # TypeScript types
├── App.tsx               # Main app
├── capacitor.config.ts   # Capacitor config
└── vite.config.ts        # Vite config
```

---

## 🎯 Key Features Details

### **60+ Danh Mục Thu Chi**

- **Thu nhập:** Lương, Thưởng, Bán hàng, Đầu tư, ...
- **Ăn uống:** Ăn sáng, Ăn trưa, Ăn tối, Cafe, Nhà hàng, ...
- **Di chuyển:** Xăng xe, Gửi xe, Taxi, Xe bus, ...
- **Hóa đơn:** Điện, Nước, Internet, Điện thoại, ...
- **Mua sắm:** Quần áo, Giày dép, Mỹ phẩm, ...
- **Giải trí:** Phim, Du lịch, Thể thao, Game, ...
- **Sức khỏe:** Khám bệnh, Thuốc, Gym, ...
- **Giáo dục:** Học phí, Sách vở, Khóa học, ...
- **Gia đình:** Cho con, Phụ huynh, Quà tặng, ...
- **Khác:** Từ thiện, Bảo hiểm, ...

Mỗi category có **icon riêng** và **màu sắc** phù hợp!

---

## 🔧 Scripts

```bash
# Development
npm run dev              # Start dev server

# Build
npm run build            # Build for production
npm run preview          # Preview production build

# Android
npm run android:sync     # Build & sync với Android
npm run android:open     # Mở Android Studio
npm run android:run      # Build, sync & run trên emulator
```

---

## 📝 Configuration Files

- **`capacitor.config.ts`** - Capacitor configuration
- **`vite.config.ts`** - Vite build configuration
- **`tsconfig.json`** - TypeScript configuration
- **`.env.local`** - Environment variables (not committed)

---

## 🎨 Customization

### **Thay đổi màu chủ đạo:**

Edit file `index.css`:

```css
:root {
  --brand: #8B5CF6;        /* Purple */
  --brand-dark: #7C3AED;
  --brand-light: #A78BFA;
}
```

### **Thêm danh mục mới:**

Edit file `constants.tsx`:

```typescript
{ name: 'Tên danh mục', icon: 'icon_name', type: 'expense', color: '#HEX_COLOR' }
```

---

## 🐛 Troubleshooting

### **Lỗi khi chạy dev:**
```bash
npm install
npm run dev
```

### **Lỗi build:**
```bash
rm -rf node_modules dist
npm install
npm run build
```

### **Android app màn hình trắng:**
```bash
npm run android:sync
```

---

## 📄 License

MIT License - Free to use for personal projects

---

## 🙏 Credits

- **Icons:** Custom SVG icons
- **Charts:** Recharts library
- **UI Inspiration:** Modern FinTech apps
- **Built with:** ❤️ and ☕

---

## 📞 Support

Nếu gặp vấn đề hoặc có câu hỏi, tham khảo:
- [`ENV_SETUP_GUIDE.md`](ENV_SETUP_GUIDE.md) - Setup environment
- [`BUILD_ANDROID.md`](BUILD_ANDROID.md) - Build Android app
- [`ANDROID_QUICKSTART.md`](ANDROID_QUICKSTART.md) - Quick start Android

---

<div align="center">

**⭐ Nếu thấy hữu ích, đừng quên star repo! ⭐**

Made with 💜 by Smart Budget Team

</div>
