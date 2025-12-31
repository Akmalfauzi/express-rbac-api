import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Role } from '../models'; // Ensure index.ts exports these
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

    // Map to string names
    const roles = user.Roles ? user.Roles.map(r => r.name) : [];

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
  const { roleName } = req.body;

  if (!req.user) {
    ApiResponse.error(res, 'Unauthorized', 401);
    return;
  }

  if (!req.user.roles.includes(roleName)) {
    ApiResponse.error(res, 'User does not have access to this role', 403);
    return;
  }

  const payload: UserPayload = {
    id: req.user.id,
    username: req.user.username,
    roles: req.user.roles,
    activeRole: roleName
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn: '1h' });

  ApiResponse.success(res, { token, activeRole: roleName }, 'Role selected successfully');
};
