import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Role } from '../models';
import { UserPayload, AuthenticatedRequest } from '../types/express';


import { ApiResponse } from '../utils/ApiResponse';

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({
      where: { username },
      include: Role
    });

    if (!user) {
      ApiResponse.error(res, 'User not found', 400);
      return;
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      ApiResponse.error(res, 'Invalid password', 400);
      return;
    }

    // Map to string codes using the 'code' field
    const roles = user.Roles ? user.Roles.map(r => r.code) : [];

    const payload: UserPayload = { id: user.id, username: user.username, roles };

    // Auto-select role if only one exists
    let activeRole = undefined;
    if (roles.length === 1) {
      payload.activeRole = roles[0];
      activeRole = roles[0];
    }

    const token = jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn: '1h' });

    ApiResponse.success(res, { token, roles, activeRole }, 'Login successful');
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const selectRole = async (req: AuthenticatedRequest, res: Response) => {
  const { roleCode } = req.body;

  if (!req.user) {
    ApiResponse.error(res, 'Unauthorized', 401);
    return;
  }

  // Check against codes
  if (!req.user.roles.includes(roleCode)) {
    ApiResponse.error(res, 'User does not have access to this role', 403);
    return;
  }

  const payload: UserPayload = {
    id: req.user.id,
    username: req.user.username,
    roles: req.user.roles,
    activeRole: roleCode
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn: '1h' });

  ApiResponse.success(res, { token, activeRole: roleCode }, 'Role selected successfully');
};

export const logout = async (req: Request, res: Response) => {
  ApiResponse.success(res, null, 'Logout successful');
};
