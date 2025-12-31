import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional, NonAttribute, Association } from 'sequelize';
import sequelize from '../config/database';
import type Menu from './Menu';

class Role extends Model<InferAttributes<Role>, InferCreationAttributes<Role>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare code: string;

  declare Menus?: NonAttribute<Menu[]>;

  // Mixins
  declare addMenu: (menu: Menu | Menu[] | number | number[]) => Promise<unknown>;
  declare getMenus: () => Promise<Menu[]>;
  declare setMenus: (menus: Menu[] | number[]) => Promise<unknown>;
  declare countUsers: () => Promise<number>;
}

Role.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'roles',
  }
);

export default Role;
