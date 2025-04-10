import { createJwtAuthGuard } from "../utils/createJwtAuthGuard";

export const UserJwtRefreshAuthGuard = createJwtAuthGuard('user-jwt-refresh');
export const AdminJwtRefreshAuthGuard = createJwtAuthGuard('admin-jwt-refresh');
