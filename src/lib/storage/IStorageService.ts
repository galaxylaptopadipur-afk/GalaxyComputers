export interface UploadResult {
  storagePath: string;
  publicUrl: string;
  fileSizeBytes: number;
  mimeType: string;
}

export interface IStorageService {
  uploadImage(file: File, folder?: string): Promise<UploadResult>;
  deleteImage(storagePath: string): Promise<boolean>;
  getPublicUrl(storagePath: string): string;
}
