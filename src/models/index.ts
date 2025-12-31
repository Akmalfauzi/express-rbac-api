import User from './User';
import Role from './Role';
import Menu from './Menu';

// User <-> Role
User.belongsToMany(Role, { through: 'UserRoles' });
Role.belongsToMany(User, { through: 'UserRoles' });

// Role <-> Menu
Role.belongsToMany(Menu, { through: 'RoleMenus' });
Menu.belongsToMany(Role, { through: 'RoleMenus' });

// Menu Hierarchy
Menu.hasMany(Menu, { as: 'children', foreignKey: 'parent_id' });
Menu.belongsTo(Menu, { as: 'parent', foreignKey: 'parent_id' });

export { User, Role, Menu };
