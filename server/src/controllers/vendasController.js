import { z } from 'zod';
import { pool, transaction } from '../database/connection.js';
import * as repo from '../repositories/vendasRepository.js';
import { produtoAtivo } from '../repositories/cadastrosRepository.js';
import { erro } from '../middlewares/errors.js';

const money = z.union([z.number(),z.string().trim().min(1)])
  .pipe(z.coerce.number().finite().nonnegative().max(99999999.99))
  .refine(valor=>Math.abs(valor*100-Math.round(valor*100))<0.000001,'Use no máximo duas casas decimais.');
const id = value => z.coerce.number().int().positive().parse(value);


async function bloquearTurnoAberto(db,turnoId) {
  const turno = await repo.buscarTurno(turnoId,db,true);
  if (!turno) throw erro(404,'Turno não encontrado.');
  if (turno.status!=='Aberto') throw erro(409,'O turno de caixa não está aberto.');
  return turno;
}
async function transacaoVendaAberta(vendaId,operacao) {
  const referencia = await repo.buscarVenda(vendaId);
  if (!referencia) throw erro(404,'Venda não encontrada.');
  return transaction(async db=>{
    await bloquearTurnoAberto(db,referencia.id_turno);
    const venda = await repo.buscarVenda(vendaId,db,true);
    if (!venda || venda.status!=='Aberta' || venda.id_turno!==referencia.id_turno) throw erro(409,'Venda indisponível.');
    return operacao(db,venda);
  });
}
async function conferirItensEditaveis(db,vendaId) {
  if ((await repo.pagamentosVenda(vendaId,db)).length) throw erro(409,'Os itens não podem ser alterados depois de registrar pagamento.');
}
const centavos = valor => Math.round(Number(valor)*100);
const reais = valor => valor/100;

async function montarResumo(db,turno) {
  const dados = await repo.resumoTurno(db,turno);
  const valorForma = lista => centavos(lista.find(item=>item.nome_forma==='Dinheiro')?.total || 0);
  const valorMovimento = tipo => centavos(dados.movimentos.find(item=>item.tipo===tipo)?.total || 0);
  const fundo = centavos(turno.valor_fundo_troco);
  const dinheiroVendas = valorForma(dados.pagamentos);
  const dinheiroFiado = valorForma(dados.fiado);
  const suprimentos = valorMovimento('Suprimento');
  const sangrias = valorMovimento('Sangria');
  return {
    id_turno:turno.id_turno,status:turno.status,
    fundo_troco:reais(fundo),
    vendas_por_forma:dados.pagamentos,
    recebimentos_fiado_por_forma:dados.fiado,
    dinheiro_vendas:reais(dinheiroVendas),dinheiro_fiado:reais(dinheiroFiado),
    suprimentos:reais(suprimentos),sangrias:reais(sangrias),
    valor_esperado:reais(fundo+dinheiroVendas+dinheiroFiado+suprimentos-sangrias),
    vendas_abertas:dados.vendas_pendentes.length,vendas_pendentes:dados.vendas_pendentes
  };
}

export async function validarVendaAberta(req,_res,next) {
  const venda = await repo.situacaoVenda(id(req.params.id));
  if (!venda || venda.status!=='Aberta' || venda.turno_status!=='Aberto') throw erro(409,'A venda ou o caixa não está aberto.');
  next();
}
export async function validarItensEditaveis(req,_res,next) {
  const pagamentos = await repo.pagamentosVenda(id(req.params.id));
  if (pagamentos.length) throw erro(409,'Os itens não podem ser alterados depois de registrar pagamento.');
  next();
}
export async function caixaAtual(_req,res) { res.json(await repo.turnoAberto() || null); }
export async function abrirCaixa(req,res) {
  const data = z.object({id_caixa:z.coerce.number().int().positive(),valor_fundo_troco:money}).parse(req.body);
  const turno = await repo.abrirTurno(data.id_caixa,req.user.id,data.valor_fundo_troco);
  res.status(201).json({id_turno:turno});
}
export async function movimentarCaixa(req,res) {
  const data = z.object({tipo:z.enum(['Sangria','Suprimento']),valor:money.refine(v=>v>0),motivo:z.string().min(3),id_usuario_autorizador:z.coerce.number().int().nullable().optional()}).parse(req.body);
  if (data.id_usuario_autorizador && (data.id_usuario_autorizador!==req.user.id || req.user.role!=='Gerente')) {
    throw erro(403,'A autorização da movimentação deve ser feita pelo próprio gerente autenticado.');
  }
  await transaction(async db=>{
    const turno = await repo.turnoAberto(db);
    if (!turno) throw erro(409,'Não há caixa aberto.');
    await bloquearTurnoAberto(db,turno.id_turno);
    await repo.movimentarCaixa(data,turno.id_turno,db);
  });
  res.sendStatus(201);
}
export async function criarVenda(_req,res) {
  const vendaId = await transaction(async db=>{
    const turno = await repo.turnoAberto(db);
    if (!turno) throw erro(409,'Abra o caixa antes de iniciar uma venda.');
    await bloquearTurnoAberto(db,turno.id_turno);
    return repo.criarVenda(turno.id_turno,db);
  });
  res.status(201).json({id_venda:vendaId});
}
export async function resumoCaixa(req,res) {
  const turno = await repo.buscarTurno(id(req.params.id));
  if (!turno) throw erro(404,'Turno não encontrado.');
  res.json(await montarResumo(pool,turno));
}
export async function consultarFechamento(req,res) {
  const fechamento = await repo.buscarFechamento(id(req.params.id));
  if (!fechamento) throw erro(404,'Fechamento não encontrado.');
  res.json(fechamento);
}
export async function fecharCaixa(req,res) {
  const entrada = z.object({
    valor_contado:money,
    justificativa:z.string().trim().max(255).nullable().optional()
  }).parse(req.body);
  const turnoId = id(req.params.id);
  const resultado = await transaction(async db=>{
    const turno = await bloquearTurnoAberto(db,turnoId);
    const resumo = await montarResumo(db,turno);
    if (resumo.vendas_abertas>0) throw erro(409,'Existem vendas abertas. Finalize-as ou cancele as que não têm pagamento antes de fechar.');
    if (resumo.valor_esperado<0) throw erro(422,'O valor esperado ficou negativo. Confira as sangrias e os suprimentos.');
    if (resumo.valor_esperado>99999999.99) throw erro(422,'O valor esperado excede o limite permitido para o fechamento.');
    const diferenca = reais(centavos(entrada.valor_contado)-centavos(resumo.valor_esperado));
    if (diferenca!==0 && !entrada.justificativa) throw erro(422,'Informe uma justificativa para a diferença encontrada.');
    const fechamentoId = await repo.registrarFechamento(db,turnoId,resumo.valor_esperado,entrada.valor_contado,entrada.justificativa || null,req.user.id);
    return {...resumo,status:'Fechado',id_fechamento:fechamentoId,valor_contado:entrada.valor_contado,diferenca,justificativa:entrada.justificativa || null};
  });
  res.status(201).json(resultado);
}
export async function buscarVenda(req,res) {
  const vendaId = id(req.params.id);
  const venda = await repo.buscarVenda(vendaId);
  if (!venda) throw erro(404,'Venda não encontrada.');
  const items = await repo.itensVenda(vendaId);
  const payments = await repo.pagamentosVenda(vendaId);
  res.json({...venda,items,payments,total:await repo.totalVenda(vendaId)});
}
export async function adicionarItem(req,res) {
  const data = z.object({id_produto:z.coerce.number().int().positive(),quantidade:z.coerce.number().positive().finite()}).parse(req.body);
  const vendaId = id(req.params.id);
  await transacaoVendaAberta(vendaId,async db=>{
    await conferirItensEditaveis(db,vendaId);
    const produto = await produtoAtivo(db,data.id_produto);
    if (!produto) throw erro(404,'Produto ativo não encontrado.');
    await repo.adicionarItem(vendaId,data.id_produto,data.quantidade,produto.preco_venda,db);
  });
  res.sendStatus(201);
}
export async function atualizarItem(req,res) {
  const {quantidade} = z.object({quantidade:z.coerce.number().positive().finite()}).parse(req.body);
  const vendaId = id(req.params.id), itemId = id(req.params.itemId);
  await transacaoVendaAberta(vendaId,async db=>{
    await conferirItensEditaveis(db,vendaId);
    const result = await repo.atualizarItem(vendaId,itemId,quantidade,db);
    if (!result.affectedRows) throw erro(404,'Item não encontrado.');
  });
  res.sendStatus(204);
}
export async function cancelarItem(req,res) {
  const vendaId = id(req.params.id), itemId = id(req.params.itemId);
  await transacaoVendaAberta(vendaId,async db=>{
    await conferirItensEditaveis(db,vendaId);
    const result = await repo.cancelarItem(vendaId,itemId,req.user.id,db);
    if (!result.affectedRows) throw erro(404,'Item não encontrado.');
  });
  res.sendStatus(204);
}
export async function pagarVenda(req,res) {
  const data = z.object({id_forma:z.coerce.number().int().positive(),valor:money.refine(v=>v>0)}).parse(req.body);
  const vendaId = id(req.params.id);
  await transacaoVendaAberta(vendaId,async db=>{
    const forma = await repo.formaPagamento(data.id_forma,db);
    if (!forma) throw erro(400,'Forma de pagamento inválida.');
    const total = await repo.totalVenda(vendaId,db);
    const falta = Math.round((total-await repo.totalPago(vendaId,db))*100)/100;
    if (falta<=0) throw erro(409,'A venda já foi paga.');
    if (data.valor>falta && forma.nome_forma!=='Dinheiro') throw erro(400,'Somente pagamento em dinheiro pode gerar troco.');
    const aplicado = Math.min(data.valor,falta);
    const troco = Math.round((data.valor-aplicado)*100)/100;
    await repo.registrarPagamento(db,vendaId,data.id_forma,aplicado,data.valor,troco);
  });
  res.sendStatus(201);
}
export async function finalizar(req,res) {
  const vendaId = id(req.params.id);
  const result = await transacaoVendaAberta(vendaId,async db=>{
    const total = await repo.totalVenda(vendaId,db);
    const pago = await repo.totalPago(vendaId,db);
    if (Math.round(pago*100)<Math.round(total*100)) throw erro(422,'Pagamento insuficiente.');
    const itens = await repo.itensVenda(vendaId,db);
    if (!itens.length) throw erro(422,'Adicione ao menos um item.');
    for (const item of itens) {
      const estoque = await repo.estoqueParaAtualizar(db,item.id_produto);
      if (!estoque || estoque.quantidade_atual<item.quantidade) throw erro(422,'Estoque insuficiente para finalizar a venda.');
      await repo.baixarEstoque(db,item,req.user.id);
    }
    await repo.finalizarVenda(db,vendaId);
    return {total,troco:await repo.totalTroco(db,vendaId)};
  });
  res.json(result);
}

export async function cancelarVenda(req,res) {
  const {motivo} = z.object({motivo:z.string().trim().min(3).max(150)}).parse(req.body);
  const vendaId = id(req.params.id);
  await transacaoVendaAberta(vendaId,async db=>{
    if ((await repo.pagamentosVenda(vendaId,db)).length) throw erro(409,'Não é possível cancelar uma venda com pagamentos registrados.');
    await repo.cancelarVenda(db,vendaId,req.user.id,motivo);
  });
  res.sendStatus(204);
}
export async function dashboard(_req,res) { res.json(await repo.resumoDashboard()); }
export async function formasPagamento(_req,res) { res.json(await repo.listarFormasPagamento()); }
export async function health(_req,res) { await repo.testarConexao();res.json({status:'ok'}); }
