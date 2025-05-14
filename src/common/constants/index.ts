import { join } from "path"

export interface TokenPayload {
    id: string
    status: BaseStatus,
    type: UserTypes
}

export enum UserTypes {
    USER = 'user',
    ADMIN = 'admin',
}

export enum BaseStatus {
    INACTIVE = "inactive",
    PENDING = "pending",
    ACTIVE = "active",
    SUSPENDED = "suspended",
}

export enum Gender {
    MALE = "male",
    FEMALE = "female"
} 

export enum ShopStatus {
  APPROVED = "Approved",
  PENDING = "Pending",
  BLOCKED = "Blocked",
  WAITING = "Waiting",
}

export enum ValidFolders {
    PRODUCT = "product",
    CATEGORY = "category",
}

export enum CheckoutStatus {
    ORDERED = "Ordered",
    PROCESSING = "Processing",
    APPROVED = "Approved",
    DELIVERED = "Delivered",
    SHIPPED = "Shipped",
    COMPLETED = "Completed",
    REJECTED = "Rejected",
}

export const FILE_UPLOAD_KEY = 'image';

export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const MAX_FILE_COUNT = 15;
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export const Tmp_Files_Dir = join(process.cwd(),'uploads','tmp')
export const Final_Files_Dir = join(process.cwd(),'uploads')