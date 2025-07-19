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
  APPROVED = "approved",
  PENDING = "pending",
  BLOCKED = "blocked",
  WAITING = "waiting",
}

export enum ValidFolders {
    PRODUCT = "product",
    CATEGORY = "category",
}

export enum CheckoutStatus {
    ORDERED = "ordered",
    PROCESSING = "processing",
    APPROVED = "approved",
    DELIVERED = "delivered",
    SHIPPED = "shipped",
    COMPLETED = "completed",
    REJECTED = "rejected",
}

export enum PaymentMethod {
    COD = "cash_on_delivery",
    TELEBIRR = "telebrr",
    CHAPA = "chapa"
}

export enum VERSION {
    ONE = '1'
} 

export const FILE_UPLOAD_KEY = 'image';

export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const MAX_FILE_COUNT = 15;
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export const Tmp_Files_Dir = join(process.cwd(),'uploads','tmp')
export const Final_Files_Dir = join(process.cwd(),'uploads')