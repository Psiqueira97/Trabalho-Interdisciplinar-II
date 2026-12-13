import { z } from 'zod';

export const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);

export function tratarErro(err,_req,res,_next) {
  if (err instanceof z.ZodError) return res.status(400).json({error:'Dados inválidos. Confira os campos informados.',details:err.flatten()});
  if (err.code==='ER_DUP_ENTRY') return res.status(409).json({error:'Este cadastro já existe.'});
  if (err.code==='ER_NO_REFERENCED_ROW_2') return res.status(400).json({error:'Cadastro relacionado não encontrado.'});
  if (err.code==='ER_SIGNAL_EXCEPTION') return res.status(422).json({error:err.sqlMessage || 'Operação não autorizada pelo banco de dados.'});
  console.error(err);
  return res.status(err.status || 500).json({error:err.status ? err.message : 'Não foi possível concluir a operação.'});
}

export function erro(status,mensagem) {
  const error = new Error(mensagem);
  error.status = status;
  return error;
}
