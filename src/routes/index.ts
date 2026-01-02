import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import * as menuController from '../controllers/menu.controller';
import * as userController from '../controllers/user.controller';
import * as roleController from '../controllers/role.controller';
import authenticateToken from '../middleware/auth.middleware';
import { authorizeRole } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  safeLoginSchema,
  selectRoleSchema,
  createMenuSchema,
  updateMenuSchema,
  createRoleSchema,
  updateRoleSchema,
  createUserSchema,
  updateUserSchema,
} from '../schemas/validation.schemas';
import { ROLE_ADMIN } from '../constants/roles';

const router = Router();

// Public routes
/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successful login
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       401:
 *         description: Invalid credentials
 */
router.post('/auth/login', validate(safeLoginSchema), authController.login);

/**
 * @swagger
 * /auth/select-role:
 *   post:
 *     summary: Select active role
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roleCode
 *             properties:
 *               roleCode:
 *                 type: string
 *     responses:
 *       200:
 *         description: Role selected successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                     activeRole:
 *                       type: string
 */
router.post('/auth/select-role', authenticateToken, validate(selectRoleSchema), authController.selectRole);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 */
router.post('/auth/logout', authenticateToken, authController.logout);

// Protected routes
// Menu Routes
// Menu Routes
/**
 * @swagger
 * /menus:
 *   get:
 *     summary: Get menu hierarchy for active role
 *     tags: [Menus]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Menu tree
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 menus:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Menu'
 *   post:
 *     summary: Create new menu (Admin only)
 *     tags: [Menus]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Menu'
 *     responses:
 *       201:
 *         description: Menu created
 */
router.get('/menus', authenticateToken, menuController.getMenus);
/**
 * @swagger
 * /menus/{id}:
 *   get:
 *     summary: Get menu by ID
 *     tags: [Menus]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Menu'
 *   put:
 *     summary: Update menu (Admin only)
 *     tags: [Menus]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Menu'
 *     responses:
 *       200:
 *         description: Menu updated
 *   delete:
 *     summary: Delete menu (Admin only)
 *     tags: [Menus]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu deleted
 */
router.get('/menus/:id', authenticateToken, menuController.getMenuById);
// Only Admin can manage Menus
router.post('/menus', authenticateToken, authorizeRole([ROLE_ADMIN]), validate(createMenuSchema), menuController.createMenu);
router.put('/menus/:id', authenticateToken, authorizeRole([ROLE_ADMIN]), validate(updateMenuSchema), menuController.updateMenu);
router.delete('/menus/:id', authenticateToken, authorizeRole([ROLE_ADMIN]), menuController.deleteMenu);

// Role Routes - Admin Only
// Role Routes - Admin Only
/**
 * @swagger
 * /roles:
 *   get:
 *     summary: Get all roles (Admin only)
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of roles
 *   post:
 *     summary: Create new role (Admin only)
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Role'
 *     responses:
 *       201:
 *         description: Role created
 */
router.get('/roles', authenticateToken, authorizeRole([ROLE_ADMIN]), roleController.getRoles);
/**
 * @swagger
 * /roles/{id}:
 *   get:
 *     summary: Get role by ID (Admin only)
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Role details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Role'
 *   put:
 *     summary: Update role (Admin only)
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Role'
 *     responses:
 *       200:
 *         description: Role updated
 *   delete:
 *     summary: Delete role (Admin only)
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Role deleted
 */
router.get('/roles/:id', authenticateToken, authorizeRole([ROLE_ADMIN]), roleController.getRoleById);
router.post('/roles', authenticateToken, authorizeRole([ROLE_ADMIN]), validate(createRoleSchema), roleController.createRole);
router.put('/roles/:id', authenticateToken, authorizeRole([ROLE_ADMIN]), validate(updateRoleSchema), roleController.updateRole);
router.delete('/roles/:id', authenticateToken, authorizeRole([ROLE_ADMIN]), roleController.deleteRole);

// User Routes - Admin Only
// User Routes - Admin Only
/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *   post:
 *     summary: Create new user (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: User created
 */
router.get('/users', authenticateToken, authorizeRole([ROLE_ADMIN]), userController.getUsers);
/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get user by ID (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *   put:
 *     summary: Update user (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: User updated
 *   delete:
 *     summary: Delete user (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User deleted
 */
router.get('/users/:id', authenticateToken, authorizeRole([ROLE_ADMIN]), userController.getUserById);
router.post('/users', authenticateToken, authorizeRole([ROLE_ADMIN]), validate(createUserSchema), userController.createUser);
router.put('/users/:id', authenticateToken, authorizeRole([ROLE_ADMIN]), validate(updateUserSchema), userController.updateUser);
router.delete('/users/:id', authenticateToken, authorizeRole([ROLE_ADMIN]), userController.deleteUser);


export default router;
