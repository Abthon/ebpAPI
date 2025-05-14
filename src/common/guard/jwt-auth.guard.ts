import { createJwtAuthGuard } from 'src/common/utils/createJwtAuthGuard';
import { createOptionalJwtAuthGuard } from '../utils/createOptionalJwtAuthGuard';


export const UserJwtAuthGuard = createJwtAuthGuard('user-jwt');
export const AdminJwtAuthGuard = createJwtAuthGuard('admin-jwt');
export const OptionalJwtAuthGuard = createOptionalJwtAuthGuard('user-jwt');

