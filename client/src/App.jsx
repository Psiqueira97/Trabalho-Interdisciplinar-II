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

function Caixa({token}){const [current,setCurrent]=useState(undefined),[fund,setFund]=useState('0'),[message,setMessage]=useState('');const load=()=>requisitar('/cash/current',{},token).then(setCurrent).catch(e=>setMessage(e.message));useEffect(()=>{load();},[]);const open=async e=>{e.preventDefault();try{await requisitar('/cash/open',{method:'POST',body:JSON.stringify({id_caixa:1,valor_fundo_troco:fund})},token);load();}catch(err){setMessage(err.message);}};return <Pagina title="Caixa" subtitle="Abertura do turno de atendimento.">{current===undefined?<p>Carregando...</p>:current?<div className="card"><h3>{current.descricao} aberto</h3><p>Aberto em {new Date(current.data_hora_abertura).toLocaleString('pt-BR')} com fundo de troco de <b>{formatarMoeda(current.valor_fundo_troco)}</b>.</p></div>:<form className="card form" onSubmit={open}><h3>Abrir caixa principal</h3><label>Fundo de troco<input type="number" min="0" step="0.01" value={fund} onChange={e=>setFund(e.target.value)}/></label><button>Abrir caixa</button>{message&&<p className="error">{message}</p>}</form>}</Pagina>}
function Pagina({title,subtitle,children}){return <main className="content"><header><div><p className="eyebrow">PANIFICADORA TRINDADE</p><h1>{title}</h1><p>{subtitle}</p></div></header>{children}</main>}
export default function App(){const [session,setSession]=useState(()=>JSON.parse(localStorage.getItem('session')||'null'));const [view,setView]=useState(()=>JSON.parse(localStorage.getItem('session')||'null')?.user?.role==='Caixa'?'pdv':'dashboard');const login=data=>{localStorage.setItem('session',JSON.stringify(data));setSession(data);setView(data.user.role==='Caixa'?'pdv':'dashboard')};if(!session)return <TelaLogin onLogin={login}/>;const employee=session.user.role==='Caixa';const common={token:session.token,requisitar,formatarMoeda,Pagina};const content={dashboard:<Painel {...common}/>,cash:<Caixa {...common}/>,pdv:<Vendas {...common}/>,products:<CatalogoProdutos {...common}/>,stock:<Estoque {...common}/>,employees:<Funcionarios {...common}/>};const menu = employee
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
