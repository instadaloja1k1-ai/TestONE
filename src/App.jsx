import React, { useState, useEffect } from 'react';
import { db } from './db';
import {
  LayoutDashboard,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  ClipboardList,
  Users,
  Lock,
  Unlock,
  LogOut,
  Plus,
  Minus,
  Trash2,
  Edit,
  UserCheck,
  AlertCircle,
  TrendingDown,
  X,
  FileText,
  Search
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentTenant, setCurrentTenant] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Super Admin state
  const [tenants, setTenants] = useState([]);
  const [showTenantModal, setShowTenantModal] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [tenantName, setTenantName] = useState('');
  const [tenantOwnerEmail, setTenantOwnerEmail] = useState('');
  const [tenantPrice, setTenantPrice] = useState(99.90);
  const [tenantPlan, setTenantPlan] = useState('Mensal');

  // Shop Admin state
  const [products, setProducts] = useState([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productName, setProductName] = useState('');
  const [productSku, setProductSku] = useState('');
  const [productCost, setProductCost] = useState('');
  const [productSale, setProductSale] = useState('');
  const [productStock, setProductStock] = useState('');

  // Cash Register (Caixa) state
  const [activeCaixa, setActiveCaixa] = useState(null);
  const [showOpenCaixaModal, setShowOpenCaixaModal] = useState(false);
  const [showCloseCaixaModal, setShowCloseCaixaModal] = useState(false);
  const [caixaInitialBalance, setCaixaInitialBalance] = useState('');
  const [caixaActualBalance, setCaixaActualBalance] = useState('');
  const [caixaCloseDescription, setCaixaCloseDescription] = useState('');
  
  // Transaction (Venda/Despesa) state
  const [cart, setCart] = useState([]);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseTotal, setExpenseTotal] = useState('');
  const [expenseDescription, setExpenseDescription] = useState('');
  
  // Checkout & Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('dinheiro');
  const [amountReceived, setAmountReceived] = useState('');
  
  // Dashboard & Reports data
  const [dashboardData, setDashboardData] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [caixasHistory, setCaixasHistory] = useState([]);
  const [transactions, setTransactions] = useState([]);

  // Se já houver usuário no session, carregar
  useEffect(() => {
    const sessionUser = sessionStorage.getItem('gi_user');
    const sessionTenant = sessionStorage.getItem('gi_tenant');
    if (sessionUser) {
      const parsedUser = JSON.parse(sessionUser);
      setCurrentUser(parsedUser);
      if (parsedUser.role === 'super_admin') {
        setTenants(db.getTenants());
        setActiveTab('tenants');
      } else if (parsedUser.role === 'shop_admin' && sessionTenant) {
        const parsedTenant = JSON.parse(sessionTenant);
        // Atualiza dados mais recentes daquele tenant
        const latestTenants = db.getTenants();
        const latestTenant = latestTenants.find(t => t.id === parsedTenant.id);
        setCurrentTenant(latestTenant);
        loadShopData(latestTenant.id);
      }
    }
  }, []);

  // Atalho de teclado para finalizar venda (F2)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F2' && activeTab === 'pos' && cart.length > 0 && !showCheckoutModal) {
        e.preventDefault();
        handleCheckoutOpen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, cart, showCheckoutModal]);

  const loadShopData = (tenantId) => {
    setProducts(db.getProducts(tenantId));
    setActiveCaixa(db.getActiveCaixa(tenantId));
    setDashboardData(db.getDashboardData(tenantId));
    setMonthlyReport(db.getMonthlyReport(tenantId));
    setCaixasHistory(db.getCaixasHistory(tenantId));
    setTransactions(db.getTransactions(tenantId));
  };

  // Auth Handlers
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    
    const res = db.login(loginEmail, loginPassword);
    if (res.success) {
      setCurrentUser(res.user);
      sessionStorage.setItem('gi_user', JSON.stringify(res.user));
      
      if (res.user.role === 'super_admin') {
        setTenants(db.getTenants());
        setActiveTab('tenants');
      } else {
        setCurrentTenant(res.tenant);
        sessionStorage.setItem('gi_tenant', JSON.stringify(res.tenant));
        loadShopData(res.tenant.id);
        setActiveTab('dashboard');
      }
    } else {
      setLoginError(res.message);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentTenant(null);
    sessionStorage.clear();
    setLoginEmail('');
    setLoginPassword('');
  };

  // Super Admin Handlers
  const handleSaveTenant = (e) => {
    e.preventDefault();
    const payload = {
      id: selectedTenant ? selectedTenant.id : undefined,
      name: tenantName,
      ownerEmail: tenantOwnerEmail,
      price: parseFloat(tenantPrice),
      plan: tenantPlan,
      status: selectedTenant ? selectedTenant.status : 'active',
      lastPayment: selectedTenant ? selectedTenant.lastPayment : new Date().toISOString().split('T')[0],
      nextDue: selectedTenant ? selectedTenant.nextDue : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
    db.saveTenant(payload);
    setTenants(db.getTenants());
    setShowTenantModal(false);
    setSelectedTenant(null);
  };

  const handleToggleTenant = (id) => {
    db.toggleTenantStatus(id);
    setTenants(db.getTenants());
  };

  const handleDeleteTenant = (id) => {
    if (confirm('Tem certeza que deseja excluir esta empresa parceira do SaaS?')) {
      db.deleteTenant(id);
      setTenants(db.getTenants());
    }
  };

  const openNewTenantModal = () => {
    setSelectedTenant(null);
    setTenantName('');
    setTenantOwnerEmail('');
    setTenantPrice(99.90);
    setTenantPlan('Mensal');
    setShowTenantModal(true);
  };

  const openEditTenantModal = (tenant) => {
    setSelectedTenant(tenant);
    setTenantName(tenant.name);
    setTenantOwnerEmail(tenant.ownerEmail);
    setTenantPrice(tenant.price);
    setTenantPlan(tenant.plan);
    setShowTenantModal(true);
  };

  // Shop Product Handlers
  const handleSaveProduct = (e) => {
    e.preventDefault();
    const payload = {
      id: selectedProduct ? selectedProduct.id : undefined,
      tenantId: currentTenant.id,
      name: productName,
      sku: productSku,
      costPrice: parseFloat(productCost),
      salePrice: parseFloat(productSale),
      stock: parseInt(productStock)
    };
    db.saveProduct(payload);
    loadShopData(currentTenant.id);
    setShowProductModal(false);
    setSelectedProduct(null);
  };

  const handleDeleteProduct = (id) => {
    if (confirm('Deseja excluir este produto?')) {
      db.deleteProduct(id);
      loadShopData(currentTenant.id);
    }
  };

  const openNewProductModal = () => {
    setSelectedProduct(null);
    setProductName('');
    setProductSku('');
    setProductCost('');
    setProductSale('');
    setProductStock('');
    setShowProductModal(true);
  };

  const openEditProductModal = (prod) => {
    setSelectedProduct(prod);
    setProductName(prod.name);
    setProductSku(prod.sku);
    setProductCost(prod.costPrice);
    setProductSale(prod.salePrice);
    setProductStock(prod.stock);
    setShowProductModal(true);
  };

  // Cashier Handlers
  const handleOpenCaixa = (e) => {
    e.preventDefault();
    db.openCaixa(currentTenant.id, caixaInitialBalance);
    loadShopData(currentTenant.id);
    setShowOpenCaixaModal(false);
    setCaixaInitialBalance('');
  };

  const handleCloseCaixa = (e) => {
    e.preventDefault();
    db.closeCaixa(activeCaixa.id, caixaActualBalance, caixaCloseDescription);
    loadShopData(currentTenant.id);
    setShowCloseCaixaModal(false);
    setCaixaActualBalance('');
    setCaixaCloseDescription('');
  };

  // Sales and POS flow
  const handleAddToCart = (product) => {
    if (!activeCaixa) {
      alert('Você precisa abrir o caixa para realizar vendas!');
      return;
    }
    if (product.stock <= 0) {
      alert('Produto sem estoque disponível!');
      return;
    }
    let updatedCart;
    const idx = cart.findIndex(item => item.id === product.id);
    if (idx !== -1) {
      if (cart[idx].quantity >= product.stock) {
        alert('Quantidade excede o estoque disponível!');
        return;
      }
      updatedCart = [...cart];
      updatedCart[idx].quantity += 1;
    } else {
      updatedCart = [...cart, { ...product, quantity: 1 }];
    }
    setCart(updatedCart);
  };

  const handleUpdateCartQty = (productId, change) => {
    const idx = cart.findIndex(item => item.id === productId);
    if (idx !== -1) {
      const newCart = [...cart];
      newCart[idx].quantity += change;
      if (newCart[idx].quantity <= 0) {
        newCart.splice(idx, 1);
      } else {
        const prod = products.find(p => p.id === productId);
        if (newCart[idx].quantity > prod.stock) {
          alert('Quantidade máxima atingida!');
          return;
        }
      }
      setCart(newCart);
    }
  };

  const handleCheckoutOpen = () => {
    if (cart.length === 0) return;
    setPaymentMethod('dinheiro');
    setAmountReceived('');
    setShowCheckoutModal(true);
  };

  const handleConfirmCheckout = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const total = cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0);

    if (paymentMethod === 'dinheiro') {
      const received = parseFloat(amountReceived) || 0;
      if (received < total) {
        alert('Valor recebido é menor que o total da venda!');
        return;
      }
    }

    const transaction = {
      type: 'venda',
      total,
      paymentMethod,
      amountReceived: paymentMethod === 'dinheiro' ? parseFloat(amountReceived) : total,
      change: paymentMethod === 'dinheiro' ? (parseFloat(amountReceived) - total) : 0,
      items: cart.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        salePrice: item.salePrice,
        costPrice: item.costPrice
      }))
    };

    db.addTransaction(currentTenant.id, transaction);
    setCart([]);
    setShowCheckoutModal(false);
    loadShopData(currentTenant.id);

    if (paymentMethod === 'dinheiro') {
      const troco = parseFloat(amountReceived) - total;
      alert(`Venda finalizada com sucesso! Troco: ${formatCurrency(troco)}`);
    } else {
      alert('Venda finalizada com sucesso!');
    }
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!activeCaixa) {
      alert('É necessário abrir o caixa para registrar despesas/sangrias.');
      return;
    }
    const transaction = {
      type: 'despesa',
      total: parseFloat(expenseTotal),
      description: expenseDescription
    };
    db.addTransaction(currentTenant.id, transaction);
    setShowExpenseModal(false);
    setExpenseTotal('');
    setExpenseDescription('');
    loadShopData(currentTenant.id);
    alert('Despesa registrada no caixa com sucesso.');
  };

  // Helper formatting currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
  };

  // Form input live calculations
  const calculatedProfit = productSale && productCost ? parseFloat(productSale) - parseFloat(productCost) : 0;
  const calculatedMargin = productSale && parseFloat(productSale) > 0 ? (calculatedProfit / parseFloat(productSale)) * 100 : 0;

  // Filtragem de produtos por busca de nome/SKU
  const filteredProducts = products.filter(prod =>
    prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prod.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="app-container">
      {/* Background Orbs */}
      <div className="bg-glow-container">
        <div className="bg-glow-1"></div>
        <div className="bg-glow-2"></div>
      </div>

      {!currentUser ? (
        // LOGIN PAGE
        <div className="login-container">
          <div className="login-card">
            <div className="login-logo">
              <div className="logo-badge">G.I</div>
            </div>
            <h2 className="login-title">GestãoInteligente</h2>
            <p className="login-subtitle">Acesse o PWA do seu comércio</p>
            
            {loginError && <div className="login-error">{loginError}</div>}
            
            <form onSubmit={handleLogin}>
              <div className="form-group" style={{ textAlign: 'left' }}>
                <label className="form-label">E-mail</label>
                <input
                  type="email"
                  className="form-input"
                  required
                  placeholder="ex: loja1@teste.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
              
              <div className="form-group" style={{ textAlign: 'left' }}>
                <label className="form-label">Senha</label>
                <input
                  type="password"
                  className="form-input"
                  required
                  placeholder="Sua senha de acesso"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>
              
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}>
                Entrar no Sistema
              </button>
            </form>

            <div className="demo-credentials">
              <h4 className="demo-title">Credenciais de Teste:</h4>
              <p className="demo-row">🔑 <strong>Super Admin:</strong> admin@saas.com / 123</p>
              <p className="demo-row">🔑 <strong>Loja Ativa (Parceiro):</strong> loja1@teste.com / 123</p>
              <p className="demo-row">🔑 <strong>Loja Bloqueada:</strong> loja2@teste.com / 123</p>
            </div>
          </div>
        </div>
      ) : (
        // DASHBOARD / MAIN PORTAL
        <>
          {/* SIDEBAR NAVIGATION */}
          <aside className="sidebar">
            <div className="sidebar-logo">
              <div className="logo-badge">G.I</div>
              <span className="logo-text">GestãoInteligente</span>
            </div>

            <nav style={{ flexGrow: 1 }}>
              <ul className="menu-list">
                {currentUser.role === 'super_admin' ? (
                  <>
                    <li>
                      <button
                        onClick={() => setActiveTab('tenants')}
                        className={`menu-item-btn ${activeTab === 'tenants' ? 'active' : ''}`}
                      >
                        <Users className="menu-item-icon" />
                        <span>Empresas (SaaS)</span>
                      </button>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`menu-item-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                      >
                        <LayoutDashboard className="menu-item-icon" />
                        <span>Dashboard</span>
                      </button>
                    </li>
                    <li>
                      <button
                        onClick={() => setActiveTab('pos')}
                        className={`menu-item-btn ${activeTab === 'pos' ? 'active' : ''}`}
                      >
                        <ShoppingBag className="menu-item-icon" />
                        <span>Vender (Frente Caixa)</span>
                      </button>
                    </li>
                    <li>
                      <button
                        onClick={() => setActiveTab('caixa')}
                        className={`menu-item-btn ${activeTab === 'caixa' ? 'active' : ''}`}
                      >
                        <DollarSign className="menu-item-icon" />
                        <span>Controle de Caixa</span>
                      </button>
                    </li>
                    <li>
                      <button
                        onClick={() => setActiveTab('products')}
                        className={`menu-item-btn ${activeTab === 'products' ? 'active' : ''}`}
                      >
                        <ClipboardList className="menu-item-icon" />
                        <span>Produtos</span>
                      </button>
                    </li>
                    <li>
                      <button
                        onClick={() => setActiveTab('reports')}
                        className={`menu-item-btn ${activeTab === 'reports' ? 'active' : ''}`}
                      >
                        <FileText className="menu-item-icon" />
                        <span>Relatório Mensal</span>
                      </button>
                    </li>
                  </>
                )}
              </ul>
            </nav>

            <div className="sidebar-footer">
              <div className="user-info-card">
                <div className="user-avatar">
                  {currentUser.name ? currentUser.name.substring(0, 2).toUpperCase() : 'GI'}
                </div>
                <div className="user-meta">
                  <p className="user-name">{currentUser.name}</p>
                  <p className="user-role">
                    {currentUser.role === 'super_admin' ? 'Super Admin' : currentTenant?.name}
                  </p>
                </div>
              </div>
              
              <button onClick={handleLogout} className="btn-logout">
                <LogOut size={16} />
                <span>Sair</span>
              </button>
            </div>
          </aside>

          {/* MAIN PAGE AREA */}
          <main className="main-content">
            {/* SUPER ADMIN: CLIENT COMPANIES */}
            {currentUser.role === 'super_admin' && activeTab === 'tenants' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <div>
                    <h2 className="page-title">Painel Administrativo SaaS</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Gerencie as empresas clientes e controle o status de pagamento das mensalidades</p>
                  </div>
                  <button onClick={openNewTenantModal} className="btn-accent">
                    <Plus size={18} />
                    Nova Empresa
                  </button>
                </div>

                <div className="glass-card table-responsive" style={{ padding: '1.5rem' }}>
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th>Nome da Empresa</th>
                        <th>E-mail do Dono</th>
                        <th>Plano</th>
                        <th>Valor Mensal</th>
                        <th>Próximo Vencimento</th>
                        <th>Mensalidade</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tenants.map((tenant) => (
                        <tr key={tenant.id}>
                          <td style={{ fontWeight: 600 }}>{tenant.name}</td>
                          <td>{tenant.ownerEmail}</td>
                          <td><span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.03)', color: '#ffffff' }}>{tenant.plan}</span></td>
                          <td>{formatCurrency(tenant.price)}</td>
                          <td>{new Date(tenant.nextDue).toLocaleDateString('pt-BR')}</td>
                          <td>
                            <span className={`badge ${tenant.status === 'active' ? 'active' : 'inactive'}`}>
                              {tenant.status === 'active' ? 'Em dia (Ativa)' : 'Inadimplente (Bloqueada)'}
                            </span>
                          </td>
                          <td>
                            <div className="action-cell">
                              <button
                                onClick={() => handleToggleTenant(tenant.id)}
                                className="btn-icon status"
                                title={tenant.status === 'active' ? 'Bloquear Empresa' : 'Ativar Empresa'}
                              >
                                {tenant.status === 'active' ? <Lock size={16} /> : <Unlock size={16} />}
                              </button>
                              <button
                                onClick={() => openEditTenantModal(tenant)}
                                className="btn-icon edit"
                                title="Editar Plano"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteTenant(tenant.id)}
                                className="btn-icon delete"
                                title="Excluir Empresa"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TENANT ADMIN: DASHBOARD */}
            {currentUser.role === 'shop_admin' && activeTab === 'dashboard' && dashboardData && (
              <div>
                <h2 className="page-title">Dashboard de Lucros</h2>
                <p className="page-subtitle">Acompanhe a saúde financeira da sua loja em tempo real</p>

                {/* Stat Grid */}
                <div className="stat-grid">
                  <div className="stat-card accent">
                    <div className="stat-header">
                      <span className="stat-title">Faturamento Total</span>
                      <div className="stat-icon-wrapper">
                        <TrendingUp size={20} />
                      </div>
                    </div>
                    <div className="stat-value">{formatCurrency(dashboardData.totalSales)}</div>
                    <p className="stat-trend">Registrado neste mês</p>
                  </div>

                  <div className="stat-card danger">
                    <div className="stat-header">
                      <span className="stat-title">Despesas & Custos</span>
                      <div className="stat-icon-wrapper">
                        <TrendingDown size={20} />
                      </div>
                    </div>
                    <div className="stat-value">{formatCurrency(dashboardData.totalCostOfSales + dashboardData.totalExpenses)}</div>
                    <p className="stat-trend">Custo de Mercadoria + Despesas Caixa</p>
                  </div>

                  <div className="stat-card success">
                    <div className="stat-header">
                      <span className="stat-title">Lucro Líquido Real</span>
                      <div className="stat-icon-wrapper">
                        <DollarSign size={20} />
                      </div>
                    </div>
                    <div className="stat-value">{formatCurrency(dashboardData.netProfit)}</div>
                    <p className="stat-trend">Faturamento menos Custos Totais</p>
                  </div>

                  <div className="stat-card warning">
                    <div className="stat-header">
                      <span className="stat-title">Margem Média</span>
                      <div className="stat-icon-wrapper">
                        <LayoutDashboard size={20} />
                      </div>
                    </div>
                    <div className="stat-value">{dashboardData.margin.toFixed(1)}%</div>
                    <p className="stat-trend">Média sobre as vendas</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
                  {/* Sales chart */}
                  <div className="glass-card">
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.15rem' }}>Evolução de Vendas Recentes</h3>
                    {dashboardData.chartData.length > 0 ? (
                      <div>
                        <div className="bar-chart">
                          {dashboardData.chartData.map((day, idx) => {
                            const maxVal = Math.max(...dashboardData.chartData.map(d => d.value));
                            const heightPercentage = maxVal > 0 ? (day.value / maxVal) * 80 + 10 : 5;
                            return (
                              <div className="bar-col" key={idx}>
                                <div
                                  className="bar-body"
                                  style={{ height: `${heightPercentage}%` }}
                                  data-val={formatCurrency(day.value)}
                                ></div>
                                <span className="bar-label">{day.name}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem 0' }}>Sem vendas registradas nos últimos dias.</p>
                    )}
                  </div>

                  {/* Stock Alerts & Stats */}
                  <div className="glass-card">
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.15rem' }}>Alertas de Estoque Crítico</h3>
                    
                    {dashboardData.lowStockAlerts.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {dashboardData.lowStockAlerts.map(prod => (
                          <div
                            key={prod.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '0.75rem 1rem',
                              background: 'rgba(239, 68, 68, 0.05)',
                              border: '1px solid rgba(239, 68, 68, 0.12)',
                              borderRadius: '10px'
                            }}
                          >
                            <div>
                              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{prod.name}</p>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SKU: {prod.sku}</span>
                            </div>
                            <span className="badge inactive" style={{ fontWeight: '800' }}>{prod.stock} un</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                        <div style={{ color: 'var(--success)', marginBottom: '0.5rem' }}><UserCheck size={32} style={{ margin: '0 auto' }} /></div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Todos os seus produtos estão com estoque em dia!</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TENANT ADMIN: POS (VENDER) */}
            {currentUser.role === 'shop_admin' && activeTab === 'pos' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <div>
                    <h2 className="page-title">Frente de Caixa (PDV)</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Registre vendas rapidamente selecionando os produtos cadastrados</p>
                  </div>
                  {!activeCaixa ? (
                    <span className="badge inactive" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>📦 Caixa Fechado</span>
                  ) : (
                    <span className="badge active" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>🔓 Caixa Aberto</span>
                  )}
                </div>

                {!activeCaixa ? (
                  <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <AlertCircle size={48} style={{ color: 'var(--warning)', margin: '0 auto 1.5rem' }} />
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.4rem' }}>O caixa está fechado!</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', maxWidth: '450px', marginLeft: 'auto', marginRight: 'auto' }}>
                      É necessário realizar a abertura do caixa com um saldo inicial antes de registrar qualquer venda no sistema.
                    </p>
                    <button onClick={() => setActiveTab('caixa')} className="btn-accent">
                      Ir para Controle de Caixa
                    </button>
                  </div>
                ) : (
                  <div className="pos-grid">
                    {/* Products selector */}
                    <div className="glass-card" style={{ height: '620px', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ fontSize: '1.1rem' }}>Clique no produto para vender</h3>
                      </div>
                      
                      {/* Barra de busca com lupa */}
                      <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                          type="text"
                          placeholder="Buscar produtos por nome ou SKU..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="form-input"
                          style={{ paddingLeft: '2.5rem' }}
                        />
                        {searchTerm && (
                          <button
                            onClick={() => setSearchTerm('')}
                            style={{
                              position: 'absolute',
                              right: '12px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-muted)',
                              cursor: 'pointer'
                            }}
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>

                      <div className="pos-products">
                        {filteredProducts.map(prod => (
                          <div
                            key={prod.id}
                            onClick={() => handleAddToCart(prod)}
                            className="pos-product-card"
                          >
                            <span className="pos-product-name">{prod.name}</span>
                            <div>
                              <span className="pos-product-stock">Estoque: {prod.stock}</span>
                              <p className="pos-product-price">{formatCurrency(prod.salePrice)}</p>
                            </div>
                          </div>
                        ))}
                        {filteredProducts.length === 0 && (
                          <p style={{ color: 'var(--text-muted)', gridColumn: '1/-1', textAlign: 'center', paddingTop: '4rem' }}>
                            {products.length === 0 ? 'Nenhum produto cadastrado.' : 'Nenhum produto encontrado para a busca.'}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Cart / Sale invoice summary */}
                    <div className="glass-card pos-cart">
                      <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Cupom de Venda Atual</h3>
                      
                      <div className="cart-items">
                        {cart.map(item => (
                          <div className="cart-item" key={item.id}>
                            <div>
                              <p className="cart-item-name">{item.name}</p>
                              <span className="cart-item-price">
                                {item.quantity} x {formatCurrency(item.salePrice)}
                              </span>
                            </div>
                            <div className="cart-item-qty">
                              <button onClick={() => handleUpdateCartQty(item.id, -1)} className="btn-icon">
                                <Minus size={14} />
                              </button>
                              <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                              <button onClick={() => handleUpdateCartQty(item.id, 1)} className="btn-icon">
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                        {cart.length === 0 && (
                          <div style={{ textAlign: 'center', paddingTop: '6rem', color: 'var(--text-muted)' }}>
                            <ShoppingBag size={36} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                            <p>O cupom de venda está vazio.</p>
                          </div>
                        )}
                      </div>

                      <div className="cart-summary">
                        <div className="cart-summary-row">
                          <span>Subtotal</span>
                          <span>{formatCurrency(cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0))}</span>
                        </div>
                        <div className="cart-summary-row" style={{ fontWeight: 'bold', fontSize: '1.2rem', marginTop: '0.5rem' }}>
                          <span>Total</span>
                          <span className="cart-total">
                            {formatCurrency(cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0))}
                          </span>
                        </div>

                        <button
                          onClick={handleCheckoutOpen}
                          disabled={cart.length === 0}
                          className="btn-accent"
                          style={{ width: '100%', justifyContent: 'center', padding: '1rem', marginTop: '1rem', opacity: cart.length === 0 ? 0.5 : 1 }}
                        >
                          Confirmar Pagamento (F2)
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TENANT ADMIN: CASH REGISTER CONTROL (CAIXA) */}
            {currentUser.role === 'shop_admin' && activeTab === 'caixa' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <div>
                    <h2 className="page-title">Controle de Fluxo de Caixa</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Gerencie as sessões diárias de abertura, fechamento e despesas operacionais</p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    {activeCaixa ? (
                      <>
                        <button onClick={() => setShowExpenseModal(true)} className="btn-secondary">
                          <Minus size={16} />
                          Retirada / Despesa
                        </button>
                        <button onClick={() => { setCaixaActualBalance(''); setCaixaCloseDescription(''); setShowCloseCaixaModal(true); }} className="btn-accent">
                          <Lock size={16} />
                          Fechar Caixa
                        </button>
                      </>
                    ) : (
                      <button onClick={() => { setCaixaInitialBalance(''); setShowOpenCaixaModal(true); }} className="btn-primary">
                        <Unlock size={16} />
                        Abrir Caixa do Dia
                      </button>
                    )}
                  </div>
                </div>

                {/* Active Caixa Summary Card */}
                {activeCaixa ? (
                  <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                    <div>
                      <h4 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Status Atual</h4>
                      <span className="badge active" style={{ fontSize: '0.85rem' }}>Caixa Aberto</span>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                        Iniciado em: {new Date(activeCaixa.openedAt).toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div>
                      <h4 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Saldo Inicial</h4>
                      <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{formatCurrency(activeCaixa.initialBalance)}</p>
                    </div>
                    <div>
                      <h4 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Saldo em Caixa Estimado</h4>
                      <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent)' }}>{formatCurrency(activeCaixa.expectedBalance)}</p>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Calculado pelo sistema</span>
                    </div>
                  </div>
                ) : (
                  <div className="alert-box warning">
                    <AlertCircle className="alert-icon" />
                    <div>
                      <h4 className="alert-title">Nenhum caixa está aberto no momento</h4>
                      <p className="alert-description">
                        Por favor, abra o caixa para iniciar o expediente e registrar movimentações de vendas e retiradas financeiras.
                      </p>
                    </div>
                  </div>
                )}

                {/* Financial transactions history list */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', marginTop: '2rem' }}>
                  <div className="glass-card">
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.15rem' }}>Movimentações do Caixa Atual</h3>
                    <div className="table-responsive">
                      <table className="premium-table">
                        <thead>
                          <tr>
                            <th>Data/Hora</th>
                            <th>Tipo</th>
                            <th>Descrição/Itens</th>
                            <th>Valor</th>
                          </tr>
                        </thead>
                        <tbody>
                          {transactions.map(t => (
                            <tr key={t.id}>
                              <td>{new Date(t.date).toLocaleTimeString('pt-BR')}</td>
                              <td>
                                <span className={`badge ${t.type === 'venda' ? 'active' : 'inactive'}`}>
                                  {t.type === 'venda' ? 'Venda' : 'Despesa'}
                                </span>
                              </td>
                              <td>
                                {t.type === 'venda' ? (
                                  <span>
                                    {t.items?.length || 0} produto(s)
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                                      Pagamento: {
                                        t.paymentMethod === 'dinheiro' ? 'Dinheiro' :
                                        t.paymentMethod === 'pix' ? 'PIX' :
                                        t.paymentMethod === 'debito' ? 'Cartão Débito' :
                                        t.paymentMethod === 'credito' ? 'Cartão Crédito' : 'Não especificado'
                                      }
                                    </span>
                                  </span>
                                ) : t.description}
                              </td>
                              <td style={{ fontWeight: 'bold', color: t.type === 'venda' ? 'var(--success)' : 'var(--danger)' }}>
                                {t.type === 'venda' ? '+' : '-'}{formatCurrency(t.total)}
                              </td>
                            </tr>
                          ))}
                          {transactions.length === 0 && (
                            <tr>
                              <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>Sem movimentações recentes.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="glass-card">
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.15rem' }}>Histórico de Fechamento de Caixa</h3>
                    <div className="table-responsive">
                      <table className="premium-table">
                        <thead>
                          <tr>
                            <th>Abertura</th>
                            <th>Fechamento</th>
                            <th>Calculado</th>
                            <th>Diferença</th>
                          </tr>
                        </thead>
                        <tbody>
                          {caixasHistory.map(c => (
                            <tr key={c.id}>
                              <td>{new Date(c.openedAt).toLocaleDateString('pt-BR')}</td>
                              <td>{c.closedAt ? new Date(c.closedAt).toLocaleDateString('pt-BR') : 'Aberto'}</td>
                              <td>{formatCurrency(c.expectedBalance)}</td>
                              <td>
                                {c.closedAt ? (
                                  <span style={{ fontWeight: 'bold', color: c.difference === 0 ? 'var(--success)' : 'var(--danger)' }}>
                                    {c.difference > 0 ? '+' : ''}{formatCurrency(c.difference)}
                                  </span>
                                ) : (
                                  <span style={{ color: 'var(--warning)' }}>Aberto</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TENANT ADMIN: PRODUCTS CATALOG */}
            {currentUser.role === 'shop_admin' && activeTab === 'products' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <div>
                    <h2 className="page-title">Catálogo de Produtos</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Cadastre mercadorias, determine custos, preços de venda e confira a margem de lucro de cada item</p>
                  </div>
                  <button onClick={openNewProductModal} className="btn-accent">
                    <Plus size={18} />
                    Cadastrar Produto
                  </button>
                </div>

                <div className="glass-card table-responsive" style={{ padding: '1.5rem' }}>
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th>Código/SKU</th>
                        <th>Nome do Produto</th>
                        <th>Custo</th>
                        <th>Preço de Venda</th>
                        <th>Estoque</th>
                        <th>Lucro Unitário</th>
                        <th>Margem de Lucro</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(prod => {
                        const unitProfit = prod.salePrice - prod.costPrice;
                        const marginPercent = prod.salePrice > 0 ? (unitProfit / prod.salePrice) * 100 : 0;
                        return (
                          <tr key={prod.id}>
                            <td style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{prod.sku}</td>
                            <td style={{ fontWeight: 600 }}>{prod.name}</td>
                            <td>{formatCurrency(prod.costPrice)}</td>
                            <td style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{formatCurrency(prod.salePrice)}</td>
                            <td>
                              <span className={`badge ${prod.stock < 5 ? 'inactive' : 'active'}`}>
                                {prod.stock} un
                              </span>
                            </td>
                            <td style={{ color: 'var(--success)', fontWeight: 600 }}>{formatCurrency(unitProfit)}</td>
                            <td style={{ fontWeight: 'bold' }}>{marginPercent.toFixed(1)}%</td>
                            <td>
                              <div className="action-cell">
                                <button onClick={() => openEditProductModal(prod)} className="btn-icon edit">
                                  <Edit size={16} />
                                </button>
                                <button onClick={() => handleDeleteProduct(prod.id)} className="btn-icon delete">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {products.length === 0 && (
                        <tr>
                          <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            Nenhum produto cadastrado no catálogo. Comece adicionando um!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TENANT ADMIN: MONTHLY FEEDBACK REPORT */}
            {currentUser.role === 'shop_admin' && activeTab === 'reports' && monthlyReport && (
              <div>
                <h2 className="page-title">Relatório de Desempenho Mensal</h2>
                <p className="page-subtitle">Feedback financeiro automatizado com diagnósticos de lucros e margens</p>

                <div className="glass-card" style={{ padding: '2.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1.5rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1.4rem' }}>{currentTenant.name}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Gerado em: {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</p>
                    </div>
                    <span className={`badge ${monthlyReport.status}`}>
                      {monthlyReport.status === 'success' && 'Excelente'}
                      {monthlyReport.status === 'info' && 'Saudável'}
                      {monthlyReport.status === 'warning' && 'Sem Vendas'}
                      {monthlyReport.status === 'danger' && 'Crítico'}
                    </span>
                  </div>

                  <div className="stat-grid" style={{ marginBottom: '2.5rem' }}>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Faturamento</p>
                      <h4 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{formatCurrency(monthlyReport.sales)}</h4>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Custos de Operação</p>
                      <h4 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--danger)' }}>{formatCurrency(monthlyReport.expenses)}</h4>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Lucro Líquido</p>
                      <h4 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--success)' }}>{formatCurrency(monthlyReport.profit)}</h4>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Rentabilidade</p>
                      <h4 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--accent)' }}>{monthlyReport.margin.toFixed(1)}%</h4>
                    </div>
                  </div>

                  {/* Feedback Message Card */}
                  <div className={`alert-box ${monthlyReport.status}`} style={{ marginBottom: '2rem' }}>
                    <AlertCircle className="alert-icon" style={{ marginTop: '0.2rem' }} />
                    <div>
                      <h4 className="alert-title" style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Diagnóstico Estratégico</h4>
                      <p className="alert-description" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{monthlyReport.message}</p>
                    </div>
                  </div>

                  {/* Operational Recommendations */}
                  <div>
                    <h4 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Plano de Ação Sugerido:</h4>
                    <ul className="bullet-list" style={{ paddingLeft: '1.5rem', fontSize: '0.95rem' }}>
                      {monthlyReport.actionItems.map((item, idx) => (
                        <li key={idx} style={{ marginBottom: '0.75rem', lineHeight: '1.5' }}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  
                  {monthlyReport.totalDivergences > 0 && (
                    <div className="alert-box danger" style={{ marginTop: '2rem', padding: '1rem 1.25rem' }}>
                      <AlertCircle className="alert-icon" />
                      <div>
                        <h4 className="alert-title">Auditoria Recomendada</h4>
                        <p className="alert-description">
                          Divergências de caixa de {formatCurrency(monthlyReport.totalDivergences)} foram acumuladas este mês. Recomenda-se realizar contagens de gaveta e conciliação minuciosa com os operadores de turno.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </main>
        </>
      )}

      {/* ========================================================================= */}
      {/* MODAL FORMS AREA */}
      {/* ========================================================================= */}

      {/* MODAL: NEW / EDIT TENANT (SaaS) */}
      {showTenantModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">{selectedTenant ? 'Editar Empresa SaaS' : 'Cadastrar Nova Empresa SaaS'}</h3>
              <button onClick={() => setShowTenantModal(false)} className="btn-icon">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveTenant}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Nome da Empresa</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ex: Supermercado Central"
                    value={tenantName}
                    onChange={(e) => setTenantName(e.target.value)}
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">E-mail do Proprietário</label>
                  <input
                    type="email"
                    className="form-input"
                    required
                    placeholder="Ex: carlos@central.com"
                    value={tenantOwnerEmail}
                    onChange={(e) => setTenantOwnerEmail(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Valor Mensalidade (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      required
                      placeholder="99.90"
                      value={tenantPrice}
                      onChange={(e) => setTenantPrice(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Plano contratado</label>
                    <select
                      className="form-select"
                      value={tenantPlan}
                      onChange={(e) => setTenantPlan(e.target.value)}
                    >
                      <option value="Mensal">Mensal</option>
                      <option value="Semestral">Semestral</option>
                      <option value="Anual">Anual</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" onClick={() => setShowTenantModal(false)} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-accent">Salvar Empresa</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NEW / EDIT PRODUCT */}
      {showProductModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">{selectedProduct ? 'Editar Produto' : 'Cadastrar Novo Produto'}</h3>
              <button onClick={() => setShowProductModal(false)} className="btn-icon">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveProduct}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Nome do Produto</label>
                    <input
                      type="text"
                      className="form-input"
                      required
                      placeholder="Ex: Arroz Integral 5kg"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Código / SKU</label>
                    <input
                      type="text"
                      className="form-input"
                      required
                      placeholder="Ex: ARR001"
                      value={productSku}
                      onChange={(e) => setProductSku(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Valor de Custo (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      required
                      placeholder="0.00"
                      value={productCost}
                      onChange={(e) => setProductCost(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Valor de Venda (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      required
                      placeholder="0.00"
                      value={productSale}
                      onChange={(e) => setProductSale(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Estoque Inicial (unidades)</label>
                  <input
                    type="number"
                    className="form-input"
                    required
                    placeholder="Ex: 50"
                    value={productStock}
                    onChange={(e) => setProductStock(e.target.value)}
                  />
                </div>

                {/* Real-time Profit Preview */}
                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px dashed var(--border-light)',
                    borderRadius: '10px',
                    padding: '1rem',
                    marginTop: '1rem'
                  }}
                >
                  <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Cálculo de Margem Real-Time</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lucro Unitário</span>
                      <p style={{ fontWeight: 'bold', color: calculatedProfit > 0 ? 'var(--success)' : 'var(--text-primary)' }}>
                        {formatCurrency(calculatedProfit)}
                      </p>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Margem de Lucro %</span>
                      <p style={{ fontWeight: 'bold', color: calculatedMargin > 0 ? 'var(--accent)' : 'var(--text-primary)' }}>
                        {calculatedMargin.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" onClick={() => setShowProductModal(false)} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-accent">Salvar Produto</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: OPEN CAIXA */}
      {showOpenCaixaModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">Abrir Caixa do Dia</h3>
              <button onClick={() => setShowOpenCaixaModal(false)} className="btn-icon">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleOpenCaixa}>
              <div className="modal-body">
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  Defina o saldo de abertura na gaveta para troco.
                </p>
                <div className="form-group">
                  <label className="form-label">Saldo Inicial em Dinheiro (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    required
                    placeholder="0.00"
                    value={caixaInitialBalance}
                    onChange={(e) => setCaixaInitialBalance(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" onClick={() => setShowOpenCaixaModal(false)} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-primary">Abrir Caixa</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CLOSE CAIXA */}
      {showCloseCaixaModal && activeCaixa && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">Fechar Turno do Caixa</h3>
              <button onClick={() => setShowCloseCaixaModal(false)} className="btn-icon">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCloseCaixa}>
              <div className="modal-body">
                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px dashed var(--border-light)',
                    borderRadius: '10px',
                    padding: '1rem',
                    marginBottom: '1.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Saldo Inicial:</span>
                    <span style={{ fontWeight: 'bold' }}>{formatCurrency(activeCaixa.initialBalance)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 'bold' }}>
                    <span style={{ color: 'var(--text-primary)' }}>Saldo Esperado em Caixa:</span>
                    <span style={{ color: 'var(--accent)' }}>{formatCurrency(activeCaixa.expectedBalance)}</span>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Saldo Físico Contado (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    required
                    placeholder="0.00"
                    value={caixaActualBalance}
                    onChange={(e) => setCaixaActualBalance(e.target.value)}
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem' }}>
                    Insira o valor exato que você contou na gaveta de dinheiro.
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Observações do Fechamento</label>
                  <textarea
                    className="form-input"
                    placeholder="Ex: Diferença de R$2,00 por conta de troco."
                    rows="3"
                    value={caixaCloseDescription}
                    onChange={(e) => setCaixaCloseDescription(e.target.value)}
                    style={{ resize: 'none' }}
                  ></textarea>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" onClick={() => setShowCloseCaixaModal(false)} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-accent">Confirmar Fechamento</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD EXPENSE / SANGRIAS */}
      {showExpenseModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">Registrar Despesa / Sangria de Caixa</h3>
              <button onClick={() => setShowExpenseModal(false)} className="btn-icon">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddExpense}>
              <div className="modal-body">
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  Retiradas para pagamentos rápidos (ex: fornecedor, motoboy, sacolas) reduzem o caixa atual.
                </p>
                
                <div className="form-group">
                  <label className="form-label">Valor da Retirada (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    required
                    placeholder="0.00"
                    value={expenseTotal}
                    onChange={(e) => setExpenseTotal(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Descrição / Destinatário</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ex: Compra de sacolas plásticas"
                    value={expenseDescription}
                    onChange={(e) => setExpenseDescription(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" onClick={() => setShowExpenseModal(false)} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-accent">Confirmar Retirada</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CHECKOUT / SELEÇÃO DE PAGAMENTO */}
      {showCheckoutModal && (
        <div className="modal-overlay">
          <div className="modal-container" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Finalizar Venda</h3>
              <button onClick={() => setShowCheckoutModal(false)} className="btn-icon">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleConfirmCheckout}>
              <div className="modal-body">
                {/* Resumo do Valor */}
                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px dashed var(--border-light)',
                    borderRadius: '10px',
                    padding: '1.25rem',
                    marginBottom: '1.5rem',
                    textAlign: 'center'
                  }}
                >
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total a Pagar</span>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent)', marginTop: '0.25rem' }}>
                    {formatCurrency(cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0))}
                  </p>
                </div>

                {/* Seletor de Forma de Pagamento */}
                <div className="form-group">
                  <label className="form-label">Forma de Pagamento</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    {[
                      { id: 'dinheiro', label: '💵 Dinheiro' },
                      { id: 'pix', label: '⚡ PIX' },
                      { id: 'debito', label: '💳 Cartão de Débito' },
                      { id: 'credito', label: '💳 Cartão de Crédito' }
                    ].map(method => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(method.id);
                          if (method.id !== 'dinheiro') setAmountReceived('');
                        }}
                        style={{
                          padding: '1rem',
                          borderRadius: '8px',
                          border: '1px solid',
                          borderColor: paymentMethod === method.id ? 'var(--accent)' : 'var(--border-light)',
                          background: paymentMethod === method.id ? 'rgba(0, 240, 255, 0.08)' : 'rgba(255,255,255,0.01)',
                          color: paymentMethod === method.id ? '#ffffff' : 'var(--text-secondary)',
                          fontWeight: '600',
                          fontSize: '0.9rem',
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'var(--transition)'
                        }}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Campos Especiais para Dinheiro */}
                {paymentMethod === 'dinheiro' && (
                  <div style={{ marginTop: '1.25rem', animation: 'fadeIn 0.2s ease' }}>
                    <div className="form-group">
                      <label className="form-label">Valor Recebido (R$)</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-input"
                        required
                        placeholder="Ex: 50.00"
                        value={amountReceived}
                        onChange={(e) => setAmountReceived(e.target.value)}
                        autoFocus
                      />
                    </div>

                    {/* Troco */}
                    {parseFloat(amountReceived) > 0 && (
                      <div
                        style={{
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid var(--border-light)',
                          borderRadius: '8px',
                          padding: '0.75rem 1rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Troco a devolver:</span>
                        <span
                          style={{
                            fontWeight: 'bold',
                            fontSize: '1.15rem',
                            color: (parseFloat(amountReceived) - cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0)) >= 0 ? 'var(--success)' : 'var(--danger)'
                          }}
                        >
                          {(() => {
                            const total = cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0);
                            const changeVal = parseFloat(amountReceived) - total;
                            return formatCurrency(changeVal);
                          })()}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowCheckoutModal(false)} className="btn-secondary">
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-accent"
                  disabled={paymentMethod === 'dinheiro' && (parseFloat(amountReceived) || 0) < cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0)}
                  style={{
                    opacity: (paymentMethod === 'dinheiro' && (parseFloat(amountReceived) || 0) < cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0)) ? 0.5 : 1
                  }}
                >
                  Finalizar Venda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
