import { z } from 'zod';

// Auth Schemas
export const safeLoginSchema = z.object({
  body: z.object({
    username: z.string().min(1, 'Username is required'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const selectRoleSchema = z.object({
  body: z.object({
    roleName: z.string().min(1, 'Role Name is required'),
  }),
});

// Menu Schemas
export const createMenuSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    url: z.string().min(1, 'URL is required'),
    parent_id: z.number().nullable().optional(),
  }),
});

export const updateMenuSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a number'),
  }),
  body: z.object({
    name: z.string().min(1, 'Name is required').optional(),
    url: z.string().min(1, 'URL is required').optional(),
    parent_id: z.number().nullable().optional(),
  }),
});

// Role Schemas
export const createRoleSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    code: z.string().min(1, 'Code is required'),
  }),
});

export const updateRoleSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a number'),
  }),
  body: z.object({
    name: z.string().min(1, 'Name is required').optional(),
    code: z.string().min(1, 'Code is required').optional(),
  }),
});

// User Schemas
export const createUserSchema = z.object({
  body: z.object({
    username: z.string().min(1, 'Username is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    name: z.string().optional(),
    roleIds: z.array(z.number()).min(1, 'At least one role is required'),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a number'),
  }),
  body: z.object({
    username: z.string().min(1).optional(),
    password: z.string().min(6).optional(),
    name: z.string().optional(),
    roleIds: z.array(z.number()).optional(),
  }),
});
