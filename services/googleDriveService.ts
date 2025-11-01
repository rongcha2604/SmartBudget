/* eslint-disable @typescript-eslint/no-explicit-any */
import { gapi } from 'gapi-script';

const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'];
const SCOPES = 'https://www.googleapis.com/auth/drive.file';
const BACKUP_FOLDER_NAME = 'SoThuChiAI_Backups';

interface GoogleDriveConfig {
  clientId: string;
  apiKey?: string;
}

class GoogleDriveService {
  private initialized = false;
  private config: GoogleDriveConfig | null = null;

  /**
   * Initialize Google API client
   */
  async initialize(config: GoogleDriveConfig): Promise<void> {
    if (this.initialized) return;

    this.config = config;

    return new Promise((resolve, reject) => {
      gapi.load('client:auth2', async () => {
        try {
          await gapi.client.init({
            apiKey: config.apiKey,
            clientId: config.clientId,
            discoveryDocs: DISCOVERY_DOCS,
            scope: SCOPES,
          });

          this.initialized = true;
          resolve();
        } catch (error) {
          console.error('Error initializing Google API:', error);
          reject(error);
        }
      });
    });
  }

  /**
   * Check if user is signed in
   */
  isSignedIn(): boolean {
    if (!this.initialized) return false;
    return gapi.auth2.getAuthInstance()?.isSignedIn.get() || false;
  }

  /**
   * Get current user email
   */
  getUserEmail(): string | null {
    if (!this.isSignedIn()) return null;
    const user = gapi.auth2.getAuthInstance()?.currentUser.get();
    return user?.getBasicProfile().getEmail() || null;
  }

  /**
   * Sign in to Google
   */
  async signIn(): Promise<void> {
    if (!this.initialized) {
      throw new Error('Google Drive service not initialized');
    }
    await gapi.auth2.getAuthInstance().signIn();
  }

  /**
   * Sign out from Google
   */
  async signOut(): Promise<void> {
    if (!this.initialized) return;
    await gapi.auth2.getAuthInstance().signOut();
  }

  /**
   * Create or get backup folder
   */
  private async getOrCreateBackupFolder(): Promise<string> {
    try {
      // Search for existing folder
      const response = await gapi.client.drive.files.list({
        q: `name='${BACKUP_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        fields: 'files(id, name)',
        spaces: 'drive',
      });

      if (response.result.files && response.result.files.length > 0) {
        return response.result.files[0].id!;
      }

      // Create folder if not exists
      const folderMetadata = {
        name: BACKUP_FOLDER_NAME,
        mimeType: 'application/vnd.google-apps.folder',
      };

      const folder = await gapi.client.drive.files.create({
        resource: folderMetadata,
        fields: 'id',
      } as any);

      return folder.result.id!;
    } catch (error) {
      console.error('Error creating/getting backup folder:', error);
      throw error;
    }
  }

  /**
   * Upload backup to Google Drive
   */
  async uploadBackup(data: any): Promise<string> {
    if (!this.isSignedIn()) {
      throw new Error('Not signed in to Google');
    }

    try {
      const folderId = await this.getOrCreateBackupFolder();
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `backup_${timestamp}.json`;

      const fileContent = JSON.stringify(data, null, 2);
      const file = new Blob([fileContent], { type: 'application/json' });

      const metadata = {
        name: fileName,
        mimeType: 'application/json',
        parents: [folderId],
      };

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', file);

      const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,createdTime', {
        method: 'POST',
        headers: new Headers({ Authorization: `Bearer ${gapi.auth.getToken().access_token}` }),
        body: form,
      });

      const result = await response.json();
      return result.id;
    } catch (error) {
      console.error('Error uploading backup:', error);
      throw error;
    }
  }

  /**
   * List all backups from Google Drive
   */
  async listBackups(): Promise<Array<{ id: string; name: string; createdTime: string }>> {
    if (!this.isSignedIn()) {
      throw new Error('Not signed in to Google');
    }

    try {
      const folderId = await this.getOrCreateBackupFolder();

      const response = await gapi.client.drive.files.list({
        q: `'${folderId}' in parents and mimeType='application/json' and trashed=false`,
        fields: 'files(id, name, createdTime)',
        orderBy: 'createdTime desc',
        pageSize: 20,
      });

      return response.result.files || [];
    } catch (error) {
      console.error('Error listing backups:', error);
      throw error;
    }
  }

  /**
   * Download backup from Google Drive
   */
  async downloadBackup(fileId: string): Promise<any> {
    if (!this.isSignedIn()) {
      throw new Error('Not signed in to Google');
    }

    try {
      const response = await gapi.client.drive.files.get({
        fileId: fileId,
        alt: 'media',
      } as any);

      return JSON.parse(response.body);
    } catch (error) {
      console.error('Error downloading backup:', error);
      throw error;
    }
  }

  /**
   * Delete backup from Google Drive
   */
  async deleteBackup(fileId: string): Promise<void> {
    if (!this.isSignedIn()) {
      throw new Error('Not signed in to Google');
    }

    try {
      await gapi.client.drive.files.delete({
        fileId: fileId,
      });
    } catch (error) {
      console.error('Error deleting backup:', error);
      throw error;
    }
  }

  /**
   * Get latest backup
   */
  async getLatestBackup(): Promise<any | null> {
    const backups = await this.listBackups();
    if (backups.length === 0) return null;

    const latestBackup = backups[0];
    return await this.downloadBackup(latestBackup.id);
  }
}

// Export singleton instance
export const googleDriveService = new GoogleDriveService();

