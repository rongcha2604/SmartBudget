# Sao lưu giao diện - 01/11/2025 10:04

## Mô tả
Điểm sao lưu giao diện hiện tại của app **Ví Thông Minh**.

## Chi tiết
- **Pastel colors**: Màu pastel nhẹ nhàng cho các cards (bg-*-100, text-*-800)
- **Tên app**: Ví Thông Minh
- **Giao diện**: Dashboard với pastel color scheme, không có glassmorphism
- **Tính năng**: 
  - Đã loại bỏ Google Drive sync
  - Đã loại bỏ Export data (Excel/PDF/CSV/Print)
  - Backup/restore với File System Access API (nhớ vị trí file)
  - Auto backup mỗi 7 ngày
  - PIN lock khi minimize/close app

## Các file được sao lưu
- `App.tsx` - Main component
- `components/` - Tất cả React components (Dashboard, Settings, Accounts, v.v.)
- `hooks/` - Custom hooks (useLocalStorage)
- `utils/` - Utilities (backup, currency, encryption, export)
- `types.ts` - TypeScript type definitions
- `constants.tsx` - App constants (categories, initial data)
- `capacitor.config.ts` - Capacitor configuration
- `vite.config.ts` - Vite build configuration
- `package.json` - Dependencies

## Cách phục hồi
1. Copy các file từ thư mục backup này vào thư mục gốc của project
2. Hoặc restore từ git tag (nếu có): `git checkout backup-ui-current`

## Ghi chú
- Backup này chứa toàn bộ source code của giao diện hiện tại
- Không bao gồm: node_modules, dist, android/build
- Có thể dùng để khôi phục nếu có thay đổi không mong muốn

