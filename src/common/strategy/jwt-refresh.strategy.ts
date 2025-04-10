import { createJwtStrategy } from '../utils/createJwtStrategy';

export const UserJwtRefreshStrategy = createJwtStrategy('user-jwt', 'JWT_REFRESH_TOKEN_SECRET_USER');
export const AdminJwtRefreshStrategy = createJwtStrategy('admin-jwt', 'JWT_REFRESH_TOKEN_SECRET_ADMIN');
