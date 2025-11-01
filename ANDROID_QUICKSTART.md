# ⚡ ANDROID QUICK START

## 🚀 CHẠY NGAY (3 BƯỚC)

### **Bước 1: Sync Code**
```bash
npm run android:sync
```

### **Bước 2: Mở Android Studio**
```bash
npm run android:open
```

### **Bước 3: Click Run ▶️**
- Chọn emulator (hoặc thiết bị)
- Click nút ▶️ Run
- Chờ app cài đặt và mở

---

## 📱 YÊU CẦU

✅ **Đã cài:**
- Android Studio
- Java JDK 11+
- Android Emulator (AVD)

✅ **Environment Variables:**
```
ANDROID_HOME = C:\Users\[YourUsername]\AppData\Local\Android\Sdk
JAVA_HOME = C:\Program Files\Android\Android Studio\jbr
```

---

## 🔄 CẬP NHẬT CODE

Sau khi sửa code React:

```bash
npm run android:sync
```

Sau đó **Refresh** app trong emulator (swipe down).

---

## 📦 BUILD APK

**Debug APK (test):**
- Android Studio → Build → Build APK(s)
- File: `android/app/build/outputs/apk/debug/app-debug.apk`

**Release APK (production):**
- Android Studio → Build → Generate Signed Bundle / APK
- Cần tạo keystore (xem BUILD_ANDROID.md)

---

## 🐛 LỖI THƯỜNG GẶP

### **"No connected devices"**
→ Mở emulator trong Android Studio

### **"ANDROID_HOME not set"**
→ Set environment variable (xem BUILD_ANDROID.md)

### **Màn hình trắng**
→ Run `npm run android:sync` lại

---

**📚 Chi tiết đầy đủ:** Xem file `BUILD_ANDROID.md`


