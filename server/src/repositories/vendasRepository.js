import { pool } from '../database/connection.js';

export async function turnoAberto(db=pool) {
  const [rows] = await db.execute("SELECT t.*,c.descricao FROM TURNO t JOIN CAIXA c ON c.id_caixa=t.id_caixa WHERE t.status='Aberto' LIMIT 1");
  return rows[0];
}
export async function buscarTurno(id,db=pool,bloquear=false) {
  const [rows] = await db.execute('SELECT * FROM TURNO WHERE id_turno=?' + (bloquear ? ' FOR UPDATE' : ''),[id]);
  return rows[0];
}
export async function abrirTurno(caixa, usuario, fundo) {
  const [result] = await pool.execute('INSERT INTO TURNO (id_caixa,id_usuario,valor_fundo_troco) VALUES (?,?,?)',[caixa,usuario,fundo]);
  return result.insertId;
}
export async function movimentarCaixa(data, turno, db=pool) {
  await db.execute('INSERT INTO MOVIMENTACAO (tipo,valor,motivo,id_turno,id_usuario_autorizador) VALUES (?,?,?,?,?)',[data.tipo,data.valor,data.motivo,turno,data.id_usuario_autorizador || null]);
}
export async function criarVenda(turno,db=pool) {
  const [result] = await db.execute('INSERT INTO VENDA (id_turno) VALUES (?)',[turno]);
  return result.insertId;
}
export async function buscarVenda(id, db=pool, bloquear=false) {
  const [rows] = await db.execute('SELECT * FROM VENDA WHERE id_venda=?' + (bloquear ? ' FOR UPDATE' : ''), [id]);
  return rows[0];
}
export async function situacaoVenda(id) {
  const [rows] = await pool.execute('SELECT v.status,t.status AS turno_status FROM VENDA v JOIN TURNO t ON t.id_turno=v.id_turno WHERE v.id_venda=?',[id]);
  return rows[0];
}
export async function itensVenda(id, db=pool) {
  const [rows] = await db.execute("SELECT i.*,p.nome_produto FROM ITEM_VENDA i JOIN PRODUTO p ON p.id_produto=i.id_produto WHERE i.id_venda=? AND i.status='Ativo'",[id]);
  return rows;
}
export async function pagamentosVenda(id, db=pool) {
  const [rows] = await db.execute('SELECT pg.*,f.nome_forma FROM PAGAMENTO pg JOIN FORMA_PAGAMENTO f ON f.id_forma=pg.id_forma WHERE pg.id_venda=?',[id]);
  return rows;
}
export async function totalVenda(id, db=pool) {
  const [rows] = await db.execute("SELECT ROUND(COALESCE(SUM(quantidade*preco_unitario),0),2) subtotal FROM ITEM_VENDA WHERE id_venda=? AND status='Ativo'",[id]);
  const venda = await buscarVenda(id,db);
  return Math.round(Math.max(0,Number(rows[0].subtotal)-Number(venda.desconto))*100)/100;
}
export async function adicionarItem(id, produto, quantidade, preco,db=pool) {
  await db.execute('INSERT INTO ITEM_VENDA (id_venda,id_produto,quantidade,preco_unitario) VALUES (?,?,?,?)',[id,produto,quantidade,preco]);
}
export async function atualizarItem(venda, item, quantidade,db=pool) {
  const [result] = await db.execute("UPDATE ITEM_VENDA SET quantidade=? WHERE id_item=? AND id_venda=? AND status='Ativo'",[quantidade,item,venda]);
  return result;
}
export async function cancelarItem(venda,item,usuario,db=pool) {
  const [result] = await db.execute("UPDATE ITEM_VENDA SET status='Cancelado',id_usuario_autorizador=? WHERE id_item=? AND id_venda=? AND status='Ativo'",[usuario,item,venda]);
  return result;
}
export async function formaPagamento(id, db=pool) {
  const [rows] = await db.execute("SELECT nome_forma FROM FORMA_PAGAMENTO WHERE id_forma=? AND status='Ativo' AND nome_forma<>'Fiado'",[id]);
  return rows[0];
}
export async function listarFormasPagamento() {
  const [rows] = await pool.execute("SELECT * FROM FORMA_PAGAMENTO WHERE status='Ativo' AND nome_forma<>'Fiado' ORDER BY nome_forma");
  return rows;
}
export async function totalPago(id, db=pool) {
  const [rows] = await db.execute('SELECT COALESCE(SUM(valor),0) pago FROM PAGAMENTO WHERE id_venda=?',[id]);
  return Number(rows[0].pago);
}
export async function registrarPagamento(db,id,forma,valor,recebido,troco) {
  await db.execute('INSERT INTO PAGAMENTO (id_venda,id_forma,valor,valor_recebido,troco) VALUES (?,?,?,?,?)',[id,forma,valor,recebido,troco]);
}
export async function estoqueParaAtualizar(db,id) {
  const [rows] = await db.execute('SELECT quantidade_atual FROM ESTOQUE WHERE id_produto=? FOR UPDATE',[id]);
  return rows[0];
}
export async function baixarEstoque(db,item,usuario) {
  await db.execute('UPDATE ESTOQUE SET quantidade_atual=quantidade_atual-? WHERE id_produto=?',[item.quantidade,item.id_produto]);
  await db.execute("INSERT INTO MOVIMENTACAO_ESTOQUE (tipo,quantidade,motivo,id_produto,id_usuario) VALUES ('Saida',?,'Venda',?,?)",[item.quantidade,item.id_produto,usuario]);
}
export async function finalizarVenda(db,id) {
  await db.execute("UPDATE VENDA SET status='Finalizada' WHERE id_venda=?",[id]);
}
export async function totalTroco(db,id) {
  const [rows] = await db.execute('SELECT COALESCE(SUM(troco),0) troco FROM PAGAMENTO WHERE id_venda=?',[id]);
  return Number(rows[0].troco);
}
export async function cancelarVenda(db,id,usuario,motivo) {
  await db.execute("UPDATE VENDA SET status='Cancelada',motivo_cancelamento=?,id_usuario_autorizador=? WHERE id_venda=?",[motivo,usuario,id]);
}

export async function resumoTurno(db,turno) {
  const [pagamentos] = await db.execute(`SELECT f.nome_forma, SUM(p.valor) total
    FROM PAGAMENTO p JOIN FORMA_PAGAMENTO f ON f.id_forma=p.id_forma
    JOIN VENDA v ON v.id_venda=p.id_venda
    WHERE v.id_turno=? AND v.status='Finalizada'
    GROUP BY f.id_forma,f.nome_forma ORDER BY f.nome_forma`,[turno.id_turno]);
  const [fiado] = await db.execute(`SELECT f.nome_forma, SUM(r.valor) total
    FROM RECEBIMENTO_FIADO r JOIN FORMA_PAGAMENTO f ON f.id_forma=r.id_forma
    WHERE r.id_turno=? GROUP BY f.id_forma,f.nome_forma ORDER BY f.nome_forma`,[turno.id_turno]);
  const [movimentos] = await db.execute(
    "SELECT tipo,SUM(valor) total FROM MOVIMENTACAO WHERE id_turno=? GROUP BY tipo",[turno.id_turno]);
  const [pendentes] = await db.execute(`SELECT v.id_venda,v.data_hora,COALESCE(SUM(p.valor),0) valor_pago
    FROM VENDA v LEFT JOIN PAGAMENTO p ON p.id_venda=v.id_venda
    WHERE v.id_turno=? AND v.status='Aberta'
    GROUP BY v.id_venda,v.data_hora ORDER BY v.id_venda`,[turno.id_turno]);
  return {pagamentos,fiado,movimentos,vendas_pendentes:pendentes};
}
export async function registrarFechamento(db,turno,esperado,contado,justificativa,usuario) {
  const [result] = await db.execute('INSERT INTO FECHAMENTO (id_turno,valor_esperado,valor_contado,justificativa,id_usuario_gerente) VALUES (?,?,?,?,?)',
    [turno,esperado,contado,justificativa,usuario]);
  await db.execute("UPDATE TURNO SET status='Fechado',data_hora_fechamento=CURRENT_TIMESTAMP WHERE id_turno=?",[turno]);
  return result.insertId;
}
export async function buscarFechamento(turno,db=pool) {
  const [rows] = await db.execute('SELECT * FROM FECHAMENTO WHERE id_turno=?',[turno]);
  return rows[0];
}
export async function resumoDashboard() {
  const [today] = await pool.execute("SELECT COUNT(*) vendas,COALESCE(SUM(total),0) faturamento FROM (SELECT v.id_venda, GREATEST(COALESCE(SUM(i.quantidade*i.preco_unitario),0)-v.desconto,0) total FROM VENDA v JOIN ITEM_VENDA i ON i.id_venda=v.id_venda AND i.status='Ativo' WHERE v.status='Finalizada' AND DATE(v.data_hora)=CURRENT_DATE GROUP BY v.id_venda,v.desconto) s");
  const [top] = await pool.execute("SELECT p.nome_produto,SUM(i.quantidade) quantidade FROM ITEM_VENDA i JOIN PRODUTO p ON p.id_produto=i.id_produto JOIN VENDA v ON v.id_venda=i.id_venda WHERE v.status='Finalizada' AND i.status='Ativo' AND DATE(v.data_hora)=CURRENT_DATE GROUP BY p.id_produto,p.nome_produto ORDER BY quantidade DESC LIMIT 5");
  const [sales] = await pool.execute("SELECT v.id_venda,v.data_hora,GREATEST(COALESCE(SUM(i.quantidade*i.preco_unitario),0)-v.desconto,0) total FROM VENDA v JOIN ITEM_VENDA i ON i.id_venda=v.id_venda AND i.status='Ativo' WHERE v.status='Finalizada' AND DATE(v.data_hora)=CURRENT_DATE GROUP BY v.id_venda,v.data_hora,v.desconto ORDER BY v.data_hora DESC LIMIT 10");
  const [low] = await pool.execute("SELECT p.nome_produto,e.quantidade_atual,e.estoque_minimo FROM ESTOQUE e JOIN PRODUTO p ON p.id_produto=e.id_produto WHERE p.status='Ativo' AND e.quantidade_atual<=e.estoque_minimo ORDER BY e.quantidade_atual");
  return {...today[0],estoque_baixo:low,mais_vendidos:top,vendas_recentes:sales};
}
export async function testarConexao() { await pool.execute('SELECT 1'); }
