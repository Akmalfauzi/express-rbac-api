import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User, Role } from '../models';
import { ApiResponse } from '../utils/ApiResponse';

export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.findAll({
      include: {
        model: Role,
        attributes: ['id', 'name'],
        through: { attributes: [] }
      },
      attributes: { exclude: ['password'] }
    });
    ApiResponse.success(res, users);
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const user = await User.findByPk(id, {
      include: {
        model: Role,
        attributes: ['id', 'name'],
        through: { attributes: [] }
      },
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      ApiResponse.error(res, 'User not found', 404);
      return;
    }
    ApiResponse.success(res, user);
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const createUser = async (req: Request, res: Response) => {
  const { username, password, email, roleIds, name } = req.body;

  try {
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      ApiResponse.error(res, 'Username already exists', 400);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      password: hashedPassword,
      email,
      name
    });

    if (roleIds && Array.isArray(roleIds)) {
      await user.addRole(roleIds);
    }

    // Fetch again to include roles
    const createdUser = await User.findByPk(user.id, {
      include: {
        model: Role,
        attributes: ['id', 'name'],
        through: { attributes: [] }
      },
      attributes: { exclude: ['password'] }
    });

    ApiResponse.success(res, createdUser, 'User created successfully', 201);
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { username, email, password, roleIds, name } = req.body;

  try {
    const user = await User.findByPk(id);
    if (!user) {
      ApiResponse.error(res, 'User not found', 404);
      return;
    }

    const updates: any = {};
    if (username) updates.username = username;
    if (email) updates.email = email;
    if (name) updates.name = name;
    if (password) {
      updates.password = await bcrypt.hash(password, 10);
    }

    await user.update(updates);

    if (roleIds && Array.isArray(roleIds)) {
      const roles = await Role.findAll({ where: { id: roleIds } });
      if (user.setRoles) {
        await user.setRoles(roles);
      }
    }

    const updatedUser = await User.findByPk(user.id, {
      include: {
        model: Role,
        attributes: ['id', 'name'],
        through: { attributes: [] }
      },
      attributes: { exclude: ['password'] }
    });

    ApiResponse.success(res, updatedUser, 'User updated successfully');
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const user = await User.findByPk(id);
    if (!user) {
      ApiResponse.error(res, 'User not found', 404);
      return;
    }
    await user.destroy();
    ApiResponse.success(res, null, 'User deleted successfully');
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};
