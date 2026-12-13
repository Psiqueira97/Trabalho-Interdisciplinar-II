import { pool } from '../database/connection.js';

export async function usuarioPorLogin(login) {
  const [rows] = await pool.execute("SELECT u.id_usuario,u.nome,u.login,u.senha,p.nome_perfil FROM USUARIO u JOIN PERFIL p ON p.id_perfil=u.id_perfil WHERE u.login=? AND u.status='Ativo'", [login]);
  return rows[0];
}
export async function usuarioAtivo(id) {
  const [rows] = await pool.execute("SELECT u.id_usuario,u.nome,p.nome_perfil FROM USUARIO u JOIN PERFIL p ON p.id_perfil=u.id_perfil WHERE u.id_usuario=? AND u.status='Ativo'", [id]);
  return rows[0];
}
export async function perfilPorNome(nome) {
  const [rows] = await pool.execute('SELECT id_perfil FROM PERFIL WHERE nome_perfil=?', [nome]);
  return rows[0];
}
export async function criarUsuario(nome, login, hash, perfil) {
  const [result] = await pool.execute('INSERT INTO USUARIO (nome,login,senha,data_cadastro,id_perfil) VALUES (?,?,?,CURRENT_DATE,?)', [nome, login, hash, perfil]);
  return result;
}
export async function listarFuncionarios() {
  const [rows] = await pool.execute("SELECT u.id_usuario,u.nome,u.login,u.status,p.nome_perfil FROM USUARIO u JOIN PERFIL p ON p.id_perfil=u.id_perfil WHERE p.nome_perfil='Caixa' ORDER BY u.nome");
  return rows;
}
export async function listarCategorias() {
  const [rows] = await pool.execute('SELECT * FROM CATEGORIA_PRODUTO ORDER BY nome_categoria');
  return rows;
}
export async function criarCategoria(nome) {
  const [result] = await pool.execute('INSERT INTO CATEGORIA_PRODUTO (nome_categoria) VALUES (?)', [nome]);
  return result;
}
export async function listarProdutosCaixa() {
  const [rows] = await pool.execute("SELECT id_produto,nome_produto,unidade_venda,preco_venda FROM PRODUTO WHERE status='Ativo' ORDER BY nome_produto");
  return rows;
}
export async function listarProdutos(search, status, categoria) {
  const [rows] = await pool.execute(`SELECT p.*, c.nome_categoria, e.quantidade_atual, e.estoque_minimo
    FROM PRODUTO p JOIN CATEGORIA_PRODUTO c ON c.id_categoria=p.id_categoria
    LEFT JOIN ESTOQUE e ON e.id_produto=p.id_produto
    WHERE p.nome_produto LIKE ? AND (?='Todos' OR p.status=?)
    AND (? IS NULL OR p.id_categoria=?) ORDER BY p.nome_produto`,
    [`%${search}%`, status, status, categoria, categoria]);
  return rows;
}

export async function listarProdutosPaginados(filtros) {
  const colunas = {
    id:'p.id_produto', nome:'p.nome_produto', preco:'p.preco_venda',
    estoque:'e.quantidade_atual', categoria:'c.nome_categoria'
  };
  const coluna = colunas[filtros.ordenar];
  if (!coluna || !['asc','desc'].includes(filtros.direcao)) throw new Error('Ordenação inválida');

  const condicoes = ['p.nome_produto LIKE ?', "(?='Todos' OR p.status=?)"];
  const parametros = [`%${filtros.nome}%`,filtros.status,filtros.status];
  if (filtros.categoria !== null) { condicoes.push('p.id_categoria=?'); parametros.push(filtros.categoria); }
  if (filtros.precoMin !== null) { condicoes.push('p.preco_venda>=?'); parametros.push(filtros.precoMin); }
  if (filtros.precoMax !== null) { condicoes.push('p.preco_venda<=?'); parametros.push(filtros.precoMax); }
  if (filtros.emEstoque) condicoes.push('e.quantidade_atual>0');

  const origem = `FROM PRODUTO p JOIN CATEGORIA_PRODUTO c ON c.id_categoria=p.id_categoria
    LEFT JOIN ESTOQUE e ON e.id_produto=p.id_produto WHERE ${condicoes.join(' AND ')}`;
  const [contagem] = await pool.execute(`SELECT COUNT(*) total ${origem}`,parametros);
  const deslocamento = (filtros.pagina-1)*filtros.limite;
  const ordem = filtros.direcao.toUpperCase();
  const [dados] = await pool.execute(`SELECT p.*,c.nome_categoria,e.quantidade_atual,e.estoque_minimo
    ${origem} ORDER BY ${coluna} ${ordem},p.id_produto ASC LIMIT ? OFFSET ?`,
    [...parametros,String(filtros.limite),String(deslocamento)]);
  return {dados,total:Number(contagem[0].total)};
}
export async function buscarProduto(id) {
  const [rows] = await pool.execute(`SELECT p.*,c.nome_categoria,e.quantidade_atual,e.estoque_minimo
    FROM PRODUTO p JOIN CATEGORIA_PRODUTO c ON c.id_categoria=p.id_categoria
    LEFT JOIN ESTOQUE e ON e.id_produto=p.id_produto WHERE p.id_produto=?`, [id]);
  return rows[0];
}
export async function criarProduto(db, data) {
  const [result] = await db.execute('INSERT INTO PRODUTO (nome_produto,unidade_venda,preco_venda,id_categoria,codigo_barras,descricao) VALUES (?,?,?,?,?,?)',
    [data.nome_produto,data.unidade_venda,data.preco_venda,data.id_categoria,data.codigo_barras || null,data.descricao || null]);
  await db.execute('INSERT INTO ESTOQUE (id_produto,estoque_minimo) VALUES (?,?)', [result.insertId, data.estoque_minimo]);
  return result.insertId;
}
export async function atualizarProduto(db, id, data) {
  const [result] = await db.execute('UPDATE PRODUTO SET nome_produto=?,unidade_venda=?,preco_venda=?,id_categoria=?,codigo_barras=?,descricao=?,status=? WHERE id_produto=?',
    [data.nome_produto,data.unidade_venda,data.preco_venda,data.id_categoria,data.codigo_barras || null,data.descricao || null,data.status,id]);
  await db.execute('UPDATE ESTOQUE SET estoque_minimo=? WHERE id_produto=?', [data.estoque_minimo,id]);
  return result;
}
export async function desativarProduto(id) {
  const [result] = await pool.execute("UPDATE PRODUTO SET status='Inativo' WHERE id_produto=?", [id]);
  return result;
}
export async function produtoAtivo(db, id) {
  const [rows] = await db.execute("SELECT id_produto,preco_venda FROM PRODUTO WHERE id_produto=? AND status='Ativo'", [id]);
  return rows[0];
}
export async function registrarEntrada(db, data, usuario) {
  await db.execute('INSERT INTO ESTOQUE (id_produto,quantidade_atual) VALUES (?,?) ON DUPLICATE KEY UPDATE quantidade_atual=quantidade_atual+VALUES(quantidade_atual)', [data.id_produto,data.quantidade]);
  await db.execute("INSERT INTO MOVIMENTACAO_ESTOQUE (tipo,quantidade,motivo,id_produto,id_usuario) VALUES ('Entrada',?,?,?,?)", [data.quantidade,data.motivo,data.id_produto,usuario]);
}
