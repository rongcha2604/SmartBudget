
import React, { useRef, useState, useEffect } from 'react';
import { Transaction, Budget, CategoryItem, Currency } from '../types';
import { Icon } from './Icon';
import { saveBackupToFile, importBackup, BackupData, getBackupInfo, restoreFromSavedFile } from '../utils/backup';

interface SettingsProps {
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
  transactions: Transaction[];
  budgets: Budget[];
  categories: CategoryItem[];
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  appPIN: string | null;
  onEnablePIN: () => void;
  onDisablePIN: () => void;
  hasAdminPassword: boolean;
  onSetupAdmin: () => void;
  onForgotPassword: () => void;
  onResetAllData: () => void;
  onRestoreData: (data: BackupData) => void;
  onShowToast: (message: string, type: 'success' | 'warning' | 'danger' | 'info') => void;
}

const Settings: React.FC<SettingsProps> = ({ isDarkMode, setIsDarkMode, transactions, budgets, categories, currency, setCurrency, appPIN, onEnablePIN, onDisablePIN, hasAdminPassword, onSetupAdmin, onForgotPassword, onResetAllData, onRestoreData, onShowToast }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupInfo, setBackupInfo] = useState<{ lastBackupDate: string | null; hasFileHandle: boolean; fileName: string | null } | null>(null);

  // Load backup info on mount
  useEffect(() => {
    const loadBackupInfo = async () => {
      const info = await getBackupInfo();
      setBackupInfo(info);
    };
    loadBackupInfo();
  }, []);


  const handleExportBackup = async () => {
    setIsBackingUp(true);
    try {
      const result = await saveBackupToFile(transactions, budgets, categories);
      if (result.success) {
        onShowToast(result.message, 'success');
        // Reload backup info
        const info = await getBackupInfo();
        setBackupInfo(info);
      } else {
        onShowToast(result.message, 'danger');
      }
    } catch (error: any) {
      onShowToast(`Lỗi khi sao lưu: ${error.message}`, 'danger');
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleImportClick = async () => {
    setIsRestoring(true);
    
    // Try to restore from saved file first
    restoreFromSavedFile(
      (data) => {
        // Show confirmation dialog
        const message = `Bạn có chắc muốn khôi phục dữ liệu từ file đã lưu?\n\n` +
          `Transactions: ${data.transactions.length}\n` +
          `Budgets: ${data.budgets.length}\n` +
          `Categories: ${data.categories.length}\n\n` +
          `Dữ liệu hiện tại sẽ được GHI ĐÈ!`;
        
        if (window.confirm(message)) {
          onRestoreData(data);
          onShowToast('Khôi phục dữ liệu thành công!', 'success');
          // Reload backup info
          getBackupInfo().then(setBackupInfo);
        }
        setIsRestoring(false);
      },
      (error) => {
        // If no file handle saved, fallback to file picker
        if (error === 'NO_FILE_HANDLE') {
          setIsRestoring(false);
          fileInputRef.current?.click();
        } else {
          onShowToast(error, 'danger');
          setIsRestoring(false);
        }
      }
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsRestoring(true);

    importBackup(
      file,
      (data) => {
        // Show confirmation dialog
        const message = `Bạn có chắc muốn khôi phục dữ liệu?\n\n` +
          `Transactions: ${data.transactions.length}\n` +
          `Budgets: ${data.budgets.length}\n` +
          `Categories: ${data.categories.length}\n\n` +
          `Dữ liệu hiện tại sẽ được GHI ĐÈ!`;
        
        if (window.confirm(message)) {
          onRestoreData(data);
          onShowToast('Khôi phục dữ liệu thành công!', 'success');
        }
        setIsRestoring(false);
      },
      (error) => {
        onShowToast(error, 'danger');
        setIsRestoring(false);
      }
    );

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Cài đặt</h2>
      
      <div className="bg-base-100 dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Icon name={isDarkMode ? 'moon' : 'sun'} className="w-6 h-6 text-secondary" />
            <span className="font-medium">Chế độ tối</span>
          </div>
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${isDarkMode ? 'bg-secondary' : 'bg-base-300'}`}
          >
            <span
              className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>
      </div>

      {/* Sao lưu & Khôi phục */}
      <div className="bg-base-100 dark:bg-gray-800 p-4 rounded-xl shadow-md space-y-3">
        <h3 className="font-semibold text-lg mb-2">💾 Sao lưu & Khôi phục</h3>
        
        <button 
          onClick={handleExportBackup} 
          disabled={isBackingUp}
          className="w-full flex justify-between items-center group p-2 hover:bg-base-200 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
        >
          <div className="flex items-center gap-3">
            <Icon name="download" className="w-6 h-6 text-primary" />
            <div className="flex flex-col items-start">
              <span className="font-medium">{isBackingUp ? 'Đang sao lưu...' : 'Sao lưu'}</span>
              {backupInfo?.hasFileHandle && backupInfo.fileName && (
                <span className="text-xs text-text-secondary dark:text-gray-400">
                  Đã chọn: {backupInfo.fileName}
                </span>
              )}
            </div>
          </div>
          <svg className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <button 
          onClick={handleImportClick} 
          disabled={isRestoring} 
          className="w-full flex justify-between items-center group p-2 hover:bg-base-200 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
        >
          <div className="flex items-center gap-3">
            <Icon name="upload" className="w-6 h-6 text-secondary" />
            <div className="flex flex-col items-start">
              <span className="font-medium">{isRestoring ? 'Đang khôi phục...' : 'Khôi phục'}</span>
              {backupInfo?.lastBackupDate && (
                <span className="text-xs text-text-secondary dark:text-gray-400">
                  Lần sao lưu: {new Date(backupInfo.lastBackupDate).toLocaleDateString('vi-VN')}
                </span>
              )}
            </div>
          </div>
          <svg className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      <div className="bg-base-100 dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <h3 className="font-semibold text-lg mb-3">Tiền tệ</h3>
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value as Currency)}
          className="w-full px-3 py-2 bg-base-200 dark:bg-gray-700 border-transparent rounded-lg"
        >
          <option value="VND">₫ VND - Vietnamese Dong</option>
          <option value="USD">$ USD - US Dollar</option>
          <option value="EUR">€ EUR - Euro</option>
        </select>
        <p className="text-xs text-text-secondary dark:text-gray-400 mt-2">
          Chọn đơn vị tiền tệ hiển thị
        </p>
      </div>

      <div className="bg-base-100 dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <h3 className="font-semibold text-lg mb-3">🔐 Bảo mật & Quyền riêng tư</h3>
        
        {/* PIN Lock */}
        <div className="flex justify-between items-center p-3 hover:bg-base-200 dark:hover:bg-gray-700 rounded-lg transition-colors mb-2">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${appPIN ? 'bg-success/20' : 'bg-base-200 dark:bg-gray-700'}`}>
              <span className="text-2xl">{appPIN ? '🔒' : '🔓'}</span>
            </div>
            <div>
              <p className="font-medium">Mã PIN khóa màn hình</p>
              <p className="text-xs text-text-secondary dark:text-gray-400">
                {appPIN ? '✅ Đang bật - App được bảo vệ' : '⚠️ Đang tắt - Thiết lập để bảo vệ dữ liệu'}
              </p>
            </div>
          </div>
          {appPIN ? (
            <button
              onClick={onDisablePIN}
              className="px-4 py-2 bg-danger/10 text-danger font-medium rounded-lg hover:bg-danger/20 transition-colors text-sm"
            >
              Tắt PIN
            </button>
          ) : (
            <button
              onClick={onEnablePIN}
              className="px-4 py-2 bg-brand text-white font-medium rounded-lg hover:bg-brand-dark transition-colors text-sm"
            >
              Thiết lập
            </button>
          )}
        </div>
      </div>
      
      {/* Admin Password */}
      <div className="bg-base-100 dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <h3 className="font-semibold text-lg mb-3">👑 Quản trị viên</h3>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center p-3 hover:bg-base-200 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${hasAdminPassword ? 'bg-brand/20' : 'bg-base-200 dark:bg-gray-700'}`}>
                <span className="text-2xl">{hasAdminPassword ? '👑' : '🔑'}</span>
              </div>
              <div>
                <p className="font-medium">Mật khẩu Admin</p>
                <p className="text-xs text-text-secondary dark:text-gray-400">
                  {hasAdminPassword ? 'Đã thiết lập - Bảo vệ chức năng nhạy cảm' : 'Chưa thiết lập - Tạo để điều chỉnh số dư'}
                </p>
              </div>
            </div>
            <button
              onClick={onSetupAdmin}
              className={`px-4 py-2 font-medium rounded-lg transition-colors text-sm ${
                hasAdminPassword
                  ? 'bg-base-200 dark:bg-gray-700 hover:bg-base-300 dark:hover:bg-gray-600'
                  : 'bg-brand text-white hover:bg-brand-dark'
              }`}
            >
              {hasAdminPassword ? 'Đổi mật khẩu' : 'Thiết lập'}
            </button>
          </div>

          {hasAdminPassword && (
            <div className="px-3">
              <button
                onClick={onForgotPassword}
                className="text-sm text-brand hover:underline"
              >
                Quên mật khẩu? Khôi phục ngay
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-danger/5 border-2 border-danger/30 p-4 rounded-xl shadow-md">
        <h3 className="font-semibold text-lg mb-3 text-danger">🚨 Vùng nguy hiểm</h3>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center p-3 hover:bg-danger/10 rounded-lg transition-colors">
            <div>
              <p className="font-medium text-danger">Xóa tất cả dữ liệu</p>
              <p className="text-xs text-text-secondary dark:text-gray-400">
                Xóa toàn bộ giao dịch, ngân sách, mục tiêu, tài khoản (cần mật khẩu Admin)
              </p>
            </div>
            <button
              onClick={onResetAllData}
              disabled={!hasAdminPassword}
              className={`px-4 py-2 font-medium rounded-lg transition-colors text-sm ${
                hasAdminPassword
                  ? 'bg-danger text-white hover:bg-danger/80'
                  : 'bg-base-200 dark:bg-gray-700 text-text-secondary cursor-not-allowed'
              }`}
            >
              Xóa hết
            </button>
          </div>
          {!hasAdminPassword && (
            <p className="text-xs text-text-secondary dark:text-gray-500 px-3">
              ℹ️ Cần thiết lập mật khẩu Admin trước
            </p>
          )}
        </div>
      </div>

      <div className="text-center text-text-secondary dark:text-gray-500 pt-8">
          <p className="font-semibold">Sổ Thu Chi v2.1 🎉</p>
          <p className="text-sm">Tạo với ❤️ vì một tương lai tài chính vững vàng.</p>
      </div>

    </div>
  );
};

export default React.memo(Settings);
