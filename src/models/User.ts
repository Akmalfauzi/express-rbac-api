import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional, NonAttribute, Association } from 'sequelize';
import sequelize from '../config/database';
import type Role from './Role';

class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare username: string;
  declare name: CreationOptional<string>;
  declare password: string;
  declare email: CreationOptional<string>;

  // Associations
  declare Roles?: NonAttribute<Role[]>; // Note this optional property
  declare static associations: {
    Roles: Association<User, Role>;
  };

  // Mixins for ManyToMany
  declare addRole: (role: Role | Role[] | number | number[]) => Promise<unknown>;
  declare getRoles: () => Promise<Role[]>;
  declare setRoles: (roles: Role[] | number[]) => Promise<unknown>;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'users',
  }
);

export default User;
