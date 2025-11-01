# 📱 HƯỚNG DẪN BUILD ANDROID APP

## ✅ ĐÃ HOÀN TẤT SETUP!

App **Smart Budget** đã được setup để build thành Android app!

---

## 📋 YÊU CẦU TRƯỚC KHI BẮT ĐẦU

### **1. Android Studio**
- Tải và cài đặt: https://developer.android.com/studio
- Version: Android Studio Giraffe trở lên
- Components cần cài:
  - Android SDK
  - Android SDK Platform
  - Android Virtual Device (AVD)

### **2. Java JDK**
- JDK 11 trở lên (đã có sẵn với Android Studio)
- Kiểm tra: `java -version`

### **3. Environment Variables (Windows)**

Thêm vào System Environment Variables:

```
ANDROID_HOME = C:\Users\[YourUsername]\AppData\Local\Android\Sdk
JAVA_HOME = C:\Program Files\Android\Android Studio\jbr
```

Thêm vào PATH:
```
%ANDROID_HOME%\platform-tools
%ANDROID_HOME%\tools
%ANDROID_HOME%\tools\bin
%JAVA_HOME%\bin
```

**Cách thêm:**
1. Windows Search → "Environment Variables"
2. Click "Environment Variables..."
3. Thêm vào "System variables"
4. Restart terminal/PowerShell

---

## 🚀 CÁCH 1: MỞ TRONG ANDROID STUDIO (KHUYẾN NGHỊ)

### **Bước 1: Sync Android Project**

```bash
npm run android:sync
```

Lệnh này sẽ:
- Build web app (`npm run build`)
- Copy files vào Android project
- Sync Gradle dependencies

### **Bước 2: Mở Android Studio**

```bash
npm run android:open
```

HOẶC:
- Mở Android Studio
- File → Open
- Chọn thư mục: `D:\HocTapLTHT\QuanLyThuChiAI-New\android`

### **Bước 3: Chờ Gradle Build**

Android Studio sẽ tự động:
- Download dependencies (lần đầu mất ~10-15 phút)
- Build project
- Hiển thị "Gradle build finished"

### **Bước 4: Tạo/Chạy Emulator**

#### **Tạo AVD (Android Virtual Device):**
1. Android Studio → Tools → Device Manager
2. Click "Create Device"
3. Chọn device (khuyến nghị: **Pixel 5**)
4. Chọn System Image:
   - **API Level 33** (Android 13) - Khuyến nghị
   - HOẶC **API Level 30+** (Android 11+)
5. Click "Finish"

#### **Chạy App:**
1. Chọn device (emulator hoặc thiết bị thật)
2. Click nút **▶️ Run** (hoặc Shift + F10)
3. Chờ app build và chạy

---

## 🚀 CÁCH 2: CHẠY TRỰC TIẾP TỪ TERMINAL

### **Chạy trên Emulator:**

```bash
npm run android:run
```

Lệnh này sẽ:
1. Build web app
2. Sync với Android
3. Tự động mở emulator (nếu chưa mở)
4. Install và run app

---

## 🔄 KHI CÓ THAY ĐỔI CODE

### **Nếu chỉ sửa code React (UI/Logic):**

```bash
npm run android:sync
```

Sau đó:
- Refresh app trong emulator (swipe down → reload)
- HOẶC: Click ▶️ Run lại trong Android Studio

### **Nếu thay đổi config/dependencies:**

```bash
npm run android:sync
```

Sau đó **phải build lại** trong Android Studio.

---

## 📱 THÔNG TIN APP

- **App Name:** Smart Budget
- **Package ID:** com.smartbudget.app
- **Min SDK:** API 22 (Android 5.1)
- **Target SDK:** API 34 (Android 14)

---

## 🎨 TÙY CHỈNH

### **Đổi Icon App:**

1. Tạo icon (512x512px)
2. Vào: https://icon.kitchen/
3. Upload icon → Generate
4. Download Android icon set
5. Copy vào: `android/app/src/main/res/`

### **Đổi Splash Screen:**

Edit file: `capacitor.config.ts`

```typescript
SplashScreen: {
  launchShowDuration: 2000,
  backgroundColor: '#8B5CF6', // Đổi màu
  showSpinner: false
}
```

### **Đổi Tên App:**

Edit file: `android/app/src/main/res/values/strings.xml`

```xml
<string name="app_name">Smart Budget</string>
```

---

## 🐛 TROUBLESHOOTING

### **Lỗi: "ANDROID_HOME not set"**

✅ Fix:
- Set environment variable `ANDROID_HOME` (xem phần trên)
- Restart terminal
- Restart Android Studio

### **Lỗi: "Gradle build failed"**

✅ Fix:
```bash
cd android
gradlew clean
cd ..
npm run android:sync
```

### **Lỗi: "No connected devices"**

✅ Fix:
- Mở Android Studio → Device Manager
- Start emulator
- Chờ emulator boot xong
- Chạy lại `npm run android:run`

### **Lỗi: "Unable to locate SDK"**

✅ Fix:
- Mở Android Studio
- Tools → SDK Manager
- Install missing components
- Restart Android Studio

### **App chạy nhưng màn hình trắng:**

✅ Fix:
```bash
npm run build
npm run android:sync
```

Sau đó run lại trong Android Studio.

### **Lỗi: "Cleartext HTTP traffic not permitted"**

✅ Fix:
- Đã được config sẵn với `androidScheme: 'https'`
- Nếu vẫn lỗi, check `capacitor.config.ts`

---

## 🎯 RECOMMENDED WORKFLOW

### **Development (khi đang code):**

1. Code trên web version: `npm run dev`
2. Test trên browser: http://localhost:3000
3. Khi xong → Build Android: `npm run android:sync`
4. Run trên emulator để test final

### **Build lần đầu:**

```bash
npm run android:sync
npm run android:open
```

Trong Android Studio:
- Chờ Gradle build
- Click ▶️ Run

---

## 📦 BUILD APK (Để cài trên điện thoại thật)

### **Debug APK (for testing):**

Trong Android Studio:
1. Build → Build Bundle(s) / APK(s) → Build APK(s)
2. Chờ build xong
3. APK ở: `android/app/build/outputs/apk/debug/app-debug.apk`

### **Release APK (for production):**

1. **Tạo keystore (lần đầu):**

```bash
cd android
keytool -genkey -v -keystore my-release-key.keystore -alias smartbudget -keyalg RSA -keysize 2048 -validity 10000
```

2. **Config signing trong Android Studio:**
   - Build → Generate Signed Bundle / APK
   - Choose APK
   - Select keystore
   - Build Release

3. **APK ở:**
   ```
   android/app/build/outputs/apk/release/app-release.apk
   ```

---

## 📊 FILE STRUCTURE

```
QuanLyThuChiAI-New/
├── android/                  # Android native project
│   ├── app/
│   │   ├── src/
│   │   │   └── main/
│   │   │       ├── assets/
│   │   │       │   └── public/    # Web files
│   │   │       └── res/           # Android resources
│   │   └── build.gradle
│   └── build.gradle
├── dist/                     # Web build output
├── src/                      # React source
├── capacitor.config.ts       # Capacitor config
└── package.json
```

---

## 🔗 TÀI LIỆU THAM KHẢO

- [Capacitor Docs](https://capacitorjs.com/docs)
- [Android Studio Guide](https://developer.android.com/studio/intro)
- [Capacitor Android](https://capacitorjs.com/docs/android)

---

## ✅ CHECKLIST TRƯỚC KHI CHẠY

- [ ] Android Studio đã cài đặt
- [ ] ANDROID_HOME environment variable đã set
- [ ] JAVA_HOME environment variable đã set
- [ ] AVD (emulator) đã tạo
- [ ] `npm run android:sync` đã chạy thành công
- [ ] Gradle build thành công trong Android Studio
- [ ] Emulator đã start

---

**🎉 HOÀN TẤT! Giờ bạn có thể chạy Smart Budget như một Android app thật!**

Nếu gặp lỗi, tham khảo phần Troubleshooting ở trên hoặc hỏi mình!


