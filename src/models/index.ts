import User from './User';
import Role from './Role';
import Menu from './Menu';

// User <-> Role
User.belongsToMany(Role, { through: 'user_roles', foreignKey: 'user_id', otherKey: 'role_id' });
Role.belongsToMany(User, { through: 'user_roles', foreignKey: 'role_id', otherKey: 'user_id' });

// Role <-> Menu
Role.belongsToMany(Menu, { through: 'role_menus', foreignKey: 'role_id', otherKey: 'menu_id' });
Menu.belongsToMany(Role, { through: 'role_menus', foreignKey: 'menu_id', otherKey: 'role_id' });

// Menu Hierarchy
Menu.hasMany(Menu, { as: 'children', foreignKey: 'parent_id' });
Menu.belongsTo(Menu, { as: 'parent', foreignKey: 'parent_id' });

export { User, Role, Menu };
