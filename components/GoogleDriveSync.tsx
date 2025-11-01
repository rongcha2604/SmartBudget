import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { googleDriveService } from '../services/googleDriveService';
import { BackupData } from '../utils/backup';

interface GoogleDriveSyncProps {
  onRestoreData: (data: BackupData) => void;
  getCurrentData: () => BackupData;
  onShowToast: (message: string, type: 'success' | 'warning' | 'danger' | 'info') => void;
}

export const GoogleDriveSync: React.FC<GoogleDriveSyncProps> = ({
  onRestoreData,
  getCurrentData,
  onShowToast,
}) => {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [backups, setBackups] = useState<Array<{ id: string; name: string; createdTime: string }>>([]);
  const [showBackupsList, setShowBackupsList] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(localStorage.getItem('lastGDriveSync'));

  useEffect(() => {
    checkSignInStatus();
  }, []);

  const checkSignInStatus = () => {
    const signedIn = googleDriveService.isSignedIn();
    setIsSignedIn(signedIn);
    if (signedIn) {
      setUserEmail(googleDriveService.getUserEmail());
    }
  };

  const handleSignIn = async () => {
    setIsLoading(true);
    try {
      await googleDriveService.signIn();
      checkSignInStatus();
      onShowToast('✅ Đã kết nối với Google Drive!', 'success');
    } catch (error: any) {
      console.error('Sign in error:', error);
      onShowToast(`❌ Lỗi đăng nhập: ${error.message}`, 'danger');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      await googleDriveService.signOut();
      setIsSignedIn(false);
      setUserEmail(null);
      setBackups([]);
      onShowToast('Đã ngắt kết nối Google Drive', 'info');
    } catch (error: any) {
      console.error('Sign out error:', error);
      onShowToast(`❌ Lỗi đăng xuất: ${error.message}`, 'danger');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackupNow = async () => {
    if (!isSignedIn) {
      onShowToast('⚠️ Vui lòng đăng nhập Google trước!', 'warning');
      return;
    }

    setIsLoading(true);
    try {
      const data = getCurrentData();
      await googleDriveService.uploadBackup(data);
      const now = new Date().toLocaleString('vi-VN');
      setLastSyncTime(now);
      localStorage.setItem('lastGDriveSync', now);
      onShowToast('✅ Đã sao lưu lên Google Drive!', 'success');
    } catch (error: any) {
      console.error('Backup error:', error);
      onShowToast(`❌ Lỗi sao lưu: ${error.message}`, 'danger');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewBackups = async () => {
    if (!isSignedIn) {
      onShowToast('⚠️ Vui lòng đăng nhập Google trước!', 'warning');
      return;
    }

    setIsLoading(true);
    try {
      const backupsList = await googleDriveService.listBackups();
      setBackups(backupsList);
      setShowBackupsList(true);
    } catch (error: any) {
      console.error('List backups error:', error);
      onShowToast(`❌ Lỗi tải danh sách: ${error.message}`, 'danger');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestoreBackup = async (fileId: string, fileName: string) => {
    if (confirm(`Khôi phục dữ liệu từ "${fileName}"?\n\nDữ liệu hiện tại sẽ bị ghi đè!`)) {
      setIsLoading(true);
      try {
        const data = await googleDriveService.downloadBackup(fileId);
        onRestoreData(data);
        setShowBackupsList(false);
        onShowToast('✅ Đã khôi phục dữ liệu từ Google Drive!', 'success');
      } catch (error: any) {
        console.error('Restore error:', error);
        onShowToast(`❌ Lỗi khôi phục: ${error.message}`, 'danger');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleDeleteBackup = async (fileId: string, fileName: string) => {
    if (confirm(`Xóa backup "${fileName}"?`)) {
      setIsLoading(true);
      try {
        await googleDriveService.deleteBackup(fileId);
        setBackups(backups.filter(b => b.id !== fileId));
        onShowToast('✅ Đã xóa backup!', 'success');
      } catch (error: any) {
        console.error('Delete error:', error);
        onShowToast(`❌ Lỗi xóa: ${error.message}`, 'danger');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className={`p-4 rounded-xl border-2 ${isSignedIn ? 'bg-success/10 border-success/30' : 'bg-base-200 dark:bg-gray-700 border-base-300 dark:border-gray-600'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isSignedIn ? 'bg-success' : 'bg-base-300 dark:bg-gray-600'}`}>
              <Icon name="cloud" className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="font-semibold">{isSignedIn ? 'Đã kết nối' : 'Chưa kết nối'}</p>
              <p className="text-sm text-text-secondary dark:text-gray-400">
                {isSignedIn ? userEmail : 'Kết nối với Google Drive để đồng bộ'}
              </p>
            </div>
          </div>
          {isSignedIn ? (
            <button
              onClick={handleSignOut}
              disabled={isLoading}
              className="px-4 py-2 border border-base-300 dark:border-gray-600 rounded-lg hover:bg-base-200 dark:hover:bg-gray-700 transition-colors text-sm"
            >
              Ngắt kết nối
            </button>
          ) : (
            <button
              onClick={handleSignIn}
              disabled={isLoading}
              className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors text-sm font-medium"
            >
              Kết nối Google
            </button>
          )}
        </div>
      </div>

      {/* Sync Actions */}
      {isSignedIn && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleBackupNow}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50"
          >
            <Icon name="cloud" className="w-5 h-5" />
            <span className="font-medium">Sao lưu ngay</span>
          </button>

          <button
            onClick={handleViewBackups}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all disabled:opacity-50"
          >
            <Icon name="download" className="w-5 h-5" />
            <span className="font-medium">Xem bản sao lưu</span>
          </button>
        </div>
      )}

      {/* Last Sync */}
      {isSignedIn && lastSyncTime && (
        <div className="text-xs text-text-secondary dark:text-gray-400 text-center">
          Lần sao lưu cuối: {lastSyncTime}
        </div>
      )}

      {/* Backups List Modal */}
      {showBackupsList && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[999] p-4">
          <div className="bg-base-100 dark:bg-gray-800 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">📂 Bản sao lưu trên Drive</h3>
              <button onClick={() => setShowBackupsList(false)} className="p-2 hover:bg-base-200 dark:hover:bg-gray-700 rounded-full">
                <Icon name="close" className="w-6 h-6" />
              </button>
            </div>

            {backups.length === 0 ? (
              <p className="text-center text-text-secondary dark:text-gray-400 py-8">
                Chưa có bản sao lưu nào
              </p>
            ) : (
              <div className="space-y-2">
                {backups.map((backup) => (
                  <div
                    key={backup.id}
                    className="flex items-center justify-between p-3 bg-base-200 dark:bg-gray-700 rounded-lg hover:bg-base-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{backup.name}</p>
                      <p className="text-xs text-text-secondary dark:text-gray-400">
                        {new Date(backup.createdTime).toLocaleString('vi-VN')}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRestoreBackup(backup.id, backup.name)}
                        className="px-3 py-1 bg-success text-white rounded-lg hover:bg-success/80 transition-colors text-sm"
                      >
                        Khôi phục
                      </button>
                      <button
                        onClick={() => handleDeleteBackup(backup.id, backup.name)}
                        className="px-3 py-1 bg-danger text-white rounded-lg hover:bg-danger/80 transition-colors text-sm"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[1000]">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl">
            <div className="animate-spin w-8 h-8 border-4 border-brand border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-3 text-sm font-medium">Đang xử lý...</p>
          </div>
        </div>
      )}
    </div>
  );
};

