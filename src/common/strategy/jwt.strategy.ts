import { createJwtStrategy } from '../utils/createJwtStrategy';

export const UserJwtStrategy = createJwtStrategy('user-jwt', 'JWT_ACCESS_TOKEN_SECRET_USER');
export const AdminJwtStrategy = createJwtStrategy('admin-jwt', 'JWT_ACCESS_TOKEN_SECRET_ADMIN');
