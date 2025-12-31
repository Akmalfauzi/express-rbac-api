import sequelize from './config/database';
import { User, Role, Menu } from './models';
import bcrypt from 'bcryptjs';
import { ROLE_ADMIN, ROLE_USER } from './constants/roles';

async function seed() {
  try {
    // Safe sync (creates tables if not exists, alters if changed, does not drop)
    await sequelize.sync({ alter: true });
    console.log('Database synced (alter: true)');

    const adminRole = await Role.create({ name: 'Admin', code: ROLE_ADMIN });
    const userRole = await Role.create({ name: 'User', code: ROLE_USER });
    console.log('Roles created');

    const passwordHash = await bcrypt.hash('password123', 10);
    const adminUser = await User.create({
      username: 'admin',
      password: passwordHash,
      email: 'admin@example.com',
      name: 'Administrator'
    });
    const normalUser = await User.create({
      username: 'user1',
      password: passwordHash,
      email: 'user1@example.com',
      name: 'User One'
    });
    console.log('Users created');

    await adminUser.addRole(adminRole);
    await adminUser.addRole(userRole);
    await normalUser.addRole(userRole);
    console.log('Roles assigned');

    // Menu 1
    const m1 = await Menu.create({ name: 'Menu 1', url: '/menu1' });
    const m1_1 = await Menu.create({ name: 'Menu 1.1', url: '/menu1/1', parent_id: m1.id });
    const m1_2 = await Menu.create({ name: 'Menu 1.2', url: '/menu1/2', parent_id: m1.id });
    await Menu.create({ name: 'Menu 1.2.1', url: '/menu1/2/1', parent_id: m1_2.id });
    await Menu.create({ name: 'Menu 1.2.2', url: '/menu1/2/2', parent_id: m1_2.id });
    const m1_3 = await Menu.create({ name: 'Menu 1.3', url: '/menu1/3', parent_id: m1.id });
    await Menu.create({ name: 'Menu 1.3.1', url: '/menu1/3/1', parent_id: m1_3.id });

    // Menu 2
    const m2 = await Menu.create({ name: 'Menu 2', url: '/menu2' });
    await Menu.create({ name: 'Menu 2.1', url: '/menu2/1', parent_id: m2.id });
    const m2_2 = await Menu.create({ name: 'Menu 2.2', url: '/menu2/2', parent_id: m2.id });
    await Menu.create({ name: 'Menu 2.2.1', url: '/menu2/2/1', parent_id: m2_2.id });
    const m2_2_2 = await Menu.create({ name: 'Menu 2.2.2', url: '/menu2/2/2', parent_id: m2_2.id });
    await Menu.create({ name: 'Menu 2.2.2.1', url: '/menu2/2/2/1', parent_id: m2_2_2.id });
    await Menu.create({ name: 'Menu 2.2.2.2', url: '/menu2/2/2/2', parent_id: m2_2_2.id });
    await Menu.create({ name: 'Menu 2.2.3', url: '/menu2/2/3', parent_id: m2_2.id });
    await Menu.create({ name: 'Menu 2.3', url: '/menu2/3', parent_id: m2.id });

    // Menu 3
    const m3 = await Menu.create({ name: 'Menu 3', url: '/menu3' });
    await Menu.create({ name: 'Menu 3.1', url: '/menu3/1', parent_id: m3.id });
    await Menu.create({ name: 'Menu 3.2', url: '/menu3/2', parent_id: m3.id });

    console.log('Menus created');

    const allMenus = await Menu.findAll();
    await adminRole.addMenu(allMenus);

    await userRole.addMenu([m1, m1_1, m1_2]);

    console.log('Menus assigned to Roles');
    console.log('Seeding complete');
    process.exit(0);

  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
