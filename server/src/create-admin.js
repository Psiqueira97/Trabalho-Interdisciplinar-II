import bcrypt from 'bcryptjs';
import { pool } from './db.js';
import { perfilPorNome, criarUsuario } from './repositories/cadastrosRepository.js';

const [name, login, password] = process.argv.slice(2);
if (!name || !login || !password) throw new Error('Uso: node src/create-admin.js "Nome" login senha-segura');
const hash = await bcrypt.hash(password, 12);
const profile = await perfilPorNome('Administrador');
if (!profile) throw new Error('Execute primeiro a migration 001_integracao.sql.');
await criarUsuario(name,login,hash,profile.id_perfil);
console.log('Administrador criado.');
await pool.end();
