import { Request } from 'express';

export interface UserPayload {
  id: number;
  username: string;
  roles: string[];
  activeRole?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: UserPayload;
}
