import { Request, Response } from 'express';
import { Role, Menu } from '../models';
import { ApiResponse } from '../utils/ApiResponse';

export const getRoles = async (req: Request, res: Response) => {
  try {
    const roles = await Role.findAll({
      include: {
        model: Menu,
        attributes: ['id', 'name'],
        through: { attributes: [] }
      }
    });
    ApiResponse.success(res, roles);
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const getRoleById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const role = await Role.findByPk(id, {
      include: {
        model: Menu,
        attributes: ['id', 'name'],
        through: { attributes: [] }
      }
    });

    if (!role) {
      ApiResponse.error(res, 'Role not found', 404);
      return;
    }
    ApiResponse.success(res, role);
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const createRole = async (req: Request, res: Response) => {
  const { name, menuIds, code } = req.body;
  try {
    const existingRole = await Role.findOne({ where: { name } });
    if (existingRole) {
      ApiResponse.error(res, 'Role name already exists', 400);
      return;
    }

    const existingCode = await Role.findOne({ where: { code } });
    if (existingCode) {
      ApiResponse.error(res, 'Role code already exists', 400);
      return;
    }

    const role = await Role.create({ name, code });

    if (menuIds && Array.isArray(menuIds)) {
      const menus = await Menu.findAll({ where: { id: menuIds } });
      if (role.setMenus) {
        await role.setMenus(menus);
      }
    }

    const createdRole = await Role.findByPk(role.id, {
      include: {
        model: Menu,
        attributes: ['id', 'name'],
        through: { attributes: [] }
      }
    });

    ApiResponse.success(res, createdRole, 'Role created successfully', 201);
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const updateRole = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, menuIds, code } = req.body;

  try {
    const role = await Role.findByPk(id);
    if (!role) {
      ApiResponse.error(res, 'Role not found', 404);
      return;
    }

    if (name) {
      // Check if name taken by another role
      const existingRole = await Role.findOne({ where: { name } });
      if (existingRole && existingRole.id !== role.id) {
        ApiResponse.error(res, 'Role name already exists', 400);
        return;
      }
      await role.update({ name });
    }

    if (code) {
      const existingCode = await Role.findOne({ where: { code } });
      if (existingCode && existingCode.id !== role.id) {
        ApiResponse.error(res, 'Role code already exists', 400);
        return;
      }
      await role.update({ code });
    }

    if (menuIds && Array.isArray(menuIds)) {
      const menus = await Menu.findAll({ where: { id: menuIds } });
      if (role.setMenus) {
        await role.setMenus(menus);
      }
    }

    const updatedRole = await Role.findByPk(role.id, {
      include: {
        model: Menu,
        attributes: ['id', 'name'],
        through: { attributes: [] }
      }
    });

    ApiResponse.success(res, updatedRole, 'Role updated successfully');
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const deleteRole = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const role = await Role.findByPk(id);
    if (!role) {
      ApiResponse.error(res, 'Role not found', 404);
      return;
    }

    const userCount = await role.countUsers();
    if (userCount > 0) {
      ApiResponse.error(res, 'Cannot delete role because it is assigned to users', 400);
      return;
    }

    await role.destroy();
    ApiResponse.success(res, null, 'Role deleted successfully');
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};
