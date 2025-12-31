import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, UserPayload } from '../types/express';
import { ApiResponse } from '../utils/ApiResponse';

const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    ApiResponse.error(res, 'Unauthorized', 401);
    return;
  }

  jwt.verify(token, process.env.JWT_SECRET as string, (err, user) => {
    if (err) {
      ApiResponse.error(res, 'Forbidden', 403);
      return;
    }
    req.user = user as UserPayload;
    next();
  });
};

export default authenticateToken;
