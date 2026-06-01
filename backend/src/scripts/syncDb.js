import 'dotenv/config';
import { initDatabase, sequelize } from '../models/index.js';

async function sync() {
  try {
    await initDatabase();
    console.log('Base de données synchronisée avec succès.');
  } catch (err) {
    console.error('Erreur de synchronisation:', err.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

sync();
