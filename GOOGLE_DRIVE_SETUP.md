# 📘 Hướng Dẫn Thiết Lập Google Drive Sync

## 🎯 Mục Đích
Tài liệu này hướng dẫn bạn cách thiết lập tính năng đồng bộ Google Drive cho ứng dụng Sổ Thu Chi AI.

---

## 📋 Các Bước Thiết Lập

### **BƯỚC 1: Tạo Project trên Google Cloud Console**

1. Truy cập: https://console.cloud.google.com/
2. Đăng nhập với tài khoản Google của bạn
3. Click vào menu dropdown ở góc trên bên trái → **"New Project"**
4. Điền thông tin:
   - **Project name:** `SoThuChiAI` (hoặc tên bạn muốn)
   - **Organization:** Để trống (nếu không có)
5. Click **"CREATE"**
6. Đợi vài giây để project được tạo

---

### **BƯỚC 2: Enable Google Drive API**

1. Trong project vừa tạo, vào menu bên trái → **"APIs & Services"** → **"Library"**
2. Tìm kiếm: `Google Drive API`
3. Click vào **"Google Drive API"**
4. Click nút **"ENABLE"**
5. Đợi API được kích hoạt

---

### **BƯỚC 3: Tạo OAuth 2.0 Credentials**

1. Vào **"APIs & Services"** → **"Credentials"**
2. Click **"+ CREATE CREDENTIALS"** → Chọn **"OAuth client ID"**

3. **Configure Consent Screen** (nếu chưa có):
   - Click **"CONFIGURE CONSENT SCREEN"**
   - Chọn **"External"** → Click **"CREATE"**
   - Điền thông tin:
     - **App name:** `Sổ Thu Chi AI`
     - **User support email:** Email của bạn
     - **Developer contact information:** Email của bạn
   - Click **"SAVE AND CONTINUE"**
   - Ở **"Scopes"**: Click **"ADD OR REMOVE SCOPES"**
     - Tìm và thêm: `../auth/drive.file`
     - Click **"UPDATE"** → **"SAVE AND CONTINUE"**
   - Ở **"Test users"**: Click **"+ ADD USERS"**
     - Thêm email Google của bạn
     - Click **"ADD"** → **"SAVE AND CONTINUE"**
   - Click **"BACK TO DASHBOARD"**

4. Quay lại **"Credentials"** → Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**

5. Chọn **Application type:** `Web application`

6. Điền thông tin:
   - **Name:** `Sổ Thu Chi AI Web Client`
   - **Authorized JavaScript origins:**
     - Development: `http://localhost:3000` (hoặc port bạn dùng)
     - Production: `https://yourdomain.com` (nếu có deploy)
   - **Authorized redirect URIs:**
     - Development: `http://localhost:3000`
     - Production: `https://yourdomain.com`

7. Click **"CREATE"**

8. **QUAN TRỌNG:** Copy **Client ID** (dạng: `xxxxx.apps.googleusercontent.com`)

---

### **BƯỚC 4: Cấu Hình Environment Variables**

1. Trong thư mục project, tạo file `.env.local` (nếu chưa có)

2. Thêm dòng sau vào file `.env.local`:
```env
VITE_GOOGLE_CLIENT_ID=your_client_id_here
```

3. Thay `your_client_id_here` bằng **Client ID** bạn vừa copy ở Bước 3.8

4. **Ví dụ:**
```env
VITE_GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
```

5. **LƯU Ý:** 
   - File `.env.local` KHÔNG nên commit lên Git
   - File `.gitignore` đã có sẵn rule để ignore file này

---

### **BƯỚC 5: Restart Development Server**

1. Dừng server đang chạy (Ctrl + C)
2. Chạy lại: 
```bash
npm run dev
```

3. Truy cập: `http://localhost:3000`

---

## ✅ Kiểm Tra Hoạt Động

1. Mở app → Vào **Cài đặt**
2. Kéo xuống phần **"☁️ Đồng bộ Google Drive"**
3. Click nút **"Kết nối Google"**
4. Popup đăng nhập Google sẽ xuất hiện
5. Chọn tài khoản và cho phép quyền truy cập
6. Sau khi đăng nhập thành công:
   - Hiển thị: **"Đã kết nối"** + email của bạn
   - Có 2 nút: **"Sao lưu ngay"** và **"Xem bản sao lưu"**

---

## 🔥 Sử Dụng Tính Năng

### **Sao Lưu Lên Google Drive:**
1. Vào **Cài đặt** → **"☁️ Đồng bộ Google Drive"**
2. Click **"Sao lưu ngay"**
3. Dữ liệu sẽ được upload lên folder `SoThuChiAI_Backups` trên Drive của bạn

### **Khôi Phục Từ Google Drive:**
1. Click **"Xem bản sao lưu"**
2. Chọn file backup muốn khôi phục
3. Click **"Khôi phục"**
4. Confirm → Dữ liệu được restore

### **Xem Trên Google Drive:**
1. Vào: https://drive.google.com
2. Tìm folder: **"SoThuChiAI_Backups"**
3. Các file backup sẽ có tên dạng: `backup_2025-01-28T10-30-45.json`

---

## 🐛 Xử Lý Lỗi

### **Lỗi: "Failed to initialize Google Drive"**
- **Nguyên nhân:** Thiếu `VITE_GOOGLE_CLIENT_ID` trong `.env.local`
- **Giải pháp:** Kiểm tra file `.env.local` đã có Client ID chưa

### **Lỗi: "Origin mismatch" hoặc "Unauthorized"**
- **Nguyên nhân:** URL của app không khớp với "Authorized JavaScript origins"
- **Giải pháp:** 
  1. Vào Google Cloud Console → Credentials
  2. Edit OAuth client ID
  3. Thêm đúng URL app của bạn vào "Authorized JavaScript origins"

### **Lỗi: "Access blocked: This app's request is invalid"**
- **Nguyên nhân:** Consent Screen chưa được cấu hình đúng
- **Giải pháp:** Làm lại BƯỚC 3.3 (Configure Consent Screen)

### **Lỗi: "This app is not verified"**
- **Nguyên nhân:** App đang ở chế độ "Testing"
- **Giải pháp:** 
  - Thêm email của bạn vào "Test users" (BƯỚC 3.3)
  - HOẶC publish app (nếu muốn public)

---

## 🔒 Bảo Mật

- ✅ OAuth 2.0 authentication
- ✅ Client ID public (an toàn, không phải secret key)
- ✅ Chỉ truy cập files do app tạo ra (scope: `drive.file`)
- ✅ Không truy cập toàn bộ Drive của user
- ✅ User có thể thu hồi quyền bất cứ lúc nào

**Thu hồi quyền:**
1. Vào: https://myaccount.google.com/permissions
2. Tìm "Sổ Thu Chi AI"
3. Click **"Remove Access"**

---

## 📞 Hỗ Trợ

Nếu gặp vấn đề, hãy:
1. Check console log (F12 → Console tab)
2. Kiểm tra lại các bước setup
3. Đảm bảo `.env.local` đã được load (restart server)

---

## 📚 Tài Liệu Tham Khảo

- [Google Drive API Documentation](https://developers.google.com/drive/api/guides/about-sdk)
- [OAuth 2.0 for Web Apps](https://developers.google.com/identity/protocols/oauth2/javascript-implicit-flow)
- [Google Cloud Console](https://console.cloud.google.com/)

---

**✅ HOÀN THÀNH!** Giờ bạn có thể đồng bộ dữ liệu với Google Drive! 🎉

