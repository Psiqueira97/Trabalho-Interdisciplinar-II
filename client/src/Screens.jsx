import {useState,useEffect} from 'react';
const enviarDados=(method,data)=>({method,body:JSON.stringify(data)});
const blank={nome_produto:'',unidade_venda:'UN',preco_venda:'',id_categoria:'',codigo_barras:'',descricao:'',estoque_minimo:0,status:'Ativo'};

export function Painel({ requisitar, token, formatarMoeda, Pagina }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    requisitar('/dashboard', {}, token)
      .then(setData)
      .catch(e => setError(e.message));
  }, [token]);

  const maiorQuantidade = Math.max(
    1,
    ...(data?.mais_vendidos || []).map(p => Number(p.quantidade))
  );

  const ticketMedio = data?.vendas > 0
    ? Number(data.faturamento) / Number(data.vendas)
    : 0;

  return (
    <Pagina title="Dashboard" subtitle="Resumo das operações de hoje.">
      {error ? (
        <p className="error">{error}</p>
      ) : !data ? (
        <p>Carregando...</p>
      ) : (
        <>
          <div className="metrics dashboard-metrics">
            <div className="metric">
              <span>Vendas realizadas</span>
              <strong>{data.vendas}</strong>
              <small>Vendas finalizadas hoje</small>
            </div>

            <div className="metric">
              <span>Faturamento do dia</span>
              <strong>{formatarMoeda(data.faturamento)}</strong>
              <small>Receita das vendas finalizadas</small>
            </div>

            <div className="metric">
              <span>Ticket médio</span>
              <strong>{formatarMoeda(ticketMedio)}</strong>
              <small>Valor médio por venda</small>
            </div>

            <div className="metric">
              <span>Alertas de estoque</span>
              <strong>{data.estoque_baixo.length}</strong>
              <small>Produtos no mínimo ou abaixo</small>
            </div>
          </div>

          <div className="dashboard-grid">
            <section className="card">
              <h3>Produtos mais vendidos</h3>

              {data.mais_vendidos.length ? (
                data.mais_vendidos.map((p, index) => (
                  <div className="ranking-produto" key={index}>
                    <div className="ranking-info">
                      <span>{index + 1}. {p.nome_produto}</span>
                      <b>{p.quantidade}</b>
                    </div>
                    <div className="ranking-barra">
                      <div
                        className="ranking-preenchimento"
                        style={{
                          width: `${Number(p.quantidade) / maiorQuantidade * 100}%`
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="dashboard-vazio">
                  Nenhuma venda registrada hoje.
                </p>
              )}
            </section>

            <section className="card">
              <h3>Vendas recentes</h3>

              {data.vendas_recentes.length ? (
                data.vendas_recentes.map(v => (
                  <div className="line" key={v.id_venda}>
                    <span>
                      Venda #{v.id_venda}
                      <small>
                        {new Date(v.data_hora).toLocaleString('pt-BR')}
                      </small>
                    </span>
                    <b className="valor-venda">
                      {formatarMoeda(v.total)}
                    </b>
                  </div>
                ))
              ) : (
                <p className="dashboard-vazio">
                  Nenhuma venda registrada hoje.
                </p>
              )}
            </section>
          </div>

          <section className="card">
            <h3>Alertas de estoque</h3>

            {data.estoque_baixo.length ? (
              data.estoque_baixo.map((p, index) => (
                <div className="line" key={index}>
                  <span>{p.nome_produto}</span>
                  <b className="alerta-estoque">
                    {p.quantidade_atual} / mínimo {p.estoque_minimo}
                  </b>
                </div>
              ))
            ) : (
              <p className="estoque-ok">
                Todos os produtos estão acima do estoque mínimo.
              </p>
            )}
          </section>
        </>
      )}
    </Pagina>
  );
}

export function Funcionarios({requisitar,token,Pagina}){
 const [list,setList]=useState([]),[form,setForm]=useState({nome:'',login:'',senha:''}),[message,setMessage]=useState('');
 const carregarDados=()=>requisitar('/employees',{},token).then(setList);useEffect(()=>{carregarDados().catch(e=>setMessage(e.message));},[token]);
 async function salvar(e){e.preventDefault();try{await requisitar('/employees',enviarDados('POST',form),token);setForm({nome:'',login:'',senha:''});await carregarDados();setMessage('Funcionário cadastrado.');}catch(e){setMessage(e.message);}}
 return <Pagina title="Funcionários" subtitle="Cadastre pessoas para registrar pedidos e pagamentos.">{message&&<p className="notice">{message}</p>}<div className="two"><form className="card form" onSubmit={salvar}><h3>Novo funcionário</h3><label>Nome<input value={form.nome} onChange={e=>setForm({...form,nome:e.target.value})} minLength="2" required/></label><label>Usuário<input value={form.login} onChange={e=>setForm({...form,login:e.target.value})} minLength="3" required/></label><label>Senha inicial<input type="password" value={form.senha} onChange={e=>setForm({...form,senha:e.target.value})} minLength="8" autoComplete="new-password" required/></label><small>Mínimo de 8 caracteres.</small><button>Cadastrar funcionário</button></form><section className="card"><h3>Funcionários cadastrados</h3>{list.length?list.map(p=><div className="line" key={p.id_usuario}><span>{p.nome}<small>{p.login}</small></span><b>{p.status}</b></div>):<p>Nenhum funcionário cadastrado.</p>}</section></div></Pagina>;
}

export function CatalogoProdutos({ requisitar, token, formatarMoeda, Pagina }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('Todos');
  const [ordenacao, setOrdenacao] = useState('nome');
  const [stock, setStock] = useState({
    id_produto: '',
    quantidade: '',
    motivo: 'Reposição'
  });
  const [message, setMessage] = useState('');

  async function carregarDados() {
    const [p, c] = await Promise.all([
      requisitar('/products?status=Todos', {}, token),
      requisitar('/categories', {}, token)
    ]);

    setItems(p);
    setCategories(c);
  }

  useEffect(() => {
    carregarDados().catch(e => setMessage(e.message));
  }, [token]);

  async function executarAcao(fn, success) {
    try {
      await fn();
      await carregarDados();
      setMessage(success);
    } catch (e) {
      setMessage(e.message);
    }
  }

  function salvar(e) {
    e.preventDefault();

    executarAcao(async () => {
      await requisitar(
        editing ? `/products/${editing}` : '/products',
        enviarDados(editing ? 'PUT' : 'POST', form),
        token
      );

      setEditing(null);
      setForm(blank);
    }, 'Produto salvo.');
  }

  function editar(p) {
    setEditing(p.id_produto);

    setForm({
      nome_produto: p.nome_produto,
      unidade_venda: p.unidade_venda,
      preco_venda: p.preco_venda,
      id_categoria: p.id_categoria,
      codigo_barras: p.codigo_barras || '',
      descricao: p.descricao || '',
      estoque_minimo: p.estoque_minimo || 0,
      status: p.status
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function alternarSituacao(p) {
    const acao = p.status === 'Ativo' ? 'desativar' : 'ativar';

    if (!window.confirm(`Deseja ${acao} o produto "${p.nome_produto}"?`)) {
      return;
    }

    executarAcao(() => requisitar(
      `/products/${p.id_produto}`,
      enviarDados('PUT', {
        ...p,
        codigo_barras: p.codigo_barras || '',
        descricao: p.descricao || '',
        estoque_minimo: p.estoque_minimo || 0,
        status: p.status === 'Ativo' ? 'Inativo' : 'Ativo'
      }),
      token
    ), 'Status atualizado.');
  }

  const normalizar = texto => String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const produtosFiltrados = items.filter(p => {
    const busca = normalizar(query);

    const correspondeBusca =
      normalizar(p.nome_produto).includes(busca) ||
      normalizar(p.codigo_barras).includes(busca);

    const correspondeCategoria =
      !filtroCategoria ||
      String(p.id_categoria) === filtroCategoria;

    const correspondeStatus =
      filtroStatus === 'Todos' ||
      p.status === filtroStatus;

    return correspondeBusca &&
      correspondeCategoria &&
      correspondeStatus;
  }).sort((a, b) => {
    if (ordenacao === 'menor-preco') {
      return Number(a.preco_venda) - Number(b.preco_venda);
    }

    if (ordenacao === 'maior-preco') {
      return Number(b.preco_venda) - Number(a.preco_venda);
    }

    return a.nome_produto.localeCompare(b.nome_produto, 'pt-BR');
  });

  function limparFiltros() {
    setQuery('');
    setFiltroCategoria('');
    setFiltroStatus('Todos');
    setOrdenacao('nome');
  }

  return (
    <Pagina title="Produtos" subtitle="Cadastre, encontre e organize o catálogo.">
      {message && <p className="notice">{message}</p>}

      <div className="two">
        <div className="stack">

          <form className="card form" onSubmit={salvar}>
            <h3>{editing ? 'Editar produto' : 'Novo produto'}</h3>

            <label>
              Nome
              <input
                value={form.nome_produto}
                onChange={e => setForm({...form, nome_produto: e.target.value})}
                minLength="2"
                maxLength="100"
                required
              />
            </label>

            <label>
              Categoria
              <select
                value={form.id_categoria}
                onChange={e => setForm({...form, id_categoria: e.target.value})}
                required
              >
                <option value="">Selecione</option>
                {categories.map(c => (
                  <option value={c.id_categoria} key={c.id_categoria}>
                    {c.nome_categoria}
                  </option>
                ))}
              </select>
            </label>

            <div className="inline">
              <label>
                Preço
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.preco_venda}
                  onChange={e => setForm({...form, preco_venda: e.target.value})}
                  required
                />
              </label>

              <label>
                Unidade
                <select
                  value={form.unidade_venda}
                  onChange={e => setForm({...form, unidade_venda: e.target.value})}
                >
                  <option>UN</option>
                  <option>KG</option>
                </select>
              </label>
            </div>

            <label>
              Código de barras
              <input
                value={form.codigo_barras}
                maxLength="50"
                onChange={e => setForm({...form, codigo_barras: e.target.value})}
              />
            </label>

            <label>
              Descrição
              <textarea
                className="descricao-produto"
                value={form.descricao}
                maxLength="255"
                rows="3"
                placeholder="Informações adicionais sobre o produto"
                onChange={e => setForm({...form, descricao: e.target.value})}
              />
            </label>

            <label>
              Estoque mínimo
              <input
                type="number"
                min="0"
                step="0.001"
                value={form.estoque_minimo}
                onChange={e => setForm({...form, estoque_minimo: e.target.value})}
              />
            </label>

            <button>Salvar produto</button>

            {editing && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setEditing(null);
                  setForm(blank);
                }}
              >
                Cancelar edição
              </button>
            )}
          </form>

          <form className="card form" onSubmit={e => {
            e.preventDefault();

            executarAcao(async () => {
              await requisitar('/categories',
                enviarDados('POST', {nome: category}), token);
              setCategory('');
            }, 'Categoria cadastrada.');
          }}>
            <h3>Nova categoria</h3>

            <label>
              Nome
              <input
                value={category}
                onChange={e => setCategory(e.target.value)}
                minLength="2"
                maxLength="50"
                required
              />
            </label>

            <button>Cadastrar categoria</button>
          </form>

          <form className="card form" onSubmit={e => {
            e.preventDefault();

            executarAcao(async () => {
              await requisitar('/stock/entry',
                enviarDados('POST', stock), token);

              setStock({
                id_produto: '',
                quantidade: '',
                motivo: 'Reposição'
              });
            }, 'Entrada registrada.');
          }}>
            <h3>Entrada de estoque</h3>

            <label>
              Produto
              <select
                value={stock.id_produto}
                onChange={e => setStock({...stock, id_produto: e.target.value})}
                required
              >
                <option value="">Selecione</option>
                {items.filter(p => p.status === 'Ativo').map(p => (
                  <option key={p.id_produto} value={p.id_produto}>
                    {p.nome_produto}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Quantidade
              <input
                type="number"
                min="0.001"
                step="0.001"
                value={stock.quantidade}
                onChange={e => setStock({...stock, quantidade: e.target.value})}
                required
              />
            </label>

            <label>
              Motivo
              <input
                value={stock.motivo}
                onChange={e => setStock({...stock, motivo: e.target.value})}
                minLength="3"
                maxLength="150"
                required
              />
            </label>

            <button>Registrar entrada</button>
          </form>

        </div>

        <section className="card table-wrap">
          <h3>Produtos cadastrados</h3>

          <div className="filtros-produtos">
            <label>
              Buscar produto
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Nome ou código de barras"
              />
            </label>

            <label>
              Categoria
              <select
                value={filtroCategoria}
                onChange={e => setFiltroCategoria(e.target.value)}
              >
                <option value="">Todas</option>
                {categories.map(c => (
                  <option key={c.id_categoria} value={c.id_categoria}>
                    {c.nome_categoria}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select
                value={filtroStatus}
                onChange={e => setFiltroStatus(e.target.value)}
              >
                <option value="Todos">Todos</option>
                <option value="Ativo">Ativos</option>
                <option value="Inativo">Inativos</option>
              </select>
            </label>

            <label>
              Ordenar por
              <select
                value={ordenacao}
                onChange={e => setOrdenacao(e.target.value)}
              >
                <option value="nome">Nome (A-Z)</option>
                <option value="menor-preco">Menor preço</option>
                <option value="maior-preco">Maior preço</option>
              </select>
            </label>

            <button
              type="button"
              className="secondary"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>
          </div>

          <p className="contador-produtos">
            {produtosFiltrados.length} de {items.length} produtos encontrados
          </p>

          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {produtosFiltrados.map(p => (
                <tr key={p.id_produto}>
                  <td>
                    {p.nome_produto}
                    <small>{p.nome_categoria}</small>
                    {p.descricao && <small>{p.descricao}</small>}
                  </td>

                  <td>{formatarMoeda(p.preco_venda)}</td>
                  <td>{p.quantidade_atual ?? 0} {p.unidade_venda}</td>

                  <td>
                    <span className={`status-produto ${p.status === 'Ativo' ? 'ativo' : 'inativo'}`}>
                      {p.status}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => editar(p)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className="text-button"
                      onClick={() => alternarSituacao(p)}
                    >
                      {p.status === 'Ativo' ? 'Desativar' : 'Ativar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!produtosFiltrados.length && (
            <p className="dashboard-vazio">
              {items.length
                ? 'Nenhum produto corresponde aos filtros selecionados.'
                : 'Nenhum produto cadastrado.'}
            </p>
          )}
        </section>
      </div>
    </Pagina>
  );
}

