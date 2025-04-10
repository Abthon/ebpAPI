import { createJwtAuthGuard } from 'src/common/utils/createJwtAuthGuard';


export const UserJwtAuthGuard = createJwtAuthGuard('user-jwt');
export const AdminJwtAuthGuard = createJwtAuthGuard('admin-jwt');
