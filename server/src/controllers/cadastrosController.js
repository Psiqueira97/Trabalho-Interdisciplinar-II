import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { transaction } from '../database/connection.js';
import * as repo from '../repositories/cadastrosRepository.js';
import { erro } from '../middlewares/errors.js';

const money = z.coerce.number().finite().nonnegative();
const produto = z.object({
  nome_produto:z.string().trim().min(2).max(100),
  unidade_venda:z.enum(['UN','KG']),
  preco_venda:money.refine(v=>v>0),
  id_categoria:z.coerce.number().int().positive(),
  codigo_barras:z.string().max(50).nullable().optional(),
  descricao:z.string().max(255).nullable().optional(),
  estoque_minimo:money.default(0),
  status:z.enum(['Ativo','Inativo']).default('Ativo')
});

export async function login(req,res) {
  const data = z.object({login:z.string().min(1),senha:z.string().min(1)}).parse(req.body);
  const user = await repo.usuarioPorLogin(data.login);
  if (!user || !await bcrypt.compare(data.senha,user.senha)) return res.status(401).json({error:'Login ou senha inválidos.'});
  const payload = {id:user.id_usuario,name:user.nome,role:user.nome_perfil};
  return res.json({token:jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:'8h'}),user:payload});
}
export async function listarCategorias(_req,res) { res.json(await repo.listarCategorias()); }
export async function criarCategoria(req,res) {
  const {nome} = z.object({nome:z.string().trim().min(2).max(50)}).parse(req.body);
  const result = await repo.criarCategoria(nome);
  res.status(201).json({id_categoria:result.insertId});
}
export async function listarFuncionarios(_req,res) { res.json(await repo.listarFuncionarios()); }
export async function criarFuncionario(req,res) {
  const data = z.object({nome:z.string().trim().min(2).max(100),login:z.string().trim().min(3).max(30),senha:z.string().min(8).max(72)}).parse(req.body);
  const perfil = await repo.perfilPorNome('Caixa');
  if (!perfil) throw erro(409,'O perfil Caixa não foi encontrado no banco.');
  const hash = await bcrypt.hash(data.senha,12);
  const result = await repo.criarUsuario(data.nome,data.login,hash,perfil.id_perfil);
  res.status(201).json({id_usuario:result.insertId});
}
export async function listarProdutos(req,res) {
  if (req.user.role==='Caixa') return res.json(await repo.listarProdutosCaixa());
  if (!['Gerente','Administrador'].includes(req.user.role)) throw erro(403,'Sem permissão.');
  const status = z.enum(['Ativo','Inativo','Todos']).default('Ativo').parse(req.query.status);
  const categoriaValor = req.query.categoria ?? req.query.categoria_id;
  const categoria = categoriaValor ? z.coerce.number().int().positive().parse(categoriaValor) : null;
  const nome = z.string().max(100).parse(req.query.nome ?? req.query.search ?? '');

  const usarPaginacao = ['pagina','limite','ordenar','direcao','preco_min','preco_max','em_estoque'].some(chave=>req.query[chave]!==undefined);
  if (!usarPaginacao) return res.json(await repo.listarProdutos(nome,status,categoria));

  const pagina = z.coerce.number().int().positive().max(1000000).default(1).parse(req.query.pagina);
  const limite = z.coerce.number().int().min(1).max(100).default(10).parse(req.query.limite);
  const ordenar = z.enum(['id','nome','preco','estoque','categoria']).default('nome').parse(req.query.ordenar);
  const direcao = z.enum(['asc','desc']).default('asc').parse(req.query.direcao);
  const precoMin = req.query.preco_min === undefined ? null : money.parse(req.query.preco_min);
  const precoMax = req.query.preco_max === undefined ? null : money.parse(req.query.preco_max);
  const estoque = z.enum(['true','false']).default('false').parse(req.query.em_estoque);
  if (precoMin !== null && precoMax !== null && precoMin > precoMax) throw erro(400,'O preço mínimo não pode ser maior que o máximo.');

  const {dados,total} = await repo.listarProdutosPaginados({nome,status,categoria,precoMin,precoMax,emEstoque:estoque==='true',pagina,limite,ordenar,direcao});
  const totalPaginas = Math.ceil(total/limite);
  return res.json({paginacao:{pagina,limite,total,totalPaginas,temProxima:pagina<totalPaginas,temAnterior:pagina>1&&totalPaginas>0},dados});
}
export async function buscarProduto(req,res) {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const result = await repo.buscarProduto(id);
  if (!result) throw erro(404,'Produto não encontrado.');
  res.json(result);
}
export async function criarProduto(req,res) {
  const data = produto.parse(req.body);
  const id = await transaction(db=>repo.criarProduto(db,data));
  res.status(201).json({id_produto:id});
}
export async function atualizarProduto(req,res) {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const data = produto.parse(req.body);
  const result = await transaction(async db=>{
    const updated = await repo.atualizarProduto(db,id,data);
    if (!updated.affectedRows) throw erro(404,'Produto não encontrado.');
    return updated;
  });
  res.sendStatus(204);
}
export async function desativarProduto(req,res) {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const result = await repo.desativarProduto(id);
  if (!result.affectedRows) throw erro(404,'Produto não encontrado.');
  res.sendStatus(204);
}
export async function entradaEstoque(req,res) {
  const data = z.object({id_produto:z.coerce.number().int().positive(),quantidade:z.coerce.number().positive().finite(),motivo:z.string().trim().min(3).max(150)}).parse(req.body);
  await transaction(async db=>{
    if (!await repo.produtoAtivo(db,data.id_produto)) throw erro(404,'Produto ativo não encontrado.');
    await repo.registrarEntrada(db,data,req.user.id);
  });
  res.sendStatus(201);
}
