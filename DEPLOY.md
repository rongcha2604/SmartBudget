# 🚀 Hướng Dẫn Deploy lên Vercel qua GitHub

## 📋 Yêu Cầu

- Tài khoản GitHub
- Tài khoản Vercel (đăng ký miễn phí tại [vercel.com](https://vercel.com))
- Code đã được commit và push lên GitHub

---

## 📝 Bước 1: Chuẩn Bị GitHub Repository

### 1.1. Tạo Repository mới trên GitHub (nếu chưa có)

1. Vào [GitHub](https://github.com) → Click **"New repository"**
2. Điền thông tin:
   - **Repository name**: `quan-ly-thu-chi-ai` (hoặc tên bạn muốn)
   - **Visibility**: Public hoặc Private (tùy bạn)
   - ✅ **KHÔNG** tích "Initialize with README" (vì code đã có rồi)
3. Click **"Create repository"**

### 1.2. Push Code lên GitHub

Mở terminal trong thư mục project và chạy:

```bash
# Kiểm tra Git đã được init chưa
git status

# Nếu chưa init, chạy:
git init
git add .
git commit -m "Initial commit: React app quản lý thu chi"

# Thêm remote GitHub (thay YOUR_USERNAME và YOUR_REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push code lên GitHub
git branch -M main
git push -u origin main
```

**Lưu ý:** Thay `YOUR_USERNAME` và `YOUR_REPO_NAME` bằng thông tin repo của bạn.

---

## 🌐 Bước 2: Deploy lên Vercel

### 2.1. Đăng Nhập Vercel

1. Vào [vercel.com](https://vercel.com)
2. Click **"Sign Up"** → Chọn **"Continue with GitHub"**
3. Authorize Vercel truy cập GitHub của bạn

### 2.2. Import Project từ GitHub

1. Trong Vercel Dashboard, click **"Add New..."** → **"Project"**
2. Tìm và chọn repository vừa push lên GitHub
3. Click **"Import"**

### 2.3. Configure Project

Vercel sẽ tự động detect cấu hình:

- **Framework Preset**: Vite ✅
- **Build Command**: `npm run build` ✅
- **Output Directory**: `dist` ✅
- **Install Command**: `npm install` ✅

**Không cần thay đổi gì**, chỉ cần click **"Deploy"**!

### 2.4. Chờ Deploy

- Vercel sẽ build và deploy tự động (mất khoảng 1-2 phút)
- Bạn có thể xem logs trong quá trình deploy
- Sau khi xong, bạn sẽ nhận được URL: `https://your-project.vercel.app`

---

## ⚙️ Bước 3: Config Environment Variables (Nếu Cần)

Nếu bạn sử dụng Google Drive sync, cần config env var:

### 3.1. Vào Project Settings

1. Trong Vercel Dashboard → Chọn project vừa deploy
2. Vào tab **"Settings"** → **"Environment Variables"**

### 3.2. Thêm Environment Variable

Click **"Add New"** và thêm:

- **Name**: `VITE_GOOGLE_CLIENT_ID`
- **Value**: [Google Client ID của bạn]
- **Environment**: Production, Preview, Development (chọn tất cả)

Click **"Save"**

### 3.3. Redeploy để Apply Changes

1. Vào tab **"Deployments"**
2. Click **"..."** ở deployment mới nhất → **"Redeploy"**
3. Chọn **"Use existing Build Cache"** → Click **"Redeploy"**

---

## 🔄 Bước 4: Auto-Deploy Setup

Vercel đã tự động setup auto-deploy khi bạn push code lên GitHub:

- ✅ **Push lên `main` branch** → Auto-deploy Production
- ✅ **Tạo Pull Request** → Auto-deploy Preview
- ✅ **Merge PR** → Auto-deploy Production

**Không cần config thêm gì!** 🎉

---

## 📱 Bước 5: Custom Domain (Tùy Chọn)

Nếu muốn dùng domain riêng:

1. Vào **"Settings"** → **"Domains"**
2. Nhập domain của bạn (ví dụ: `quanlythuchi.com`)
3. Follow hướng dẫn để config DNS

---

## 🐛 Troubleshooting

### Build Failed?

**Lỗi:** `Build failed` hoặc `Command failed`

**Giải pháp:**
1. Check logs trong Vercel Dashboard
2. Thử build local: `npm run build`
3. Check xem `package.json` có đúng dependencies không
4. Đảm bảo Node.js version phù hợp (Vercel dùng Node 18+)

### Environment Variables Không Hoạt Động?

**Lỗi:** `process.env.VITE_GOOGLE_CLIENT_ID is undefined`

**Giải pháp:**
1. Đảm bảo env var name bắt đầu bằng `VITE_` (cho Vite)
2. Redeploy sau khi thêm env var
3. Check xem env var đã được chọn đúng environments chưa

### Routing Không Hoạt Động (404 khi refresh)?

**Lỗi:** Refresh trang bị 404

**Giải pháp:**
- File `vercel.json` đã được tạo với rewrite rules
- Nếu vẫn lỗi, check xem `vercel.json` có trong repo chưa

### App Không Load được?

**Lỗi:** Blank page hoặc white screen

**Giải pháp:**
1. Check Console trong browser (F12)
2. Kiểm tra network requests có failed không
3. Check xem build output có đúng không (`dist/` folder)

---

## ✅ Checklist Sau Khi Deploy

- [ ] App đã chạy trên Vercel URL
- [ ] Tất cả routes hoạt động (nếu có React Router)
- [ ] LocalStorage hoạt động (data được lưu)
- [ ] Google Drive sync hoạt động (nếu đã config)
- [ ] Auto-deploy khi push code hoạt động
- [ ] Preview deployments cho PR hoạt động

---

## 📚 Tài Liệu Tham Khảo

- [Vercel Documentation](https://vercel.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Vercel + GitHub Integration](https://vercel.com/docs/concepts/git)

---

## 🎉 Xong Rồi!

Bây giờ bạn có thể:
- ✅ Push code lên GitHub → Auto-deploy
- ✅ Share URL với bạn bè
- ✅ Monitor deployments trong Vercel Dashboard
- ✅ Rollback về version cũ nếu cần

**Chúc bạn deploy thành công!** 🚀

