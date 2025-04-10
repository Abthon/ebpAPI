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