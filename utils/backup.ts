import { Transaction, Budget, CategoryItem } from '../types';

export interface BackupData {
  version: string;
  exportDate: string;
  transactions: Transaction[];
  budgets: Budget[];
  categories: CategoryItem[];
}

const BACKUP_FILE_NAME = 'sothuchi-backup.json';
const BACKUP_FILE_HANDLE_KEY = 'backupFileHandle';
const LAST_BACKUP_DATE_KEY = 'lastBackupDate';
const AUTO_BACKUP_INTERVAL_DAYS = 7;

// Check if File System Access API is supported
const isFileSystemAccessSupported = (): boolean => {
  return 'showSaveFilePicker' in window && 'FileSystemFileHandle' in window;
};

// Save file handle to IndexedDB (fallback: localStorage as JSON string)
const saveFileHandle = async (fileHandle: FileSystemFileHandle): Promise<void> => {
  try {
    // Try IndexedDB first (better for storing FileSystemFileHandle)
    if ('indexedDB' in window) {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('SoThuChiBackup', 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains('fileHandles')) {
            db.createObjectStore('fileHandles');
          }
        };
      });

      return new Promise((resolve, reject) => {
        const transaction = db.transaction('fileHandles', 'readwrite');
        const store = transaction.objectStore('fileHandles');
        const request = store.put(fileHandle, 'backup');
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    }
  } catch (error) {
    console.warn('Failed to save file handle to IndexedDB:', error);
  }

  // Fallback: Save minimal info to localStorage (will need to re-prompt user)
  localStorage.setItem(BACKUP_FILE_HANDLE_KEY, JSON.stringify({
    name: fileHandle.name,
    kind: fileHandle.kind,
  }));
};

// Load file handle from IndexedDB
const loadFileHandle = async (): Promise<FileSystemFileHandle | null> => {
  try {
    if ('indexedDB' in window) {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('SoThuChiBackup', 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains('fileHandles')) {
            db.createObjectStore('fileHandles');
          }
        };
      });

      return new Promise((resolve) => {
        const transaction = db.transaction('fileHandles', 'readonly');
        const store = transaction.objectStore('fileHandles');
        const request = store.get('backup');
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => resolve(null);
      });
    }
  } catch (error) {
    console.warn('Failed to load file handle from IndexedDB:', error);
  }
  return null;
};

// Save backup data to file using File System Access API
export const saveBackupToFile = async (
  transactions: Transaction[],
  budgets: Budget[],
  categories: CategoryItem[]
): Promise<{ success: boolean; message: string; fileHandle?: FileSystemFileHandle }> => {
  const backupData: BackupData = {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    transactions,
    budgets,
    categories,
  };

  const dataStr = JSON.stringify(backupData, null, 2);

  // Try to use existing file handle first
  let fileHandle = await loadFileHandle();

  // If no file handle, prompt user to select file
  if (!fileHandle) {
    if (!isFileSystemAccessSupported()) {
      // Fallback to download
      const result = exportBackup(transactions, budgets, categories);
      return { ...result, fileHandle: undefined };
    }

    try {
      fileHandle = await window.showSaveFilePicker({
        suggestedName: BACKUP_FILE_NAME,
        types: [{
          description: 'JSON Backup File',
          accept: { 'application/json': ['.json'] },
        }],
      });
    } catch (error: any) {
      // User cancelled
      if (error.name === 'AbortError') {
        return { success: false, message: 'Đã hủy chọn file' };
      }
      return { success: false, message: `Lỗi chọn file: ${error.message}` };
    }

    // Save file handle for next time
    await saveFileHandle(fileHandle);
  }

  try {
    // Check if we still have permission
    const writable = await fileHandle.createWritable();
    await writable.write(dataStr);
    await writable.close();

    // Update last backup date
    localStorage.setItem(LAST_BACKUP_DATE_KEY, new Date().toISOString());

    return {
      success: true,
      message: `Đã sao lưu thành công vào: ${fileHandle.name}`,
      fileHandle,
    };
  } catch (error: any) {
    // Permission might be revoked, try to get new file handle
    if (error.name === 'NotAllowedError' || error.name === 'NotFoundError') {
      // Clear saved handle and prompt again
      try {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open('SoThuChiBackup', 1);
          request.onerror = () => reject(request.error);
          request.onsuccess = () => resolve(request.result);
        });
        const transaction = db.transaction('fileHandles', 'readwrite');
        const store = transaction.objectStore('fileHandles');
        store.delete('backup');
      } catch {}

      // Prompt user to select file again
      try {
        fileHandle = await window.showSaveFilePicker({
          suggestedName: BACKUP_FILE_NAME,
          types: [{
            description: 'JSON Backup File',
            accept: { 'application/json': ['.json'] },
          }],
        });
        await saveFileHandle(fileHandle);

        const writable = await fileHandle.createWritable();
        await writable.write(dataStr);
        await writable.close();

        localStorage.setItem(LAST_BACKUP_DATE_KEY, new Date().toISOString());

        return {
          success: true,
          message: `Đã sao lưu thành công vào: ${fileHandle.name}`,
          fileHandle,
        };
      } catch (retryError: any) {
        return { success: false, message: `Lỗi sao lưu: ${retryError.message}` };
      }
    }

    return { success: false, message: `Lỗi sao lưu: ${error.message}` };
  }
};

// Fallback: Download backup file (for browsers without File System Access API)
export const exportBackup = (
  transactions: Transaction[],
  budgets: Budget[],
  categories: CategoryItem[]
): { success: boolean; message: string } => {
  const backupData: BackupData = {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    transactions,
    budgets,
    categories,
  };

  const dataStr = JSON.stringify(backupData, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  link.href = url;
  link.download = BACKUP_FILE_NAME;
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  // Update last backup date
  localStorage.setItem(LAST_BACKUP_DATE_KEY, new Date().toISOString());

  return { success: true, message: 'Đã tải xuống file backup' };
};

export const validateBackupData = (data: any): data is BackupData => {
  if (!data || typeof data !== 'object') return false;
  
  if (!data.version || typeof data.version !== 'string') return false;
  if (!data.exportDate || typeof data.exportDate !== 'string') return false;
  
  if (!Array.isArray(data.transactions)) return false;
  if (!Array.isArray(data.budgets)) return false;
  if (!Array.isArray(data.categories)) return false;
  
  // Validate transaction structure
  for (const t of data.transactions) {
    if (!t.id || !t.amount || !t.category || !t.date || !t.type) return false;
  }
  
  // Validate budget structure
  for (const b of data.budgets) {
    if (!b.id || !b.category || !b.limit) return false;
  }
  
  // Validate category structure
  for (const c of data.categories) {
    if (!c.name || !c.icon || !c.type || !c.color) return false;
  }
  
  return true;
};

export const importBackup = (
  file: File,
  onSuccess: (data: BackupData) => void,
  onError: (error: string) => void
): void => {
  const reader = new FileReader();
  
  reader.onload = (e) => {
    try {
      const content = e.target?.result as string;
      const data = JSON.parse(content);
      
      if (!validateBackupData(data)) {
        onError('File backup không hợp lệ hoặc bị hỏng!');
        return;
      }
      
      onSuccess(data);
    } catch (error) {
      onError('Không thể đọc file backup. Vui lòng kiểm tra lại file!');
    }
  };
  
  reader.onerror = () => {
    onError('Lỗi khi đọc file!');
  };
  
  reader.readAsText(file);
};

// Auto backup if > 7 days since last backup
export const autoBackup = async (
  transactions: Transaction[],
  budgets: Budget[],
  categories: CategoryItem[],
  onSuccess?: (message: string) => void,
  onError?: (error: string) => void
): Promise<void> => {
  try {
    // Check if auto backup is enabled and file handle exists
    const lastBackupDate = localStorage.getItem(LAST_BACKUP_DATE_KEY);
    if (!lastBackupDate) {
      // Never backed up, skip
      return;
    }

    // Check if we have a file handle
    const fileHandle = await loadFileHandle();
    if (!fileHandle) {
      // No file handle, skip (user hasn't chosen location yet)
      return;
    }

    // Calculate days since last backup
    const lastBackup = new Date(lastBackupDate);
    const now = new Date();
    const daysDiff = (now.getTime() - lastBackup.getTime()) / (1000 * 60 * 60 * 24);

    if (daysDiff >= AUTO_BACKUP_INTERVAL_DAYS) {
      // Perform auto backup
      const result = await saveBackupToFile(transactions, budgets, categories);
      
      if (result.success) {
        onSuccess?.(`Đã tự động sao lưu (${Math.floor(daysDiff)} ngày)`);
      } else {
        onError?.(result.message);
      }
    }
  } catch (error: any) {
    console.error('Auto backup error:', error);
    onError?.(`Lỗi tự động sao lưu: ${error.message}`);
  }
};

// Restore from saved file handle
export const restoreFromSavedFile = async (
  onSuccess: (data: BackupData) => void,
  onError: (error: string) => void
): Promise<void> => {
  try {
    // Load file handle from IndexedDB
    const fileHandle = await loadFileHandle();
    
    if (!fileHandle) {
      // No file handle saved, need to ask user to select file
      onError('NO_FILE_HANDLE'); // Special error code to indicate fallback needed
      return;
    }

    // Read file from file handle
    const file = await fileHandle.getFile();
    const content = await file.text();
    
    try {
      const data = JSON.parse(content);
      
      if (!validateBackupData(data)) {
        onError('File backup không hợp lệ hoặc bị hỏng!');
        return;
      }
      
      onSuccess(data);
    } catch (parseError) {
      onError('Không thể đọc file backup. Vui lòng kiểm tra lại file!');
    }
  } catch (error: any) {
    // Permission might be revoked or file not found
    if (error.name === 'NotAllowedError' || error.name === 'NotFoundError') {
      // Clear saved handle
      try {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open('SoThuChiBackup', 1);
          request.onerror = () => reject(request.error);
          request.onsuccess = () => resolve(request.result);
        });
        const transaction = db.transaction('fileHandles', 'readwrite');
        const store = transaction.objectStore('fileHandles');
        store.delete('backup');
      } catch {}
      
      onError('NO_FILE_HANDLE'); // Fallback to select file
    } else {
      onError(`Lỗi khi đọc file: ${error.message}`);
    }
  }
};

// Get backup info (last backup date, file location if available)
export const getBackupInfo = async (): Promise<{
  lastBackupDate: string | null;
  hasFileHandle: boolean;
  fileName: string | null;
}> => {
  const lastBackupDate = localStorage.getItem(LAST_BACKUP_DATE_KEY);
  const fileHandle = await loadFileHandle();

  return {
    lastBackupDate,
    hasFileHandle: !!fileHandle,
    fileName: fileHandle ? fileHandle.name : null,
  };
};

