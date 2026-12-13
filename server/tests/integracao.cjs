// Teste de integração: cria um banco temporário próprio e nunca usa padaria_pdv.
// Exige permissão CREATE/DROP DATABASE no MySQL configurado em server/.env.
const path = require('path');
const fs = require('fs');
const net = require('net');
const assert = require('assert/strict');
const { spawn } = require('child_process');
require('dotenv').config({path:path.join(__dirname,'..','.env')});
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const project = path.resolve(__dirname,'../..');
const testDatabase = `teste_pdv_${Date.now()}`;
const databaseConfig = {
  host:process.env.DB_HOST,port:Number(process.env.DB_PORT || 3306),
  user:process.env.DB_USER,password:process.env.DB_PASSWORD,multipleStatements:true
};
let db,server,created = false,baseUrl;

async function freePort() {
  return new Promise((resolve,reject)=>{
    const listener=net.createServer();
    listener.once('error',reject);
    listener.listen(0,'127.0.0.1',()=>{const port=listener.address().port;listener.close(()=>resolve(port));});
  });
}
async function api(route,{method='GET',body,token,expected=200}={}) {
  const response = await fetch(baseUrl+route,{
    method,
    headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},
    ...(body===undefined?{}:{body:JSON.stringify(body)})
  });
  const text=await response.text();
  let data; try { data=JSON.parse(text); } catch { data=text; }
  assert.equal(response.status,expected,`${method} ${route}: ${JSON.stringify(data)}`);
  return data;
}
async function main() {
  try {
    db=await mysql.createConnection(databaseConfig);
    // O nome é gerado pelo teste e validado antes de qualquer DROP.
    assert.match(testDatabase,/^teste_pdv_\d+$/);
    await db.query(`CREATE DATABASE \`${testDatabase}\``);
    created=true;
    await db.query(`USE \`${testDatabase}\``);
    const original=fs.readFileSync(path.join(project,'src/db/criar_tabelas.sql'),'utf8');
    assert.match(original,/USE padaria_pdv;/i);
    const tables=original.replace(/^[\s\S]*?USE padaria_pdv;/i,'').split('DELIMITER $$')[0];
    await db.query(tables);
    const trigger=original.match(/CREATE TRIGGER[\s\S]*?END\$\$/i);
    assert.ok(trigger,'Trigger de sangria não encontrada no script SQL.');
    await db.query(trigger[0].replace(/\$\$$/,''));
    await db.query(fs.readFileSync(path.join(project,'src/db/migrations/001_integracao.sql'),'utf8'));

    const hash=await bcrypt.hash('senha-apenas-teste',10);
    for (const [login,role] of [['admin-teste','Administrador'],['gerente-teste','Gerente'],['caixa-teste','Caixa']]) {
      await db.execute('INSERT INTO USUARIO (nome,login,senha,data_cadastro,id_perfil) SELECT ?,?,?,CURRENT_DATE,id_perfil FROM PERFIL WHERE nome_perfil=?',[login,login,hash,role]);
    }
    const [[manager]]=await db.execute("SELECT id_usuario FROM USUARIO WHERE login='gerente-teste'");
    const port=await freePort();
    baseUrl=`http://127.0.0.1:${port}/api`;
    server=spawn(process.execPath,['src/app.js'],{
      cwd:path.join(project,'server'),
      env:{...process.env,DB_NAME:testDatabase,PORT:String(port),JWT_SECRET:'chave-apenas-para-este-teste'},
      stdio:['ignore','pipe','pipe']
    });
    await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(new Error('O servidor de teste não iniciou.')),5000);
      server.once('error',reject);
      server.once('exit',code=>reject(new Error(`Servidor de teste encerrou: ${code}`)));
      server.stdout.once('data',()=>{clearTimeout(timeout);resolve();});
    });
    await api('/health');
    const admin=(await api('/auth/login',{method:'POST',body:{login:'admin-teste',senha:'senha-apenas-teste'}})).token;
    const gerente=(await api('/auth/login',{method:'POST',body:{login:'gerente-teste',senha:'senha-apenas-teste'}})).token;
    const caixa=(await api('/auth/login',{method:'POST',body:{login:'caixa-teste',senha:'senha-apenas-teste'}})).token;
    await api('/products',{expected:401});
    await api('/dashboard',{token:caixa,expected:403});
    assert.equal((await api('/auth/me',{token:admin})).role,'Administrador');
    assert.equal((await api('/dashboard',{token:admin})).vendas,0);
    await api('/cash/shifts/999999/summary',{token:admin,expected:404});
    await api('/cash/shifts/999999/closing',{token:admin,expected:404});
    await api('/employees',{method:'POST',body:{nome:'Funcionário teste',login:'funcionario-api',senha:'senha-apenas-teste'},token:admin,expected:201});
    const funcionarios=await api('/employees',{token:admin});
    assert.ok(funcionarios.some(user=>user.login==='funcionario-api'));
    assert.equal((await api('/auth/login',{method:'POST',body:{login:'funcionario-api',senha:'senha-apenas-teste'}})).user.role,'Caixa');
    await api('/employees',{method:'POST',body:{nome:'Outro funcionário',login:'funcionario-api',senha:'senha-apenas-teste'},token:admin,expected:409});

    // Cadastro, filtros, alteração e desativação.
    const categoria=await api('/categories',{method:'POST',body:{nome:'Categoria teste'},token:admin,expected:201});
    const produto=await api('/products',{method:'POST',body:{nome_produto:'Produto teste',unidade_venda:'KG',preco_venda:3.39,id_categoria:categoria.id_categoria,estoque_minimo:1},token:admin,expected:201});
    await api('/products',{method:'POST',body:{nome_produto:''},token:admin,expected:400});
    await api('/stock/entry',{method:'POST',body:{id_produto:produto.id_produto,quantidade:10,motivo:'Estoque inicial'},token:admin,expected:201});
    const paginados=await api('/products?pagina=1&limite=1&ordenar=preco&direcao=asc&em_estoque=true',{token:admin});
    assert.equal(paginados.paginacao.total,1);
    assert.equal(paginados.dados[0].id_produto,produto.id_produto);
    await api('/products?pagina=0',{token:admin,expected:400});
    await api('/products?pagina=1&ordenar=invalido',{token:admin,expected:400});
    const consultado=await api(`/products/${produto.id_produto}`,{token:admin});
    await api(`/products/${produto.id_produto}`,{method:'PUT',body:{...consultado,preco_venda:3.39},token:admin,expected:204});
    const outro=await api('/products',{method:'POST',body:{nome_produto:'Produto inativo',unidade_venda:'UN',preco_venda:2,id_categoria:categoria.id_categoria},token:admin,expected:201});
    await api(`/products/${outro.id_produto}`,{method:'DELETE',token:admin,expected:204});
    assert.equal((await api(`/products/${outro.id_produto}`,{token:admin})).status,'Inativo');

    // Abertura, movimentações, validação da trigger e autenticação do autorizador.
    const [[caixaFisico]]=await db.execute('SELECT id_caixa FROM CAIXA LIMIT 1');
    const aberto=await api('/cash/open',{method:'POST',body:{id_caixa:caixaFisico.id_caixa,valor_fundo_troco:20},token:admin,expected:201});
    const turno=aberto.id_turno;
    await api('/cash/movements',{method:'POST',body:{tipo:'Suprimento',valor:10,motivo:'Reposição'},token:admin,expected:201});
    await api('/cash/movements',{method:'POST',body:{tipo:'Sangria',valor:2,motivo:'Retirada'},token:admin,expected:201});
    await api('/cash/movements',{method:'POST',body:{tipo:'Sangria',valor:201,motivo:'Acima do limite'},token:admin,expected:422});
    await api('/cash/movements',{method:'POST',body:{tipo:'Sangria',valor:201,motivo:'Autorizador incorreto',id_usuario_autorizador:manager.id_usuario},token:admin,expected:403});
    await api('/cash/movements',{method:'POST',body:{tipo:'Sangria',valor:201,motivo:'Autorizada',id_usuario_autorizador:manager.id_usuario},token:gerente,expected:201});
    await api('/cash/movements',{method:'POST',body:{tipo:'Suprimento',valor:201,motivo:'Compensação de teste'},token:admin,expected:201});

    const venda=await api('/sales',{method:'POST',token:caixa,expected:201});
    await api(`/sales/${venda.id_venda}/items`,{method:'POST',body:{id_produto:produto.id_produto,quantidade:0.3},token:caixa,expected:201});
    await api(`/sales/${venda.id_venda}/items`,{method:'POST',body:{id_produto:produto.id_produto,quantidade:1},token:caixa,expected:201});
    const itemTemporario=(await api(`/sales/${venda.id_venda}`,{token:caixa})).items[1].id_item;
    await api(`/sales/${venda.id_venda}/items/${itemTemporario}`,{method:'PUT',body:{quantidade:2},token:caixa,expected:204});
    await api(`/sales/${venda.id_venda}/items/${itemTemporario}`,{method:'DELETE',token:caixa,expected:204});
    assert.equal((await api(`/sales/${venda.id_venda}`,{token:caixa})).total,1.02);
    const [[dinheiro]]=await db.execute("SELECT id_forma FROM FORMA_PAGAMENTO WHERE nome_forma='Dinheiro'");
    const [[pix]]=await db.execute("SELECT id_forma FROM FORMA_PAGAMENTO WHERE nome_forma='Pix'");
    assert.ok((await api('/payment-methods',{token:caixa})).some(forma=>forma.nome_forma==='Dinheiro'));
    await api(`/sales/${venda.id_venda}/payments`,{method:'POST',body:{id_forma:pix.id_forma,valor:0.50},token:caixa,expected:201});
    await api(`/sales/${venda.id_venda}/payments`,{method:'POST',body:{id_forma:dinheiro.id_forma,valor:1},token:caixa,expected:201});
    await api(`/sales/${venda.id_venda}/cancel`,{method:'POST',body:{motivo:'Não permitido'},token:admin,expected:409});
    await api(`/cash/shifts/${turno}/close`,{method:'POST',body:{valor_contado:0},token:admin,expected:409});
    const finalizada=await api(`/sales/${venda.id_venda}/finalize`,{method:'POST',token:caixa});
    assert.equal(finalizada.total,1.02);
    assert.equal(finalizada.troco,0.48);
    const [[stock]]=await db.execute('SELECT quantidade_atual FROM ESTOQUE WHERE id_produto=?',[produto.id_produto]);
    assert.equal(Number(stock.quantidade_atual),9.7);

    // A venda abandonada impede o fechamento até ser cancelada pelo gestor.
    const pendente=await api('/sales',{method:'POST',token:caixa,expected:201});
    const antes=await api(`/cash/shifts/${turno}/summary`,{token:admin});
    assert.equal(antes.vendas_abertas,1);
    assert.equal(antes.vendas_pendentes[0].id_venda,pendente.id_venda);
    await api(`/sales/${pendente.id_venda}/cancel`,{method:'POST',body:{motivo:'Teste cancelado'},token:caixa,expected:403});
    await api(`/cash/shifts/${turno}/close`,{method:'POST',body:{valor_contado:0},token:admin,expected:409});
    await api(`/sales/${pendente.id_venda}/cancel`,{method:'POST',body:{motivo:'Venda abandonada'},token:admin,expected:204});

    // Fiado em dinheiro entra na gaveta; fiado em Pix fica separado.
    const [client]=await db.execute("INSERT INTO CLIENTE (nome,telefone) VALUES ('Cliente teste','000000000')");
    await db.execute('INSERT INTO RECEBIMENTO_FIADO (valor,id_cliente,id_turno,id_forma) VALUES (?,?,?,?),(?,?,?,?)',[3,client.insertId,turno,dinheiro.id_forma,7,client.insertId,turno,pix.id_forma]);
    const resumo=await api(`/cash/shifts/${turno}/summary`,{token:admin});
    assert.equal(resumo.fundo_troco,20);
    assert.equal(resumo.dinheiro_vendas,0.52);
    assert.equal(resumo.dinheiro_fiado,3);
    assert.equal(resumo.suprimentos,211);
    assert.equal(resumo.sangrias,203);
    assert.equal(resumo.valor_esperado,31.52);
    assert.equal(Number(resumo.vendas_por_forma.find(p=>p.nome_forma==='Pix').total),0.5);
    await api(`/cash/shifts/${turno}/summary`,{token:caixa,expected:403});
    await api(`/cash/shifts/${turno}/close`,{method:'POST',body:{valor_contado:null},token:admin,expected:400});
    await api(`/cash/shifts/${turno}/close`,{method:'POST',body:{valor_contado:31.521},token:admin,expected:400});
    await api(`/cash/shifts/${turno}/close`,{method:'POST',body:{valor_contado:30},token:admin,expected:422});
    const fechamento=await api(`/cash/shifts/${turno}/close`,{method:'POST',body:{valor_contado:31.52},token:admin,expected:201});
    assert.equal(fechamento.diferenca,0);
    assert.equal(fechamento.valor_esperado,31.52);
    const salvo=await api(`/cash/shifts/${turno}/closing`,{token:admin});
    assert.equal(Number(salvo.valor_contado),31.52);
    assert.equal(salvo.id_usuario_gerente,loginId(await db.execute("SELECT id_usuario FROM USUARIO WHERE login='admin-teste'")));
    assert.equal((await db.execute('SELECT status FROM TURNO WHERE id_turno=?',[turno]))[0][0].status,'Fechado');
    await api(`/cash/shifts/${turno}/close`,{method:'POST',body:{valor_contado:31.52},token:admin,expected:409});
    await api('/sales',{method:'POST',token:caixa,expected:409});

    // Fechamento com diferença exige justificativa, que fica salva.
    const turno2=(await api('/cash/open',{method:'POST',body:{id_caixa:caixaFisico.id_caixa,valor_fundo_troco:0},token:admin,expected:201})).id_turno;
    await api(`/cash/shifts/${turno2}/close`,{method:'POST',body:{valor_contado:2.50},token:admin,expected:422});
    const divergente=await api(`/cash/shifts/${turno2}/close`,{method:'POST',body:{valor_contado:2.50,justificativa:'Diferença conferida'},token:admin,expected:201});
    assert.equal(divergente.diferenca,2.5);
    assert.equal((await api(`/cash/shifts/${turno2}/closing`,{token:admin})).justificativa,'Diferença conferida');

    // Fechamento e abertura de venda simultâneos não podem ambos ser confirmados.
    const turno3=(await api('/cash/open',{method:'POST',body:{id_caixa:caixaFisico.id_caixa,valor_fundo_troco:0},token:admin,expected:201})).id_turno;
    const headers={Authorization:`Bearer ${admin}`,'Content-Type':'application/json'};
    const [closeRace,saleRace]=await Promise.all([
      fetch(baseUrl+`/cash/shifts/${turno3}/close`,{method:'POST',headers,body:JSON.stringify({valor_contado:0})}),
      fetch(baseUrl+'/sales',{method:'POST',headers})
    ]);
    assert.ok((closeRace.status===201&&saleRace.status===409)||(closeRace.status===409&&saleRace.status===201),'Fechamento e venda simultâneos ficaram inconsistentes.');
    if(saleRace.status===201) {
      const newSale=await saleRace.json();
      await api(`/sales/${newSale.id_venda}/cancel`,{method:'POST',body:{motivo:'Limpeza do teste'},token:admin,expected:204});
      await api(`/cash/shifts/${turno3}/close`,{method:'POST',body:{valor_contado:0},token:admin,expected:201});
    }
    // Pagamentos simultâneos não podem ultrapassar o saldo da venda.
    const turno4=(await api('/cash/open',{method:'POST',body:{id_caixa:caixaFisico.id_caixa,valor_fundo_troco:0},token:admin,expected:201})).id_turno;
    const concorrente=await api('/sales',{method:'POST',token:caixa,expected:201});
    await api(`/sales/${concorrente.id_venda}/items`,{method:'POST',body:{id_produto:produto.id_produto,quantidade:0.3},token:caixa,expected:201});
    const pagamentos=await Promise.all(Array.from({length:4},()=>fetch(baseUrl+`/sales/${concorrente.id_venda}/payments`,{
      method:'POST',headers,body:JSON.stringify({id_forma:pix.id_forma,valor:0.30})
    })));
    assert.deepEqual(pagamentos.map(p=>p.status).sort(),[201,201,201,400]);
    await api(`/sales/${concorrente.id_venda}/payments`,{method:'POST',body:{id_forma:pix.id_forma,valor:0.12},token:caixa,expected:201});
    const resultadoConcorrente=await api(`/sales/${concorrente.id_venda}/finalize`,{method:'POST',token:caixa});
    assert.equal(resultadoConcorrente.total,1.02);
    const finalTurno4=await api(`/cash/shifts/${turno4}/close`,{method:'POST',body:{valor_contado:0},token:admin,expected:201});
    assert.equal(finalTurno4.valor_esperado,0);
    // Um saldo físico negativo não pode ser salvo no fechamento.
    const turno5=(await api('/cash/open',{method:'POST',body:{id_caixa:caixaFisico.id_caixa,valor_fundo_troco:0},token:admin,expected:201})).id_turno;
    await api('/cash/movements',{method:'POST',body:{tipo:'Sangria',valor:1,motivo:'Teste negativo'},token:admin,expected:201});
    assert.equal((await api(`/cash/shifts/${turno5}/summary`,{token:admin})).valor_esperado,-1);
    await api(`/cash/shifts/${turno5}/close`,{method:'POST',body:{valor_contado:0},token:admin,expected:422});
    await api('/cash/movements',{method:'POST',body:{tipo:'Suprimento',valor:1,motivo:'Ajuste de teste'},token:admin,expected:201});
    await api(`/cash/shifts/${turno5}/close`,{method:'POST',body:{valor_contado:0},token:admin,expected:201});
    console.log('Testes aprovados: login, permissões, produtos, estoque, filtros, caixa, sangria, vendas, pagamentos, troco, fechamento, divergência e concorrência.');
  } finally {
    if(server) server.kill();
    if(db) {
      if(created && /^teste_pdv_\d+$/.test(testDatabase)) await db.query(`DROP DATABASE \`${testDatabase}\``);
      await db.end();
    }
  }
}
function loginId([rows]) { return rows[0].id_usuario; }
main().catch(error=>{console.error('Teste falhou:',error.message);process.exitCode=1;});
