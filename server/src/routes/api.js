import { Router } from 'express';
import { requireAuth, allow } from '../middlewares/auth.js';
import { asyncRoute } from '../middlewares/errors.js';
import * as cad from '../controllers/cadastrosController.js';
import * as vendas from '../controllers/vendasController.js';

const router = Router();
const gestores = allow('Gerente','Administrador');
const operadores = allow('Caixa','Gerente','Administrador');
const executar = asyncRoute;

router.get('/health',executar(vendas.health));
router.post('/auth/login',executar(cad.login));
router.get('/auth/me',requireAuth,(req,res)=>res.json(req.user));

router.get('/categories',requireAuth,gestores,executar(cad.listarCategorias));
router.post('/categories',requireAuth,gestores,executar(cad.criarCategoria));
router.get('/employees',requireAuth,gestores,executar(cad.listarFuncionarios));
router.post('/employees',requireAuth,gestores,executar(cad.criarFuncionario));
router.post('/stock/entry',requireAuth,gestores,executar(cad.entradaEstoque));
router.get('/products',requireAuth,executar(cad.listarProdutos));
router.get('/products/:id',requireAuth,gestores,executar(cad.buscarProduto));
router.post('/products',requireAuth,gestores,executar(cad.criarProduto));
router.put('/products/:id',requireAuth,gestores,executar(cad.atualizarProduto));
router.delete('/products/:id',requireAuth,gestores,executar(cad.desativarProduto));

router.use('/cash',requireAuth,gestores);
router.get('/cash/current',executar(vendas.caixaAtual));
router.post('/cash/open',executar(vendas.abrirCaixa));
router.post('/cash/movements',executar(vendas.movimentarCaixa));
router.get('/cash/shifts/:id/summary',executar(vendas.resumoCaixa));
router.get('/cash/shifts/:id/closing',executar(vendas.consultarFechamento));
router.post('/cash/shifts/:id/close',executar(vendas.fecharCaixa));

router.use('/sales',requireAuth,operadores);
router.post('/sales',executar(vendas.criarVenda));
router.get('/sales/:id',executar(vendas.buscarVenda));
router.post('/sales/:id/items',executar(vendas.validarVendaAberta),executar(vendas.validarItensEditaveis),executar(vendas.adicionarItem));
router.put('/sales/:id/items/:itemId',executar(vendas.validarVendaAberta),executar(vendas.validarItensEditaveis),executar(vendas.atualizarItem));
router.delete('/sales/:id/items/:itemId',executar(vendas.validarVendaAberta),executar(vendas.validarItensEditaveis),executar(vendas.cancelarItem));
router.post('/sales/:id/payments',executar(vendas.validarVendaAberta),executar(vendas.pagarVenda));
router.post('/sales/:id/finalize',executar(vendas.validarVendaAberta),executar(vendas.finalizar));
router.post('/sales/:id/cancel',gestores,executar(vendas.cancelarVenda));
router.get('/dashboard',requireAuth,gestores,executar(vendas.dashboard));
router.get('/payment-methods',requireAuth,operadores,executar(vendas.formasPagamento));

export default router;
