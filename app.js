const STORAGE_KEY = 'dwl-state-v1';

const defaultState = {
  isLoggedIn: false,
  activeSection: 'dashboard',
  darkMode: false,
  user: {
    name: 'Maya Nguyen',
    email: 'demo@dwl.com',
    phone: '+1 555 0148',
    city: 'Seattle, WA'
  },
  transactions: [
    { id: 1, title: 'Salary Deposit', type: 'income', amount: 6200, category: 'Salary', date: '2026-07-01' },
    { id: 2, title: 'Freelance Design', type: 'income', amount: 1350, category: 'Freelance', date: '2026-07-03' },
    { id: 3, title: 'Rent', type: 'expense', amount: 1800, category: 'Housing', date: '2026-07-04' },
    { id: 4, title: 'Groceries', type: 'expense', amount: 320, category: 'Food', date: '2026-07-05' },
    { id: 5, title: 'Utility Bill', type: 'expense', amount: 145, category: 'Utilities', date: '2026-07-07' },
    { id: 6, title: 'Investment SIP', type: 'expense', amount: 400, category: 'Investments', date: '2026-07-08' },
    { id: 7, title: 'Coffee & Commuting', type: 'expense', amount: 95, category: 'Lifestyle', date: '2026-07-09' },
    { id: 8, title: 'Dividend Payout', type: 'income', amount: 220, category: 'Investments', date: '2026-07-10' }
  ],
  goals: [
    { id: 1, title: 'Emergency Fund', target: 15000, current: 9800, deadline: '2026-12-31' },
    { id: 2, title: 'Dream Vacation', target: 6000, current: 2500, deadline: '2027-03-15' }
  ],
  investments: [
    { id: 1, name: 'Global Equity Fund', type: 'Growth', amount: 14000, returnRate: 9.4, change: 12.6 },
    { id: 2, name: 'Bond Ladder', type: 'Stable', amount: 7600, returnRate: 4.6, change: 2.3 },
    { id: 3, name: 'Tech ETF', type: 'Growth', amount: 5400, returnRate: 14.2, change: 8.9 }
  ],
  budget: { monthly: 5000, spent: 0 },
  notifications: [
    { id: 1, title: 'Budget Alert', message: 'You are 18% below your monthly budget target.' },
    { id: 2, title: 'Goal Update', message: 'Emergency fund reached 65% of target.' }
  ]
};

let state = loadState();
let charts = {};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return JSON.parse(JSON.stringify(defaultState));
    const parsed = JSON.parse(saved);
    return { ...JSON.parse(JSON.stringify(defaultState)), ...parsed };
  } catch (error) {
    return JSON.parse(JSON.stringify(defaultState));
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function getIncomeTotal() {
  return state.transactions.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0);
}

function getExpenseTotal() {
  return state.transactions.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
}

function getSavingsTotal() {
  return getIncomeTotal() - getExpenseTotal();
}

function getHealthScore() {
  const ratio = getSavingsTotal() / getIncomeTotal();
  if (!getIncomeTotal()) return 72;
  return Math.max(40, Math.min(98, Math.round(72 + ratio * 20)));
}

function getMonthlyTrend() {
  const monthly = [0, 0, 0, 0, 0, 0, 0];
  state.transactions.forEach((tx) => {
    const day = new Date(tx.date).getDate();
    if (day <= 7) monthly[0] += tx.type === 'expense' ? tx.amount : 0;
    else if (day <= 14) monthly[1] += tx.type === 'expense' ? tx.amount : 0;
    else if (day <= 21) monthly[2] += tx.type === 'expense' ? tx.amount : 0;
    else monthly[3] += tx.type === 'expense' ? tx.amount : 0;
  });
  return monthly;
}

function getCategorySummary() {
  const summary = {};
  state.transactions.filter((tx) => tx.type === 'expense').forEach((tx) => {
    summary[tx.category] = (summary[tx.category] || 0) + tx.amount;
  });
  return summary;
}

function render() {
  if (!state.isLoggedIn) {
    document.getElementById('loginView').classList.remove('hidden');
    document.getElementById('appShell').classList.add('hidden');
    return;
  }

  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  document.body.classList.toggle('dark', state.darkMode);
  document.querySelectorAll('.nav-item').forEach((button) => {
    button.classList.toggle('active', button.dataset.view === state.activeSection);
  });

  renderDashboard();
  renderFinancial();
  renderExpense();
  renderSavings();
  renderInvestments();
  renderBudget();
  renderSuggestions();
  renderReports();
  renderNotifications();
  renderProfile();
  showSection(state.activeSection);
}

function showSection(view) {
  document.querySelectorAll('.view-section').forEach((section) => {
    section.classList.toggle('active', section.id === `${view}View`);
  });
}

function renderDashboard() {
  const income = getIncomeTotal();
  const expenses = getExpenseTotal();
  const savings = getSavingsTotal();
  const score = getHealthScore();
  const recent = [...state.transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const categorySummary = getCategorySummary();

  document.getElementById('dashboardContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Overview</p>
        <h2>Wealth Dashboard</h2>
      </div>
      <button class="primary-btn" data-view="financial">+ New Transaction</button>
    </div>
    <div class="grid-4">
      <div class="stat-card">
        <p class="stat-label">Total Balance</p>
        <div class="stat-value">${formatCurrency(14500)}</div>
        <span class="badge positive"><i class="fa-solid fa-arrow-up"></i> +8.2% this month</span>
      </div>
      <div class="stat-card">
        <p class="stat-label">Income</p>
        <div class="stat-value">${formatCurrency(income)}</div>
        <span class="badge positive"><i class="fa-solid fa-wallet"></i> Stable cashflow</span>
      </div>
      <div class="stat-card">
        <p class="stat-label">Expenses</p>
        <div class="stat-value">${formatCurrency(expenses)}</div>
        <span class="badge negative"><i class="fa-solid fa-chart-line"></i> Controlled</span>
      </div>
      <div class="stat-card">
        <p class="stat-label">Savings</p>
        <div class="stat-value">${formatCurrency(savings)}</div>
        <span class="badge positive"><i class="fa-solid fa-shield-heart"></i> ${score}/100 health</span>
      </div>
    </div>

    <div class="grid-2" style="margin-top:16px;">
      <div class="panel-card chart-card">
        <div class="section-header">
          <h3>Cash Flow Mix</h3>
          <span class="badge">Live</span>
        </div>
        <canvas id="dashboardPieChart"></canvas>
      </div>
      <div class="panel-card chart-card">
        <div class="section-header">
          <h3>Monthly Trend</h3>
          <span class="badge">7D</span>
        </div>
        <canvas id="dashboardLineChart"></canvas>
      </div>
    </div>

    <div class="grid-2" style="margin-top:16px;">
      <div class="panel-card">
        <div class="section-header">
          <h3>Recent Transactions</h3>
          <button class="secondary-btn" data-view="financial">View all</button>
        </div>
        <div class="list-stack">
          ${recent.map((tx) => `
            <div class="list-item">
              <div>
                <strong>${tx.title}</strong>
                <div class="stat-label">${tx.category} • ${tx.date}</div>
              </div>
              <span class="${tx.type === 'income' ? 'positive' : 'negative'}">${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}</span>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="panel-card">
        <div class="section-header">
          <h3>Quick Actions</h3>
        </div>
        <div class="list-stack">
          <button class="secondary-btn" data-view="financial" style="justify-content:flex-start;">Add income or expense</button>
          <button class="secondary-btn" data-view="savings" style="justify-content:flex-start;">Plan a new goal</button>
          <button class="secondary-btn" data-view="budget" style="justify-content:flex-start;">Adjust budget</button>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      state.activeSection = button.dataset.view;
      saveState();
      render();
    });
  });

  renderChart('dashboardPieChart', 'doughnut', {
    labels: ['Income', 'Expenses', 'Savings'],
    datasets: [{ data: [income, expenses, savings], backgroundColor: ['#4f8cff', '#ff647c', '#2ecf8f'] }]
  });

  renderChart('dashboardLineChart', 'line', {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      label: 'Spend Trend',
      data: getMonthlyTrend(),
      borderColor: '#8b5cf6',
      backgroundColor: 'rgba(139, 92, 246, 0.2)',
      tension: 0.35,
      fill: true
    }]
  });
}

function renderFinancial() {
  const filter = document.getElementById('financialFilter')?.value || 'all';
  const search = document.getElementById('financialSearch')?.value?.toLowerCase() || '';
  const filtered = state.transactions.filter((tx) => {
    const matchesType = filter === 'all' || tx.type === filter;
    const matchesSearch = `${tx.title} ${tx.category}`.toLowerCase().includes(search);
    return matchesType && matchesSearch;
  });

  document.getElementById('financialContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Transactions</p>
        <h2>Financial Details</h2>
      </div>
    </div>

    <div class="grid-2">
      <div class="panel-card">
        <h3>Add Transaction</h3>
        <form id="transactionForm" class="form-grid">
          <input class="full" type="text" id="txTitle" placeholder="Title" required />
          <select id="txType">
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <input type="number" id="txAmount" placeholder="Amount" min="0" step="0.01" required />
          <select id="txCategory">
            <option value="Salary">Salary</option>
            <option value="Freelance">Freelance</option>
            <option value="Housing">Housing</option>
            <option value="Food">Food</option>
            <option value="Utilities">Utilities</option>
            <option value="Investments">Investments</option>
            <option value="Lifestyle">Lifestyle</option>
          </select>
          <input type="date" id="txDate" required />
          <div class="form-actions full">
            <button class="primary-btn" type="submit">Save Transaction</button>
            <button class="secondary-btn" type="button" id="cancelEditBtn">Cancel</button>
          </div>
        </form>
      </div>

      <div class="panel-card">
        <div class="section-header">
          <h3>Filter & Search</h3>
        </div>
        <div class="form-grid">
          <input type="text" id="financialSearch" placeholder="Search transactions" />
          <select id="financialFilter">
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
        <div class="metric-row" style="margin-top:12px;">
          <span>Income</span>
          <strong>${formatCurrency(getIncomeTotal())}</strong>
        </div>
        <div class="metric-row">
          <span>Expenses</span>
          <strong>${formatCurrency(getExpenseTotal())}</strong>
        </div>
      </div>
    </div>

    <div class="table-card" style="margin-top:16px;">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Category</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map((tx) => `
              <tr>
                <td>${tx.title}</td>
                <td>${tx.type}</td>
                <td>${tx.category}</td>
                <td>${tx.date}</td>
                <td class="${tx.type === 'income' ? 'positive' : 'negative'}">${formatCurrency(tx.amount)}</td>
                <td>
                  <div class="table-actions">
                    <button data-edit="${tx.id}"><i class="fa-solid fa-pen"></i></button>
                    <button data-delete="${tx.id}"><i class="fa-solid fa-trash"></i></button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('transactionForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const editingId = Number(document.getElementById('transactionForm').dataset.editingId || 0);
    const tx = {
      id: editingId || Date.now(),
      title: document.getElementById('txTitle').value.trim(),
      type: document.getElementById('txType').value,
      amount: Number(document.getElementById('txAmount').value),
      category: document.getElementById('txCategory').value,
      date: document.getElementById('txDate').value
    };

    if (editingId) {
      state.transactions = state.transactions.map((item) => item.id === editingId ? tx : item);
    } else {
      state.transactions.unshift(tx);
    }
    saveState();
    document.getElementById('transactionForm').reset();
    delete document.getElementById('transactionForm').dataset.editingId;
    render();
  });

  document.getElementById('financialSearch').addEventListener('input', renderFinancial);
  document.getElementById('financialFilter').addEventListener('change', renderFinancial);
  document.getElementById('cancelEditBtn').addEventListener('click', () => {
    document.getElementById('transactionForm').reset();
    delete document.getElementById('transactionForm').dataset.editingId;
  });

  document.querySelectorAll('[data-edit]').forEach((button) => {
    button.addEventListener('click', () => {
      const tx = state.transactions.find((item) => item.id === Number(button.dataset.edit));
      if (!tx) return;
      document.getElementById('transactionForm').dataset.editingId = tx.id;
      document.getElementById('txTitle').value = tx.title;
      document.getElementById('txType').value = tx.type;
      document.getElementById('txAmount').value = tx.amount;
      document.getElementById('txCategory').value = tx.category;
      document.getElementById('txDate').value = tx.date;
      document.getElementById('txTitle').focus();
      document.getElementById('transactionForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      state.transactions = state.transactions.filter((item) => item.id !== Number(button.dataset.delete));
      saveState();
      render();
    });
  });
}

function renderExpense() {
  const summary = getCategorySummary();
  const labels = Object.keys(summary);
  const values = Object.values(summary);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];

  document.getElementById('expenseContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Insights</p>
        <h2>Expense Analysis</h2>
      </div>
    </div>
    <div class="grid-2">
      <div class="panel-card chart-card">
        <h3>Category Breakdown</h3>
        <canvas id="expensePieChart"></canvas>
      </div>
      <div class="panel-card chart-card">
        <h3>Monthly Trend</h3>
        <canvas id="expenseBarChart"></canvas>
      </div>
    </div>
    <div class="grid-2" style="margin-top:16px;">
      <div class="panel-card">
        <h3>Spending Summary</h3>
        <div class="list-stack">
          ${labels.length ? labels.map((label) => `
            <div class="metric-row">
              <span>${label}</span>
              <strong>${formatCurrency(summary[label])}</strong>
            </div>
          `).join('') : '<div class="notice">No expense data yet.</div>'}
        </div>
      </div>
      <div class="panel-card">
        <h3>Key Takeaways</h3>
        <div class="list-stack">
          <div class="notice">Housing and food remain your largest cost drivers.</div>
          <div class="notice">Your average weekly spend is trending 6% lower than last month.</div>
        </div>
      </div>
    </div>
  `;

  renderChart('expensePieChart', 'doughnut', { labels, datasets: [{ data: values, backgroundColor: ['#4f8cff', '#8b5cf6', '#2ecf8f', '#ffb020', '#ff647c'] }] });
  renderChart('expenseBarChart', 'bar', { labels: months, datasets: [{ label: 'Expenses', data: [1200, 980, 1120, 1060, 1150, 1020, 990], backgroundColor: '#4f8cff' }] });
}

function renderSavings() {
  document.getElementById('savingsContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Planning</p>
        <h2>Savings Goals</h2>
      </div>
      <button class="primary-btn" id="addGoalBtn">+ Add Goal</button>
    </div>
    <div class="grid-2">
      <div class="panel-card">
        <h3>Track a New Goal</h3>
        <form id="goalForm" class="form-grid">
          <input class="full" type="text" id="goalTitle" placeholder="Goal name" required />
          <input type="number" id="goalTarget" placeholder="Target amount" min="0" required />
          <input type="number" id="goalCurrent" placeholder="Current amount" min="0" required />
          <input type="date" id="goalDeadline" required />
          <div class="form-actions full">
            <button class="primary-btn" type="submit">Save Goal</button>
            <button class="secondary-btn" type="button" id="cancelGoalBtn">Cancel</button>
          </div>
        </form>
      </div>
      <div class="panel-card">
        <h3>Goal Summary</h3>
        <div class="list-stack">
          ${state.goals.map((goal) => {
            const progress = Math.min(100, Math.round((goal.current / goal.target) * 100));
            return `
              <div class="goal-card">
                <div class="metric-row">
                  <strong>${goal.title}</strong>
                  <span>${progress}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${progress}%;"></div>
                </div>
                <div class="metric-row" style="margin-top:8px;">
                  <span>${formatCurrency(goal.current)} / ${formatCurrency(goal.target)}</span>
                  <span>${goal.deadline}</span>
                </div>
                <div class="table-actions" style="margin-top:10px;">
                  <button data-edit-goal="${goal.id}"><i class="fa-solid fa-pen"></i></button>
                  <button data-delete-goal="${goal.id}"><i class="fa-solid fa-trash"></i></button>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('goalForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const goal = {
      id: Number(document.getElementById('goalForm').dataset.editingGoalId || Date.now()),
      title: document.getElementById('goalTitle').value.trim(),
      target: Number(document.getElementById('goalTarget').value),
      current: Number(document.getElementById('goalCurrent').value),
      deadline: document.getElementById('goalDeadline').value
    };

    if (document.getElementById('goalForm').dataset.editingGoalId) {
      state.goals = state.goals.map((item) => item.id === Number(document.getElementById('goalForm').dataset.editingGoalId) ? goal : item);
    } else {
      state.goals.unshift(goal);
    }
    saveState();
    document.getElementById('goalForm').reset();
    delete document.getElementById('goalForm').dataset.editingGoalId;
    render();
  });

  document.getElementById('cancelGoalBtn').addEventListener('click', () => {
    document.getElementById('goalForm').reset();
    delete document.getElementById('goalForm').dataset.editingGoalId;
  });

  document.getElementById('addGoalBtn').addEventListener('click', () => {
    document.getElementById('goalForm').reset();
    delete document.getElementById('goalForm').dataset.editingGoalId;
  });

  document.querySelectorAll('[data-edit-goal]').forEach((button) => {
    button.addEventListener('click', () => {
      const goal = state.goals.find((item) => item.id === Number(button.dataset.editGoal));
      if (!goal) return;
      document.getElementById('goalForm').dataset.editingGoalId = goal.id;
      document.getElementById('goalTitle').value = goal.title;
      document.getElementById('goalTarget').value = goal.target;
      document.getElementById('goalCurrent').value = goal.current;
      document.getElementById('goalDeadline').value = goal.deadline;
      document.getElementById('goalTitle').focus();
      document.getElementById('goalForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.querySelectorAll('[data-delete-goal]').forEach((button) => {
    button.addEventListener('click', () => {
      state.goals = state.goals.filter((item) => item.id !== Number(button.dataset.deleteGoal));
      saveState();
      render();
    });
  });
}

function renderInvestments() {
  const total = state.investments.reduce((sum, investment) => sum + investment.amount, 0);

  document.getElementById('investmentsContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Portfolio</p>
        <h2>Investments</h2>
      </div>
    </div>
    <div class="grid-2">
      <div class="panel-card chart-card">
        <h3>Allocation</h3>
        <canvas id="investmentPieChart"></canvas>
      </div>
      <div class="panel-card">
        <h3>Profit & Loss</h3>
        <div class="list-stack">
          <div class="metric-row">
            <span>Total Portfolio</span>
            <strong>${formatCurrency(total)}</strong>
          </div>
          <div class="metric-row">
            <span>Net Gain</span>
            <strong class="positive">${formatCurrency(1420)}</strong>
          </div>
          <div class="metric-row">
            <span>Annualized Return</span>
            <strong>10.6%</strong>
          </div>
        </div>
      </div>
    </div>
    <div class="grid-3" style="margin-top:16px;">
      ${state.investments.map((investment) => `
        <div class="invest-card">
          <div class="metric-row">
            <strong>${investment.name}</strong>
            <span class="badge">${investment.type}</span>
          </div>
          <p class="stat-value">${formatCurrency(investment.amount)}</p>
          <p class="stat-label">Return ${investment.returnRate}%</p>
          <p class="positive">▲ ${investment.change}% this quarter</p>
        </div>
      `).join('')}
    </div>
  `;

  renderChart('investmentPieChart', 'pie', {
    labels: state.investments.map((item) => item.name),
    datasets: [{ data: state.investments.map((item) => item.amount), backgroundColor: ['#4f8cff', '#8b5cf6', '#2ecf8f'] }]
  });
}

function renderBudget() {
  const monthly = state.budget.monthly;
  const spent = getExpenseTotal();
  const remaining = monthly - spent;
  const percent = Math.min(100, Math.round((spent / monthly) * 100));
  const warning = remaining < 1000 ? 'Warning: spending is close to your monthly cap.' : 'Budget is on track.';

  document.getElementById('budgetContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Planning</p>
        <h2>Budget Planner</h2>
      </div>
    </div>
    <div class="grid-2">
      <div class="panel-card">
        <h3>Monthly Budget</h3>
        <form id="budgetForm" class="form-grid">
          <input type="number" id="budgetMonthly" value="${monthly}" min="0" required />
          <div class="form-actions full">
            <button class="primary-btn" type="submit">Update Budget</button>
          </div>
        </form>
      </div>
      <div class="panel-card">
        <h3>Budget Snapshot</h3>
        <div class="metric-row">
          <span>Monthly Budget</span>
          <strong>${formatCurrency(monthly)}</strong>
        </div>
        <div class="metric-row">
          <span>Spent</span>
          <strong>${formatCurrency(spent)}</strong>
        </div>
        <div class="metric-row">
          <span>Remaining</span>
          <strong class="${remaining < 1000 ? 'negative' : 'positive'}">${formatCurrency(remaining)}</strong>
        </div>
        <div class="progress-bar" style="margin-top:10px;">
          <div class="progress-fill" style="width:${percent}%;"></div>
        </div>
        <div class="notice" style="margin-top:10px;">${warning}</div>
      </div>
    </div>
  `;

  document.getElementById('budgetForm').addEventListener('submit', (event) => {
    event.preventDefault();
    state.budget.monthly = Number(document.getElementById('budgetMonthly').value);
    saveState();
    render();
  });
}

function renderSuggestions() {
  const income = getIncomeTotal();
  const expenses = getExpenseTotal();
  const savings = getSavingsTotal();
  const ratio = income ? (savings / income) * 100 : 0;
  const suggestions = [];

  if (expenses > income) suggestions.push('Reduce expenses');
  if (ratio < 20) suggestions.push('Increase savings');
  if (state.investments.length === 0) suggestions.push('Start SIP');
  if (!suggestions.length) suggestions.push('Continue investing steadily');

  document.getElementById('suggestionsContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Advice</p>
        <h2>Financial Suggestions</h2>
      </div>
    </div>
    <div class="grid-2">
      <div class="panel-card">
        <h3>Current Snapshot</h3>
        <div class="metric-row"><span>Income</span><strong>${formatCurrency(income)}</strong></div>
        <div class="metric-row"><span>Expenses</span><strong>${formatCurrency(expenses)}</strong></div>
        <div class="metric-row"><span>Savings %</span><strong>${ratio.toFixed(1)}%</strong></div>
      </div>
      <div class="panel-card">
        <h3>Suggested Moves</h3>
        <div class="list-stack">
          ${suggestions.map((item) => `<div class="notice">${item}</div>`).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderReports() {
  document.getElementById('reportsContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Documents</p>
        <h2>Reports</h2>
      </div>
    </div>
    <div class="grid-3">
      <div class="report-card">
        <h3>Monthly Summary</h3>
        <p class="stat-value">${formatCurrency(getIncomeTotal() - getExpenseTotal())}</p>
        <div class="form-actions">
          <button class="primary-btn" data-report-action="pdf">Export PDF</button>
          <button class="secondary-btn" data-report-action="excel">Export Excel</button>
        </div>
      </div>
      <div class="report-card">
        <h3>Goal Progress</h3>
        <p class="stat-value">${state.goals.length} Active</p>
        <div class="form-actions">
          <button class="primary-btn" data-report-action="pdf">Export PDF</button>
          <button class="secondary-btn" data-report-action="excel">Export Excel</button>
        </div>
      </div>
      <div class="report-card">
        <h3>Investment Review</h3>
        <p class="stat-value">10.6% RoR</p>
        <div class="form-actions">
          <button class="primary-btn" data-report-action="pdf">Export PDF</button>
          <button class="secondary-btn" data-report-action="excel">Export Excel</button>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-report-action]').forEach((button) => {
    button.addEventListener('click', () => {
      alert(`${button.dataset.reportAction.toUpperCase()} export started for your report.`);
    });
  });
}

function renderNotifications() {
  document.getElementById('notificationsContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Updates</p>
        <h2>Notifications</h2>
      </div>
    </div>
    <div class="list-stack">
      ${state.notifications.map((item) => `
        <div class="notification-item">
          <strong>${item.title}</strong>
          <p>${item.message}</p>
        </div>
      `).join('')}
    </div>
  `;
}

function renderProfile() {
  document.getElementById('profileContent').innerHTML = `
    <div class="section-header">
      <div>
        <p class="eyebrow">Account</p>
        <h2>Profile</h2>
      </div>
    </div>
    <div class="grid-2">
      <div class="profile-card">
        <h3>Personal Details</h3>
        <div class="metric-row"><span>Name</span><strong>${state.user.name}</strong></div>
        <div class="metric-row"><span>Email</span><strong>${state.user.email}</strong></div>
        <div class="metric-row"><span>Phone</span><strong>${state.user.phone}</strong></div>
        <div class="metric-row"><span>City</span><strong>${state.user.city}</strong></div>
      </div>
      <div class="profile-card">
        <h3>Change Password</h3>
        <form id="passwordForm" class="form-grid">
          <input class="full" type="password" placeholder="Current password" required />
          <input class="full" type="password" placeholder="New password" required />
          <div class="form-actions full">
            <button class="primary-btn" type="submit">Save</button>
          </div>
        </form>
      </div>
    </div>
    <div class="profile-card" style="margin-top:16px;">
      <div class="switch-row">
        <div>
          <strong>Dark Mode</strong>
          <p class="stat-label">Switch to a lower-light experience.</p>
        </div>
        <label class="switch">
          <input id="darkModeToggle" type="checkbox" ${state.darkMode ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
    </div>
  `;

  document.getElementById('passwordForm').addEventListener('submit', (event) => {
    event.preventDefault();
    alert('Password updated successfully.');
  });

  document.getElementById('darkModeToggle').addEventListener('change', (event) => {
    state.darkMode = event.target.checked;
    saveState();
    render();
  });
}

function renderChart(canvasId, type, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  if (charts[canvasId]) charts[canvasId].destroy();
  charts[canvasId] = new Chart(canvas, {
    type,
    data: { labels: data.labels || [], datasets: data.datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: getComputedStyle(document.body).getPropertyValue('--text').trim() } } },
      scales: type === 'line' || type === 'bar' ? { y: { beginAtZero: true, ticks: { color: getComputedStyle(document.body).getPropertyValue('--muted').trim() } }, x: { ticks: { color: getComputedStyle(document.body).getPropertyValue('--muted').trim() } } } : {}
    }
  });
}

function bindNavigation() {
  document.querySelectorAll('.nav-item').forEach((button) => {
    button.addEventListener('click', () => {
      state.activeSection = button.dataset.view;
      saveState();
      render();
      document.querySelector('.sidebar').classList.remove('open');
    });
  });

  document.getElementById('menuToggle').addEventListener('click', () => {
    document.querySelector('.sidebar').classList.toggle('open');
  });

  document.getElementById('searchBtn').addEventListener('click', () => {
    state.activeSection = 'reports';
    saveState();
    render();
  });

  document.getElementById('notifyBtn').addEventListener('click', () => {
    state.activeSection = 'notifications';
    saveState();
    render();
  });

  document.getElementById('loginForm').addEventListener('submit', (event) => {
    event.preventDefault();
    state.isLoggedIn = true;
    saveState();
    render();
  });
}

bindNavigation();
render();
