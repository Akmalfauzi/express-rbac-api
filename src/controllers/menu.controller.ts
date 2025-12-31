import { Request, Response } from 'express';
import { Menu, Role } from '../models';
import { AuthenticatedRequest } from '../types/express';
import { ApiResponse } from '../utils/ApiResponse';

interface MenuNode {
  id: number;
  name: string;
  url: string;
  // icon?: string;
  parent_id?: number | null;
  children?: MenuNode[];
  [key: string]: any;
}

function buildHierarchy(menus: Menu[], parentId: number | null = null): MenuNode[] {
  const branch: MenuNode[] = [];
  menus.forEach(menu => {
    if (menu.parent_id === parentId) {
      const children = buildHierarchy(menus, menu.id);
      const menuData: MenuNode = menu.toJSON() as MenuNode;

      if (children.length) {
        menuData.children = children;
      }
      branch.push(menuData);
    }
  });
  return branch;
}

export const getMenus = async (req: AuthenticatedRequest, res: Response) => {
  const roleName = req.user?.activeRole || req.query.role as string;

  if (!roleName) {
    ApiResponse.error(res, 'Active role not found. Please select a role or provide role query param.', 400);
    return;
  }

  if (!req.user?.roles.includes(roleName)) {
    ApiResponse.error(res, 'User does not have this role', 403);
    return;
  }

  try {
    const role = await Role.findOne({ where: { name: roleName } });
    if (!role) {
      ApiResponse.error(res, 'Role not found', 404);
      return;
    }

    const associatedMenus = await role.getMenus();
    const associatedMenuIds = associatedMenus.map(m => m.id);

    const allMenus = await Menu.findAll();
    const allowedMenus = allMenus.filter(m => associatedMenuIds.includes(m.id));

    const menuTree = buildHierarchy(allowedMenus, null);

    ApiResponse.success(res, { menus: menuTree });
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const createMenu = async (req: Request, res: Response) => {
  try {
    const menu = await Menu.create(req.body);
    ApiResponse.success(res, menu, 'Menu created successfully', 201);
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const getMenuById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const menu = await Menu.findByPk(id);
    if (!menu) {
      ApiResponse.error(res, 'Menu not found', 404);
      return;
    }
    ApiResponse.success(res, menu);
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const updateMenu = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const menu = await Menu.findByPk(id);
    if (!menu) {
      ApiResponse.error(res, 'Menu not found', 404);
      return;
    }
    await menu.update(req.body);
    ApiResponse.success(res, menu, 'Menu updated successfully');
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};

export const deleteMenu = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const menu = await Menu.findByPk(id);
    if (!menu) {
      ApiResponse.error(res, 'Menu not found', 404);
      return;
    }
    await menu.destroy();
    ApiResponse.success(res, null, 'Menu deleted successfully');
  } catch (err: any) {
    ApiResponse.error(res, err.message, 500);
  }
};
