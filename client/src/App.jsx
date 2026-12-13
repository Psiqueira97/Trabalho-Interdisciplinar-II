import { useEffect, useState } from 'react';
import { CatalogoProdutos, Funcionarios, Painel } from './Screens.jsx';
import { Vendas, Estoque } from './VendasEstoque.jsx';
import { requisitar } from './services/api.js';

const formatarMoeda = value => Number(value || 0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});

function TelaLogin({ onLogin }) {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const submit = async e => {
    e.preventDefault();
    if (carregando) return;

    setError('');
    setCarregando(true);

    try {
      const data = await requisitar('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ login, senha })
      });
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="login">
      <aside className="login-brand">
        <div className="bread-mark">
          <svg viewBox="0 0 100 80" aria-hidden="true">
            <path d="M8 52C4 28 24 10 50 10s46 18 42 42C70 65 30 65 8 52Z M27 26l9 11M45 19l9 11M63 25l9 11"/>
          </svg>
        </div>
        <h1>Padaria Trindade</h1>
        <p>Mais organização para<br/>o seu dia a dia.</p>
      </aside>

      <section className="login-form">
        <h1>Bem-vindo!</h1>
        <p>Acesse sua conta para continuar.</p>

        <form onSubmit={submit}>
          <label>
            Usuário
            <input
              value={login}
              onChange={e => setLogin(e.target.value)}
              placeholder="Digite seu usuário"
              autoComplete="username"
              required
            />
          </label>

          <div className="campo-senha">
            <label htmlFor="senha">Senha</label>
            <div className="senha-container">
              <input
                id="senha"
                type={mostrarSenha ? 'text' : 'password'}
                value={senha}
                onChange={e => setSenha(e.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="alternar-senha"
                aria-pressed={mostrarSenha}
                onClick={() => setMostrarSenha(!mostrarSenha)}
              >
                {mostrarSenha ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="login-help">
          Precisa de acesso? Fale com o administrador.
        </p>
      </section>
    </main>
  );
}

function Caixa({ token }) {
  const [current, setCurrent] = useState(undefined);
  const [fund, setFund] = useState('0');
  const [resumo, setResumo] = useState(null);
  const [tipo, setTipo] = useState('Sangria');
  const [valor, setValor] = useState('');
  const [motivo, setMotivo] = useState('');
  const [contado, setContado] = useState('');
  const [justificativa, setJustificativa] = useState('');
  const [fechamento, setFechamento] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function carregar() {
    const turno = await requisitar('/cash/current', {}, token);
    setCurrent(turno);
    setResumo(null);

    if (turno) {
      const dados = await requisitar(
        `/cash/shifts/${turno.id_turno}/summary`, {}, token
      );
      setResumo(dados);
    }
  }

  useEffect(() => {
    carregar().catch(e => setError(e.message));
  }, [token]);

  async function executar(fn, sucesso) {
    if (ocupado) return;

    setOcupado(true);
    setError('');
    setMessage('');

    try {
      await fn();
      setMessage(sucesso);
      await carregar();
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  function abrir(e) {
    e.preventDefault();

    executar(async () => {
      await requisitar('/cash/open', {
        method: 'POST',
        body: JSON.stringify({
          id_caixa: 1,
          valor_fundo_troco: fund
        })
      }, token);

      setFechamento(null);
    }, 'Caixa aberto com sucesso.');
  }

  function movimentar(e) {
    e.preventDefault();

    executar(async () => {
      await requisitar('/cash/movements', {
        method: 'POST',
        body: JSON.stringify({ tipo, valor, motivo })
      }, token);

      setValor('');
      setMotivo('');
    }, `${tipo} registrado com sucesso.`);
  }

  const diferenca = resumo && contado !== ''
    ? (Math.round(Number(contado) * 100) -
       Math.round(Number(resumo.valor_esperado) * 100)) / 100
    : 0;

  function fechar(e) {
    e.preventDefault();

    if (!window.confirm('Deseja realmente fechar este turno de caixa?')) {
      return;
    }

    executar(async () => {
      const resultado = await requisitar(
        `/cash/shifts/${current.id_turno}/close`,
        {
          method: 'POST',
          body: JSON.stringify({
            valor_contado: contado,
            justificativa: justificativa.trim()
          })
        },
        token
      );

      setFechamento(resultado);
      setContado('');
      setJustificativa('');
      setFund('0');
    }, 'Caixa fechado com sucesso.');
  }

  return (
    <Pagina title="Caixa" subtitle="Controle financeiro do turno de atendimento.">

      {message && <p className="notice">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {current === undefined ? (
        <p>{error ? 'Não foi possível carregar o caixa.' : 'Carregando...'}</p>
      ) : !current ? (
        <div className="stack">

          {fechamento && (
            <section className="card">
              <h3>Último fechamento</h3>

              <div className="line">
                <span>Turno</span>
                <b>#{fechamento.id_turno}</b>
              </div>

              <div className="line">
                <span>Valor esperado</span>
                <b>{formatarMoeda(fechamento.valor_esperado)}</b>
              </div>

              <div className="line">
                <span>Valor contado</span>
                <b>{formatarMoeda(fechamento.valor_contado)}</b>
              </div>

              <div className="line">
                <span>Diferença</span>
                <b>{formatarMoeda(fechamento.diferenca)}</b>
              </div>

              {fechamento.justificativa && (
                <p>Justificativa: {fechamento.justificativa}</p>
              )}
            </section>
          )}

          <form className="card form" onSubmit={abrir}>
            <h3>Abrir caixa principal</h3>

            <label>
              Fundo de troco
              <input
                type="number"
                min="0"
                step="0.01"
                value={fund}
                onChange={e => setFund(e.target.value)}
                required
              />
            </label>

            <button disabled={ocupado}>Abrir caixa</button>
          </form>
        </div>
      ) : (
        <div className="stack">

          <section className="card">
            <h3>{current.descricao} aberto</h3>
            <p>
              Turno #{current.id_turno} — aberto em {' '}
              {new Date(current.data_hora_abertura).toLocaleString('pt-BR')}
            </p>
          </section>

          {resumo && (
            <>
              <div className="metrics dashboard-metrics">
                <div className="metric">
                  <span>Fundo de troco</span>
                  <strong>{formatarMoeda(resumo.fundo_troco)}</strong>
                </div>

                <div className="metric">
                  <span>Vendas em dinheiro</span>
                  <strong>{formatarMoeda(resumo.dinheiro_vendas)}</strong>
                </div>

                <div className="metric">
                  <span>Suprimentos</span>
                  <strong>{formatarMoeda(resumo.suprimentos)}</strong>
                </div>

                <div className="metric">
                  <span>Sangrias</span>
                  <strong>{formatarMoeda(resumo.sangrias)}</strong>
                </div>
              </div>

              <section className="card">
                <h3>Resumo financeiro</h3>

                {resumo.vendas_por_forma.map(p => (
                  <div className="line" key={p.nome_forma}>
                    <span>{p.nome_forma}</span>
                    <b>{formatarMoeda(p.total)}</b>
                  </div>
                ))}

                <div className="line">
                  <span>Recebimentos de fiado em dinheiro</span>
                  <b>{formatarMoeda(resumo.dinheiro_fiado)}</b>
                </div>

                <div className="line">
                  <span>Dinheiro esperado no caixa</span>
                  <b className="valor-venda">
                    {formatarMoeda(resumo.valor_esperado)}
                  </b>
                </div>

                <div className="line">
                  <span>Vendas pendentes</span>
                  <b>{resumo.vendas_abertas}</b>
                </div>
              </section>
            </>
          )}

          <div className="two">

            <form className="card form" onSubmit={movimentar}>
              <h3>Movimentação de caixa</h3>

              <label>
                Tipo de movimentação
                <select value={tipo} onChange={e => setTipo(e.target.value)}>
                  <option>Sangria</option>
                  <option>Suprimento</option>
                </select>
              </label>

              <label>
                Valor
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={valor}
                  onChange={e => setValor(e.target.value)}
                  required
                />
              </label>

              <label>
                Motivo
                <input
                  value={motivo}
                  onChange={e => setMotivo(e.target.value)}
                  minLength="3"
                  maxLength="255"
                  required
                />
              </label>

              <button disabled={ocupado}>Registrar movimentação</button>
            </form>

            {resumo && (
              <form className="card form" onSubmit={fechar}>
                <h3>Fechamento de caixa</h3>

                <p>
                  Valor esperado: {' '}
                  <b>{formatarMoeda(resumo.valor_esperado)}</b>
                </p>

                <label>
                  Dinheiro contado
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={contado}
                    onChange={e => setContado(e.target.value)}
                    required
                  />
                </label>

                {contado !== '' && (
                  <p className={diferenca === 0 ? 'estoque-ok' : 'alerta-estoque'}>
                    Diferença: {formatarMoeda(diferenca)}
                  </p>
                )}

                <label>
                  Justificativa {diferenca !== 0 ? '(obrigatória)' : '(opcional)'}
                  <textarea
                    className="descricao-produto"
                    value={justificativa}
                    onChange={e => setJustificativa(e.target.value)}
                    maxLength="255"
                    rows="3"
                    required={diferenca !== 0}
                  />
                </label>

                {resumo.vendas_abertas > 0 && (
                  <p className="error">
                    Existem vendas pendentes. Resolva-as antes de fechar o caixa.
                  </p>
                )}

                <button disabled={ocupado || resumo.vendas_abertas > 0}>
                  Fechar caixa
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </Pagina>
  );
}

function Pagina({title,subtitle,children}){return <main className="content"><header><div><p className="eyebrow">PANIFICADORA TRINDADE</p><h1>{title}</h1><p>{subtitle}</p></div></header>{children}</main>}
export default function App(){const [session,setSession]=useState(()=>JSON.parse(localStorage.getItem('session')||'null'));const [view,setView]=useState(()=>JSON.parse(localStorage.getItem('session')||'null')?.user?.role==='Caixa'?'pdv':'dashboard');const login=data=>{localStorage.setItem('session',JSON.stringify(data));setSession(data);setView(data.user.role==='Caixa'?'pdv':'dashboard')};if(!session)return <TelaLogin onLogin={login}/>;const employee=session.user.role==='Caixa';const common={token:session.token,requisitar,formatarMoeda,Pagina};const content={dashboard:<Painel {...common}/>,cash:<Caixa {...common}/>,pdv:<Vendas {...common} role={session.user.role}/>,products:<CatalogoProdutos {...common}/>,stock:<Estoque {...common}/>,employees:<Funcionarios {...common}/>};const menu = employee
  ? [
      ['pdv', 'Pedidos e pagamentos']
    ]
  : [
      ['dashboard', 'Dashboard'],
      ['pdv', 'Pedidos e pagamentos'],
      ['cash', 'Caixa'],
      ['products', 'Produtos'],
      ['stock', 'Estoque'],
      ['employees', 'Funcionários']
    ];return <div className="shell"><aside className="nav"><div className="logo">TRINDADE<span>PADARIA</span></div><p>{session.user.name}<small>{session.user.role}</small></p>{menu.map(([id, label]) => (
  <button
    className={`nav-item ${view === id ? 'active' : ''}`}
    onClick={() => setView(id)}
    key={id}
    aria-current={view === id ? 'page' : undefined}
  >
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {id === 'dashboard' && <path d="M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"/>}
      {id === 'pdv' && <path d="M2 3h3l3 13h11l3-10H6 M9 21h.01 M18 21h.01"/>}
      {id === 'cash' && <path d="M3 6h18v12H3z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6 M6 12h.01 M18 12h.01"/>}
      {id === 'products' && <path d="M12 3l9 5v9l-9 5-9-5V8z M3 8l9 5 9-5 M12 13v9"/>}
      {id === 'stock' && <path d="M3 4h18v16H3z M3 10h18 M3 15h18 M8 4v6 M16 10v5 M10 15v5"/>}
      {id === 'employees' && <path d="M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M4 21v-2a8 8 0 0 1 16 0v2z"/>}
    </svg>
    <span>{label}</span>
  </button>
))}<button className="logout" onClick={()=>{localStorage.removeItem('session');setSession(null)}}>Sair</button></aside>{content[view]||content.pdv}</div>}
