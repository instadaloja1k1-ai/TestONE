// Banco de dados simulado em LocalStorage para GestãoInteligente

const SEED_USERS = [
  { email: 'admin@saas.com', password: '123', role: 'super_admin', name: 'Administrador SaaS' },
  { email: 'loja1@teste.com', password: '123', role: 'shop_admin', name: 'Carlos - Mercado Central', tenantId: 'tenant-1' },
  { email: 'loja2@teste.com', password: '123', role: 'shop_admin', name: 'Ana - Padaria Delícia', tenantId: 'tenant-2' }
];

const SEED_TENANTS = [
  { id: 'tenant-1', name: 'Mercado Central', status: 'active', plan: 'Mensal', price: 120.00, lastPayment: '2026-05-10', nextDue: '2026-06-10', ownerEmail: 'loja1@teste.com' },
  { id: 'tenant-2', name: 'Padaria Delícia', status: 'inactive', plan: 'Mensal', price: 99.90, lastPayment: '2026-04-12', nextDue: '2026-05-12', ownerEmail: 'loja2@teste.com' }
];

const SEED_PRODUCTS = [
  { id: 'p1', tenantId: 'tenant-1', name: 'Arroz Integral 5kg', sku: 'ARR001', costPrice: 15.50, salePrice: 24.90, stock: 50 },
  { id: 'p2', tenantId: 'tenant-1', name: 'Azeite de Oliva Extra Virgem', sku: 'AZE002', costPrice: 22.00, salePrice: 38.50, stock: 20 },
  { id: 'p3', tenantId: 'tenant-1', name: 'Café Torrado e Moído 500g', sku: 'CAF003', costPrice: 9.80, salePrice: 16.90, stock: 35 },
  { id: 'p4', tenantId: 'tenant-1', name: 'Detergente Líquido 500ml', sku: 'DET004', costPrice: 1.40, salePrice: 2.50, stock: 120 },
  { id: 'p5', tenantId: 'tenant-1', name: 'Biscoito Recheado Chocolate', sku: 'BIS005', costPrice: 1.80, salePrice: 3.20, stock: 80 }
];

const SEED_TRANSACTIONS = [
  { id: 't1', tenantId: 'tenant-1', type: 'venda', date: '2026-05-18T10:30:00Z', total: 63.30, paymentMethod: 'dinheiro', items: [{ productId: 'p1', quantity: 1, salePrice: 24.90, costPrice: 15.50 }, { productId: 'p2', quantity: 1, salePrice: 38.40, costPrice: 22.00 }] },
  { id: 't2', tenantId: 'tenant-1', type: 'venda', date: '2026-05-19T14:15:00Z', total: 33.80, paymentMethod: 'pix', items: [{ productId: 'p3', quantity: 2, salePrice: 16.90, costPrice: 9.80 }] },
  { id: 't3', tenantId: 'tenant-1', type: 'despesa', date: '2026-05-20T09:00:00Z', total: 15.00, description: 'Limpeza e sacolas' },
  { id: 't4', tenantId: 'tenant-1', type: 'venda', date: '2026-05-21T11:00:00Z', total: 29.90, paymentMethod: 'credito', items: [{ productId: 'p1', quantity: 1, salePrice: 24.90, costPrice: 15.50 }, { productId: 'p4', quantity: 2, salePrice: 2.50, costPrice: 1.40 }] }
];

const SEED_CAIXAS = [
  { id: 'cx-1', tenantId: 'tenant-1', status: 'closed', openedAt: '2026-05-20T08:00:00Z', closedAt: '2026-05-20T18:00:00Z', initialBalance: 150.00, expectedBalance: 135.00, actualBalance: 135.00, difference: 0, description: 'Caixa do dia 20' }
];

// Inicialização
const initDB = () => {
  if (!localStorage.getItem('gi_users')) localStorage.setItem('gi_users', JSON.stringify(SEED_USERS));
  if (!localStorage.getItem('gi_tenants')) localStorage.setItem('gi_tenants', JSON.stringify(SEED_TENANTS));
  if (!localStorage.getItem('gi_products')) localStorage.setItem('gi_products', JSON.stringify(SEED_PRODUCTS));
  if (!localStorage.getItem('gi_transactions')) localStorage.setItem('gi_transactions', JSON.stringify(SEED_TRANSACTIONS));
  if (!localStorage.getItem('gi_caixas')) localStorage.setItem('gi_caixas', JSON.stringify(SEED_CAIXAS));
};

initDB();

const getFromStorage = (key) => JSON.parse(localStorage.getItem(key));
const saveToStorage = (key, data) => localStorage.setItem(key, JSON.stringify(data));

export const db = {
  // Autenticação
  login: (email, password) => {
    const users = getFromStorage('gi_users');
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { success: false, message: 'Usuário ou senha incorretos.' };
    
    if (user.role === 'shop_admin') {
      const tenants = getFromStorage('gi_tenants');
      const tenant = tenants.find(t => t.id === user.tenantId);
      if (!tenant) return { success: false, message: 'Empresa vinculada não encontrada.' };
      if (tenant.status !== 'active') {
        return { success: false, message: 'Seu acesso está bloqueado. Por favor, regularize sua mensalidade.', status: 'blocked', tenant };
      }
      return { success: true, user, tenant };
    }
    
    return { success: true, user };
  },

  // SUPER ADMIN - Gestão de Empresas
  getTenants: () => getFromStorage('gi_tenants'),
  
  saveTenant: (tenant) => {
    const tenants = getFromStorage('gi_tenants');
    const users = getFromStorage('gi_users');
    
    if (tenant.id) {
      // Atualizar inquilino existente
      const idx = tenants.findIndex(t => t.id === tenant.id);
      tenants[idx] = tenant;
    } else {
      // Criar novo inquilino e usuário correspondente
      tenant.id = 'tenant-' + Date.now();
      tenants.push(tenant);
      
      // Cria usuário padrão para a loja se não existir
      const userExists = users.some(u => u.email === tenant.ownerEmail);
      if (!userExists) {
        users.push({
          email: tenant.ownerEmail,
          password: '123',
          role: 'shop_admin',
          name: `Admin - ${tenant.name}`,
          tenantId: tenant.id
        });
        saveToStorage('gi_users', users);
      }
    }
    
    saveToStorage('gi_tenants', tenants);
    return tenant;
  },

  toggleTenantStatus: (tenantId) => {
    const tenants = getFromStorage('gi_tenants');
    const idx = tenants.findIndex(t => t.id === tenantId);
    if (idx !== -1) {
      tenants[idx].status = tenants[idx].status === 'active' ? 'inactive' : 'active';
      saveToStorage('gi_tenants', tenants);
      return tenants[idx];
    }
    return null;
  },

  deleteTenant: (tenantId) => {
    const tenants = getFromStorage('gi_tenants');
    const users = getFromStorage('gi_users');
    
    const filteredTenants = tenants.filter(t => t.id !== tenantId);
    const filteredUsers = users.filter(u => u.tenantId !== tenantId);
    
    saveToStorage('gi_tenants', filteredTenants);
    saveToStorage('gi_users', filteredUsers);
  },

  // LOJA - Gestão de Produtos
  getProducts: (tenantId) => {
    const products = getFromStorage('gi_products');
    return products.filter(p => p.tenantId === tenantId);
  },

  saveProduct: (product) => {
    const products = getFromStorage('gi_products');
    if (product.id) {
      const idx = products.findIndex(p => p.id === product.id);
      products[idx] = product;
    } else {
      product.id = 'p-' + Date.now();
      products.push(product);
    }
    saveToStorage('gi_products', products);
    return product;
  },

  deleteProduct: (productId) => {
    const products = getFromStorage('gi_products');
    const filtered = products.filter(p => p.id !== productId);
    saveToStorage('gi_products', filtered);
  },

  // LOJA - Gestão de Caixa
  getActiveCaixa: (tenantId) => {
    const caixas = getFromStorage('gi_caixas');
    return caixas.find(c => c.tenantId === tenantId && c.status === 'open') || null;
  },

  getCaixasHistory: (tenantId) => {
    const caixas = getFromStorage('gi_caixas');
    return caixas.filter(c => c.tenantId === tenantId).sort((a, b) => new Date(b.openedAt) - new Date(a.openedAt));
  },

  openCaixa: (tenantId, initialBalance) => {
    const caixas = getFromStorage('gi_caixas');
    const active = caixas.find(c => c.tenantId === tenantId && c.status === 'open');
    if (active) return active;

    const newCaixa = {
      id: 'cx-' + Date.now(),
      tenantId,
      status: 'open',
      openedAt: new Date().toISOString(),
      closedAt: null,
      initialBalance: parseFloat(initialBalance),
      expectedBalance: parseFloat(initialBalance),
      actualBalance: 0,
      difference: 0,
      description: ''
    };
    caixas.push(newCaixa);
    saveToStorage('gi_caixas', caixas);
    return newCaixa;
  },

  closeCaixa: (caixaId, actualBalance, description) => {
    const caixas = getFromStorage('gi_caixas');
    const idx = caixas.findIndex(c => c.id === caixaId);
    if (idx !== -1) {
      const c = caixas[idx];
      c.status = 'closed';
      c.closedAt = new Date().toISOString();
      c.actualBalance = parseFloat(actualBalance);
      c.difference = c.actualBalance - c.expectedBalance;
      c.description = description;
      caixas[idx] = c;
      saveToStorage('gi_caixas', caixas);
      return c;
    }
    return null;
  },

  // LOJA - Transações (Vendas e Sangrias/Despesas)
  getTransactions: (tenantId) => {
    const transactions = getFromStorage('gi_transactions');
    return transactions.filter(t => t.tenantId === tenantId).sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  addTransaction: (tenantId, transaction) => {
    const transactions = getFromStorage('gi_transactions');
    const caixas = getFromStorage('gi_caixas');
    const products = getFromStorage('gi_products');
    
    transaction.id = 't-' + Date.now();
    transaction.tenantId = tenantId;
    transaction.date = new Date().toISOString();
    
    // Atualiza o estoque se for venda
    if (transaction.type === 'venda') {
      transaction.items.forEach(item => {
        const prodIdx = products.findIndex(p => p.id === item.productId);
        if (prodIdx !== -1) {
          products[prodIdx].stock = Math.max(0, products[prodIdx].stock - item.quantity);
        }
      });
      saveToStorage('gi_products', products);
    }
    
    transactions.push(transaction);
    saveToStorage('gi_transactions', transactions);
    
    // Atualiza o saldo esperado do caixa ativo (apenas dinheiro físico aumenta saldo na gaveta)
    const activeCaixa = caixas.find(c => c.tenantId === tenantId && c.status === 'open');
    if (activeCaixa) {
      if (transaction.type === 'venda') {
        if (transaction.paymentMethod === 'dinheiro' || !transaction.paymentMethod) {
          activeCaixa.expectedBalance += parseFloat(transaction.total);
        }
      } else if (transaction.type === 'despesa') {
        activeCaixa.expectedBalance -= parseFloat(transaction.total);
      }
      saveToStorage('gi_caixas', caixas);
    }
    
    return transaction;
  },

  // LOJA - Métricas e Dashboard
  getDashboardData: (tenantId) => {
    const transactions = db.getTransactions(tenantId);
    const products = db.getProducts(tenantId);
    
    let totalSales = 0;
    let totalCostOfSales = 0;
    let totalExpenses = 0;
    
    transactions.forEach(t => {
      if (t.type === 'venda') {
        totalSales += t.total;
        if (t.items) {
          t.items.forEach(item => {
            totalCostOfSales += (item.costPrice || 0) * item.quantity;
          });
        }
      } else if (t.type === 'despesa') {
        totalExpenses += t.total;
      }
    });

    const netProfit = totalSales - totalCostOfSales - totalExpenses;
    const margin = totalSales > 0 ? (netProfit / totalSales) * 100 : 0;
    
    // Alerta de estoque baixo (menor que 5 unidades)
    const lowStockAlerts = products.filter(p => p.stock < 5);

    // Vendas por dia
    const salesByDay = {};
    transactions.filter(t => t.type === 'venda').forEach(t => {
      const day = new Date(t.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      salesByDay[day] = (salesByDay[day] || 0) + t.total;
    });

    const chartData = Object.keys(salesByDay).map(day => ({
      name: day,
      value: salesByDay[day]
    })).reverse().slice(0, 7); // últimos 7 dias

    return {
      totalSales,
      totalCostOfSales,
      totalExpenses,
      netProfit,
      margin,
      lowStockAlertsCount: lowStockAlerts.length,
      lowStockAlerts,
      chartData,
      totalProductsCount: products.length
    };
  },

  // LOJA - Gerador de Feedback Mensal
  getMonthlyReport: (tenantId) => {
    const data = db.getDashboardData(tenantId);
    const caixas = db.getCaixasHistory(tenantId);
    
    // Análise de Lucro
    let status = 'neutral';
    let message = '';
    let actionItems = [];
    
    if (data.totalSales === 0) {
      status = 'warning';
      message = 'Sua loja ainda não registrou vendas este mês. Comece cadastrando produtos e abrindo o caixa!';
      actionItems = [
        'Cadastre seus produtos principais com margens saudáveis.',
        'Abra o caixa diariamente para registrar transações.',
        'Revise seus preços de venda comparados aos custos.'
      ];
    } else if (data.margin > 30) {
      status = 'success';
      message = `Excelente desempenho financeiro! Sua margem de lucro líquida está em ${data.margin.toFixed(1)}%, acima da média de mercado para comércios locais.`;
      actionItems = [
        'Considere investir parte do lucro em novos canais de divulgação.',
        'Mantenha o bom controle de estoque e de despesas operacionais.',
        'Negocie compras em lotes maiores com fornecedores para aumentar ainda mais a margem.'
      ];
    } else if (data.margin > 15) {
      status = 'info';
      message = `Sua loja está saudável com uma margem de lucro de ${data.margin.toFixed(1)}%. Há espaço para melhorar o controle de despesas gerais.`;
      actionItems = [
        'Revise as despesas operacionais registradas no sistema.',
        'Identifique produtos com menor margem de lucro e tente renegociar custos.',
        'Monitore a quebra de estoque ou desperdícios.'
      ];
    } else {
      status = 'danger';
      message = `Atenção: Margem de lucro de apenas ${data.margin.toFixed(1)}%. Seu comércio está operando muito próximo ao ponto de equilíbrio ou no prejuízo.`;
      actionItems = [
        'Urgente: Aumente o markup dos produtos que possuem custo alto.',
        'Corte despesas supérfluas imediatamente.',
        'Audite as sangrias de caixa e confira se há diferenças nos fechamentos de caixa.'
      ];
    }

    // Analisar divergências de caixa
    const totalDivergences = caixas.reduce((acc, curr) => acc + Math.abs(curr.difference), 0);
    const caixasWithDifference = caixas.filter(c => c.difference !== 0).length;

    if (caixasWithDifference > 0) {
      actionItems.push(`Alerta de Caixa: Foram detectadas ${caixasWithDifference} divergências em fechamentos de caixa. Audite os operadores de caixa.`);
    }

    return {
      sales: data.totalSales,
      profit: data.netProfit,
      expenses: data.totalExpenses,
      margin: data.margin,
      status,
      message,
      actionItems,
      totalDivergences
    };
  }
};
