import jwt from 'jsonwebtoken';
import { usuarioAtivo } from '../repositories/cadastrosRepository.js';

export async function requireAuth(req,res,next) {
  const token = req.headers.authorization?.replace('Bearer ','');
  if (!token) return res.status(401).json({error:'Autenticação obrigatória.'});
  let session;
  try { session = jwt.verify(token,process.env.JWT_SECRET); }
  catch { return res.status(401).json({error:'Sessão inválida ou expirada.'}); }
  try {
    const user = await usuarioAtivo(session.id);
    if (!user) return res.status(401).json({error:'Usuário inativo ou inexistente.'});
    req.user = {id:user.id_usuario,name:user.nome,role:user.nome_perfil};
    next();
  } catch (error) { next(error); }
}
export const allow = (...roles) => (req,res,next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({error:'Seu perfil não possui permissão para esta ação.'});
