import { useEffect, useState } from 'react';

const enviarDados = (method, data) => ({ method, body: JSON.stringify(data) });

export function Vendas({ requisitar, token, formatarMoeda, Pagina, role }) {
  const [products, setProducts] = useState([]), [methods, setMethods] = useState([]), [sale, setSale] = useState(null);
  const [message, setMessage] = useState(''), [query, setQuery] = useState(''), [busy, setBusy] = useState(false);
  const [payment, setPayment] = useState({ id_forma: '', valor: '' });

  async function atualizarVenda(id) {
    const data = await requisitar(`/sales/${id}`, {}, token);
    if (!data || !Array.isArray(data.items) || !Array.isArray(data.payments)) throw new Error('Não foi possível carregar esta venda. Tente novamente.');
    if (data.status !== 'Aberta') { sessionStorage.removeItem('vendaAtual'); setSale(null); return; }
    setSale(data);
  }
  useEffect(() => {
    Promise.all([requisitar('/products', {}, token), requisitar('/payment-methods', {}, token)])
      .then(([p, m]) => { setProducts(Array.isArray(p) ? p : []); setMethods(Array.isArray(m) ? m : []); })
      .catch(e => setMessage(e.message));
    const id = sessionStorage.getItem('vendaAtual');
    if (id) atualizarVenda(id).catch(e => { setSale(null); setMessage(e.message); });
  }, [token]);

  async function executarAcao(fn) { if (busy) return; setBusy(true); setMessage(''); try { await fn(); } catch (e) { setMessage(e.message); } finally { setBusy(false); } }
  async function abrirVenda() { const data = await requisitar('/sales', { method: 'POST' }, token); sessionStorage.setItem('vendaAtual', data.id_venda); await atualizarVenda(data.id_venda); }

  async function adicionarProduto(id) {
    const produto = products.find(p => p.id_produto === id);

    const existente = sale.items.find(i =>
      i.id_produto === id &&
      Number(i.preco_unitario) === Number(produto?.preco_venda)
    );

    if (existente) {
      await alterarQuantidade(
        existente.id_item,
        Number(existente.quantidade) + 1
      );
    } else {
      await requisitar(
        `/sales/${sale.id_venda}/items`,
        enviarDados('POST', {
          id_produto: id,
          quantidade: 1
        }),
        token
      );

      await atualizarVenda(sale.id_venda);
    }
  }

  async function alterarQuantidade(id, value) { await requisitar(`/sales/${sale.id_venda}/items/${id}`, enviarDados('PUT', { quantidade: value }), token); await atualizarVenda(sale.id_venda); }
  async function removerItem(id) { await requisitar(`/sales/${sale.id_venda}/items/${id}`, { method: 'DELETE' }, token); await atualizarVenda(sale.id_venda); }
  async function registrarPagamento(e) { e.preventDefault(); await executarAcao(async () => { await requisitar(`/sales/${sale.id_venda}/payments`, enviarDados('POST', payment), token); setPayment({ id_forma: '', valor: '' }); await atualizarVenda(sale.id_venda); }); }
  async function finalizarVenda() { const result = await requisitar(`/sales/${sale.id_venda}/finalize`, { method: 'POST' }, token); sessionStorage.removeItem('vendaAtual'); setSale(null); setMessage(`Venda finalizada. Troco: ${formatarMoeda(result.troco)}`); }

  async function cancelarVenda() {
    if (sale.payments.length > 0) {
      setMessage('Não é possível cancelar uma venda com pagamentos registrados.');
      return;
    }

    const motivo = window.prompt('Informe o motivo do cancelamento:');

    if (motivo === null) return;

    if (motivo.trim().length < 3 || motivo.trim().length > 150) {
      setMessage('O motivo deve ter entre 3 e 150 caracteres.');
      return;
    }

    if (!window.confirm('Deseja realmente cancelar esta venda?')) {
      return;
    }

    await requisitar(
      `/sales/${sale.id_venda}/cancel`,
      enviarDados('POST', { motivo: motivo.trim() }),
      token
    );

    sessionStorage.removeItem('vendaAtual');
    setSale(null);
    setQuery('');
    setPayment({ id_forma: '', valor: '' });
    setMessage('Venda cancelada com sucesso.');
  }

if (!sale) return <Pagina title="Pedidos e pagamentos" subtitle="Registre as vendas no caixa."><div className="card center"><h3>Iniciar uma nova venda</h3><p>O administrador precisa abrir o caixa antes de começar.</p><button disabled={busy} onClick={() => executarAcao(abrirVenda)}>Nova venda</button>{message && <p className="notice" role="status">{message}</p>}</div></Pagina>;
  const paid = sale.payments.reduce((sum, p) => sum + Number(p.valor), 0);
  return <Pagina title={`Venda #${sale.id_venda}`} subtitle="Selecione os produtos e registre o pagamento.">
    {message && <p className="notice" role="status">{message}</p>}
    <div className="pdv"><section className="card"><h3>Produtos</h3><input className="search" placeholder="Buscar produto" value={query} onChange={e => setQuery(e.target.value)} />
      <div className="product-grid">{products.filter(p => {
        const normalizar = texto => String(texto ?? '')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .trim();

        return normalizar(p.nome_produto).includes(normalizar(query)) ||
          normalizar(p.codigo_barras).includes(normalizar(query));
      }).map(p => <button className="product" disabled={busy || sale.payments.length > 0} onClick={() => executarAcao(() => adicionarProduto(p.id_produto))} key={p.id_produto}><strong>{p.nome_produto}</strong><span>{formatarMoeda(p.preco_venda)} / {p.unidade_venda}</span>
        {p.codigo_barras && (
          <small className="product-code">
            {p.codigo_barras}
          </small>
        )}</button>)}</div>
      {!products.length && <p>Nenhum produto disponível.</p>}</section>
      <section className="card"><h3>Pedido</h3>{sale.items.length ? sale.items.map(i => <div className="cart-item" key={i.id_item}><strong>{i.nome_produto}</strong><div className="cart-controls"><label>Qtd. <input type="number" min={products.find(p => p.id_produto === i.id_produto)?.unidade_venda === 'UN' ? 1 : 0.001}
step={products.find(p => p.id_produto === i.id_produto)?.unidade_venda === 'UN' ? 1 : 0.001} key={`${i.id_item}-${i.quantidade}`} defaultValue={i.quantidade} disabled={busy || sale.payments.length > 0} onBlur={e => {
  const value = Number(e.target.value);
  const unidade = products.find(
    p => p.id_produto === i.id_produto
  )?.unidade_venda;

  if (value <= 0 || !Number.isFinite(value) ||
      (unidade === 'UN' && !Number.isInteger(value))) {
    e.target.value = i.quantidade;
    setMessage('Informe uma quantidade válida para o produto.');
    return;
  }

  if (value !== Number(i.quantidade)) {
    executarAcao(() => alterarQuantidade(i.id_item, value));
  }
}} /></label><b>{formatarMoeda(Number(i.quantidade) * Number(i.preco_unitario))}</b><button className="text-button" disabled={busy || sale.payments.length > 0} onClick={() => executarAcao(() => removerItem(i.id_item))}>Remover</button></div></div>) : <p>Escolha um produto.</p>}
        <div className="total"><span>Total</span><b>{formatarMoeda(sale.total)}</b></div><p>Pago: {formatarMoeda(paid)} · Falta: {formatarMoeda(Math.max(0, sale.total - paid))}</p>
        <form className="form" onSubmit={registrarPagamento}><label>Forma de pagamento<select value={payment.id_forma} onChange={e => setPayment({ ...payment, id_forma: e.target.value })} required><option value="">Selecione</option>{methods.map(m => <option key={m.id_forma} value={m.id_forma}>{m.nome_forma}</option>)}</select></label><label>Valor recebido<input type="number" min="0.01" step="0.01" value={payment.valor} onChange={e => setPayment({ ...payment, valor: e.target.value })} required /></label><button disabled={busy || !sale.items.length}>Registrar pagamento</button></form>
        {sale.payments.map(p => <div className="line" key={p.id_pagamento}><span>{p.nome_forma}</span><b>{formatarMoeda(p.valor)}{Number(p.troco) > 0 && ` · Troco ${formatarMoeda(p.troco)}`}</b></div>)}<button className="primary" disabled={busy || !sale.items.length} onClick={() => executarAcao(finalizarVenda)}>Finalizar venda</button>

        {['Administrador', 'Gerente'].includes(role) && (
          <button
            type="button"
            className="cancelar-venda"
            disabled={busy || sale.payments.length > 0}
            onClick={() => executarAcao(cancelarVenda)}
          >
            Cancelar venda
          </button>
        )}</section></div></Pagina>;
}

export function Estoque({ requisitar, token, Pagina }) {
  const [products, setProducts] = useState([]), [query, setQuery] = useState(''), [message, setMessage] = useState('');
  const [entry, setEntry] = useState({ id_produto: '', quantidade: '', motivo: 'Reposição' });
  async function carregarEstoque() { const data = await requisitar('/products?status=Todos', {}, token); setProducts(data); }
  useEffect(() => { carregarEstoque().catch(e => setMessage(e.message)); }, [token]);
  async function salvarEntrada(e) { e.preventDefault(); try { await requisitar('/stock/entry', enviarDados('POST', entry), token); setEntry({ id_produto: '', quantidade: '', motivo: 'Reposição' }); await carregarEstoque(); setMessage('Entrada de estoque registrada.'); } catch (err) { setMessage(err.message); } }
  return <Pagina title="Estoque" subtitle="Acompanhe as quantidades e registre reposições.">{message && <p className="notice" role="status">{message}</p>}<div className="two"><form className="card form" onSubmit={salvarEntrada}><h3>Entrada de estoque</h3><label>Produto<select value={entry.id_produto} onChange={e => setEntry({ ...entry, id_produto: e.target.value })} required><option value="">Selecione</option>{products.filter(p => p.status === 'Ativo').map(p => <option value={p.id_produto} key={p.id_produto}>{p.nome_produto}</option>)}</select></label><label>Quantidade<input type="number" min="0.001" step="0.001" value={entry.quantidade} onChange={e => setEntry({ ...entry, quantidade: e.target.value })} required /></label><label>Motivo<input minLength="3" value={entry.motivo} onChange={e => setEntry({ ...entry, motivo: e.target.value })} required /></label><button>Registrar entrada</button></form><section className="card table-wrap"><h3>Produtos em estoque</h3><label>Buscar produto<input placeholder="Digite o nome" value={query} onChange={e => setQuery(e.target.value)} /></label><table><thead><tr><th>Produto</th><th>Disponível</th><th>Mínimo</th><th>Situação</th></tr></thead><tbody>{products.filter(p => p.status === 'Ativo' && (p.nome_produto || '').toLowerCase().includes(query.toLowerCase())).map(p => <tr key={p.id_produto}><td>{p.nome_produto}<small>{p.nome_categoria}</small></td><td>{p.quantidade_atual ?? 0} {p.unidade_venda}</td><td>{p.estoque_minimo ?? 0}</td><td className={Number(p.quantidade_atual) <= Number(p.estoque_minimo) ? 'low' : ''}>{Number(p.quantidade_atual) <= Number(p.estoque_minimo) ? 'Baixo' : 'Normal'}</td></tr>)}</tbody></table></section></div></Pagina>;
}
