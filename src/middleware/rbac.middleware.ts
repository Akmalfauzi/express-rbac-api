import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/express';
import { ApiResponse } from '../utils/ApiResponse';

export const authorizeRole = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // 1. Check if user is authenticated
    if (!req.user) {
      ApiResponse.error(res, 'Unauthorized', 401);
      return;
    }

    // 2. Priority: Check Active Role (from Select Role feature)
    const activeRole = req.user.activeRole;
    if (activeRole) {
      if (allowedRoles.includes(activeRole)) {
        next();
        return;
      }
      ApiResponse.error(res, 'Access denied for active role', 403);
      return;
    }

    // 3. Fallback: Check all assigned roles
    const hasRole = req.user.roles.some(role => allowedRoles.includes(role));
    if (hasRole) {
      next();
      return;
    }

    ApiResponse.error(res, 'Forbidden', 403);
  };
};
