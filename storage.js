const StorageEngine = (() => {
  const LEDGER_KEY = 'kk_neobrutal_ledger_v1';
  const HISTORY_KEY = 'kk_neobrutal_history_v1';
  const PHONES_KEY = 'kk_neobrutal_phones_v1';
  const PROFILE_KEY = 'kk_neobrutal_profile_v1';
  const RATES_KEY = 'kk_neobrutal_rates_v1';
  const ALIASES_KEY = 'kk_learned_aliases';
  const LIMITS_KEY = 'kk_neobrutal_limits_v1';
  const EXPENSES_KEY = 'kk_neobrutal_expenses_v1';
  const DEFAULT_CREDIT_LIMIT = 1500;

  const DEFAULT_LEDGER = {
    Murugan: 450,
    Senthil: 800,
    Kavitha: 220
  };

  const DEFAULT_PROFILE = {
    shopName: 'Sri Meenakshi Maligai • Madurai',
    upiId: 'shopkeeper@upi'
  };

  const DEFAULT_RATES = {
    arisi: 60,
    oil: 140,
    paruppu: 120,
    sugar: 45
  };

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  let ledger = safeRead(LEDGER_KEY, { ...DEFAULT_LEDGER });
  let history = safeRead(HISTORY_KEY, []);
  let phones = safeRead(PHONES_KEY, {});
  let profile = safeRead(PROFILE_KEY, { ...DEFAULT_PROFILE });
  let rates = safeRead(RATES_KEY, { ...DEFAULT_RATES });
  let learnedAliases = safeRead(ALIASES_KEY, {});
  let limits = safeRead(LIMITS_KEY, {});
  let expenses = safeRead(EXPENSES_KEY, []);

  function save() {
    try {
      localStorage.setItem(LEDGER_KEY, JSON.stringify(ledger));
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      localStorage.setItem(PHONES_KEY, JSON.stringify(phones));
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      localStorage.setItem(RATES_KEY, JSON.stringify(rates));
      localStorage.setItem(ALIASES_KEY, JSON.stringify(learnedAliases));
      localStorage.setItem(LIMITS_KEY, JSON.stringify(limits));
      localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  function getLedger() {
    return { ...ledger };
  }

  function getCustomerNames() {
    return Object.keys(ledger);
  }

  function getCustomerPhone(name) {
    return phones[name] || '';
  }

  function getAllPhones() {
    return { ...phones };
  }

  function getHistory() {
    return [...history];
  }

  function getProfile() {
    return { ...profile };
  }

  function saveProfile(shopName, upiId) {
    const cleanShop = String(shopName || '').trim() || DEFAULT_PROFILE.shopName;
    const cleanUpi = String(upiId || '').trim() || DEFAULT_PROFILE.upiId;
    profile = { shopName: cleanShop, upiId: cleanUpi };
    save();
    return { ...profile };
  }

  function addCustomer(name, phone = '') {
    const cleanName = String(name || '').trim();
    if (!cleanName) return null;

    const isNew = !Object.prototype.hasOwnProperty.call(ledger, cleanName);
    if (isNew) {
      ledger[cleanName] = 0;
    }

    const digits = String(phone || '').replace(/\D/g, '').slice(-10);
    if (digits.length === 10) {
      phones[cleanName] = digits;
    }

    save();
    return {
      customer: cleanName,
      phone: phones[cleanName] || '',
      balance: ledger[cleanName],
      isNew
    };
  }

  function recordTransaction(parsed) {
    const hadCustomer = Object.prototype.hasOwnProperty.call(ledger, parsed.customer);
    const previousBalance = hadCustomer ? ledger[parsed.customer] : 0;
    const newBalance = parsed.intent === 'CREDIT'
      ? previousBalance + parsed.amount
      : Math.max(0, previousBalance - parsed.amount);

    ledger[parsed.customer] = newBalance;

    const entry = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      dateKey: getTodayKey(),
      customer: parsed.customer,
      items: parsed.items,
      amount: parsed.amount,
      intent: parsed.intent,
      isSplit: Boolean(parsed.isSplit),
      hadCustomer,
      previousBalance,
      newBalance,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    history.unshift(entry);
    save();
    return entry;
  }

  function undoLast() {
    if (history.length === 0) return null;
    const last = history.shift();

    if (last.hadCustomer) {
      ledger[last.customer] = last.previousBalance;
    } else {
      delete ledger[last.customer];
    }

    save();
    return last;
  }

  function getLearnedAliases() {
    return { ...learnedAliases };
  }

  function saveLearnedAlias(heardName, canonicalName) {
    const key = String(heardName || '').trim().toLowerCase();
    const val = String(canonicalName || '').trim();
    if (!key || !val || key === val.toLowerCase() || key === 'walk-in customer') return;
    learnedAliases[key] = val;
    save();
  }

  function updateTransaction(id, updatedFields = {}) {
    const idx = history.findIndex((h) => h.id === id);
    if (idx === -1) return null;

    const tx = history[idx];
    const oldCustomer = tx.customer;

    // Roll back previous customer balance
    if (tx.hadCustomer) {
      ledger[oldCustomer] = tx.previousBalance;
    } else {
      delete ledger[oldCustomer];
    }

    const nextCustomer = String(updatedFields.customer || tx.customer).trim() || tx.customer;
    const nextIntent = updatedFields.intent === 'PAID' || updatedFields.intent === 'CREDIT'
      ? updatedFields.intent
      : tx.intent;
    const nextAmount = Number.isFinite(Number(updatedFields.amount)) && Number(updatedFields.amount) > 0
      ? Number(updatedFields.amount)
      : tx.amount;
    const nextItems = updatedFields.items !== undefined ? String(updatedFields.items).trim() || tx.items : tx.items;

    const hadNextCustomer = Object.prototype.hasOwnProperty.call(ledger, nextCustomer);
    const prevNextBal = hadNextCustomer ? ledger[nextCustomer] : 0;
    const newNextBal = nextIntent === 'CREDIT'
      ? prevNextBal + nextAmount
      : Math.max(0, prevNextBal - nextAmount);

    ledger[nextCustomer] = newNextBal;

    tx.customer = nextCustomer;
    tx.intent = nextIntent;
    tx.amount = nextAmount;
    tx.items = nextItems;
    tx.hadCustomer = hadNextCustomer;
    tx.previousBalance = prevNextBal;
    tx.newBalance = newNextBal;

    if (nextCustomer.toLowerCase() !== oldCustomer.toLowerCase()) {
      saveLearnedAlias(oldCustomer, nextCustomer);
    }

    save();
    return { ...tx };
  }

  function updateLastAmount(newAmount) {
    if (history.length === 0) return null;
    return updateTransaction(history[0].id, { amount: newAmount });
  }

  function recordExpense(note, amount) {
    const numAmt = Number(amount);
    if (!Number.isFinite(numAmt) || numAmt <= 0) return null;
    const entry = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      dateKey: getTodayKey(),
      note: String(note || '').trim() || 'Shop Expense',
      amount: numAmt,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    expenses.unshift(entry);
    save();
    return entry;
  }

  function getExpenses() {
    return [...expenses];
  }

  function getDailySummary() {
    const today = getTodayKey();
    let creditToday = 0;
    let paidToday = 0;
    let expensesToday = 0;

    for (const h of history) {
      const entryDate = h.dateKey || today;
      if (entryDate !== today) continue;
      if (h.intent === 'CREDIT') {
        creditToday += Number(h.amount) || 0;
      } else if (h.intent === 'PAID') {
        paidToday += Number(h.amount) || 0;
      }
    }

    for (const e of expenses) {
      if ((e.dateKey || today) === today) {
        expensesToday += Number(e.amount) || 0;
      }
    }

    const totalUdhaar = Object.values(ledger).reduce((sum, bal) => sum + (Number(bal) || 0), 0);
    const netGalaCash = paidToday - expensesToday;
    return { creditToday, paidToday, expensesToday, netGalaCash, totalUdhaar };
  }

  function csvCell(val) {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function exportCsv() {
    const lines = ['Section,Customer Name,Phone,Pending Balance (INR),Intent,Amount (INR),Items,Time'];

    for (const [name, bal] of Object.entries(ledger)) {
      const phone = phones[name] ? `+91${phones[name]}` : '';
      lines.push(['LEDGER', name, phone, bal, '', '', '', ''].map(csvCell).join(','));
    }

    for (const h of history) {
      const phone = phones[h.customer] ? `+91${phones[h.customer]}` : '';
      lines.push(['TX', h.customer, phone, h.newBalance, h.intent, h.amount, h.items, h.time].map(csvCell).join(','));
    }

    return lines.join('\n');
  }

  function getCustomerHistory(name) {
    return history.filter((h) => h.customer.toLowerCase() === String(name || '').toLowerCase());
  }

  function getItemRates() {
    return { ...rates };
  }

  function setItemRate(item, ratePerUnit) {
    const cleanItem = String(item || '').trim().toLowerCase();
    const numRate = Number(ratePerUnit);
    if (!cleanItem || !Number.isFinite(numRate) || numRate <= 0) return null;
    rates[cleanItem] = Math.round(numRate);
    save();
    return { item: cleanItem, rate: rates[cleanItem] };
  }

  function normalizeUnitQty(qty, unit) {
    const u = String(unit || '').toLowerCase();
    if (u === 'g' || u === 'gm' || u === 'gram' || u === 'grams' || u === 'ml') {
      return qty / 1000;
    }
    return qty;
  }

  function learnRatesFromTx(itemsText, amount) {
    if (!itemsText || !Number.isFinite(amount) || amount <= 0) return;
    const matches = [...String(itemsText).toLowerCase().matchAll(/(\d+(?:\.\d+)?)\s*(kg|g|gm|gram|grams|litre|ml|packet|packets|pack)?\s+([a-z\u0B80-\u0BFF]+)/g)];
    if (matches.length !== 1) return;
    const qty = normalizeUnitQty(Number(matches[0][1]), matches[0][2]);
    const item = matches[0][3];
    if (qty > 0 && item) {
      rates[item] = Math.round(amount / qty);
      save();
    }
  }

  function estimateAmountFromItems(itemsText) {
    if (!itemsText) return { amount: 0, breakdown: [] };
    const matches = [...String(itemsText).toLowerCase().matchAll(/(\d+(?:\.\d+)?)\s*(kg|g|gm|gram|grams|litre|ml|packet|packets|pack)?\s+([a-z\u0B80-\u0BFF]+)/g)];
    let total = 0;
    const breakdown = [];
    for (const m of matches) {
      const qty = normalizeUnitQty(Number(m[1]), m[2]);
      const item = m[3];
      if (Object.prototype.hasOwnProperty.call(rates, item)) {
        const sub = Math.round(qty * rates[item]);
        total += sub;
        breakdown.push(`${m[1]}${m[2] ? ' ' + m[2] : ''} ${item} @ ₹${rates[item]} = ₹${sub}`);
      }
    }
    return { amount: total, breakdown };
  }

  function getCustomerLimit(name) {
    return limits[name] || DEFAULT_CREDIT_LIMIT;
  }

  function setCustomerLimit(name, limitVal) {
    const clean = String(name || '').trim();
    const num = Number(limitVal);
    if (!clean || !Number.isFinite(num) || num <= 0) return;
    limits[clean] = Math.round(num);
    save();
  }

  function settleCustomer(name) {
    const bal = ledger[name] || 0;
    if (bal <= 0) return null;
    return recordTransaction({
      customer: name,
      items: 'Full Khata Settlement',
      amount: bal,
      intent: 'PAID'
    });
  }

  function deleteLearnedAlias(aliasKey) {
    delete learnedAliases[String(aliasKey || '').toLowerCase()];
    save();
  }

  function getCustomerStats(name) {
    const outstanding = ledger[name] || 0;
    const limit = getCustomerLimit(name);
    const txs = getCustomerHistory(name);
    let totalCreditGiven = 0;
    let totalPaid = 0;
    let lastPaymentDate = 'No payments yet';

    for (const tx of txs) {
      if (tx.intent === 'CREDIT') {
        totalCreditGiven += Number(tx.amount) || 0;
      } else if (tx.intent === 'PAID') {
        totalPaid += Number(tx.amount) || 0;
        if (lastPaymentDate === 'No payments yet') {
          lastPaymentDate = `${tx.dateKey || getTodayKey()} ${tx.time || ''}`.trim();
        }
      }
    }

    let status = 'PENDING';
    if (outstanding <= 0) status = 'PAID';
    else if (outstanding > limit) status = 'OVERDUE';

    return {
      name,
      outstanding,
      limit,
      totalCreditGiven,
      totalPaid,
      lastPaymentDate,
      txCount: txs.length,
      status,
      transactions: txs
    };
  }

  function getDailyInsights() {
    const summary = getDailySummary();
    const today = getTodayKey();
    const todayTxs = history.filter((h) => (h.dateKey || today) === today);
    const topCustomers = Object.entries(ledger)
      .map(([name, balance]) => ({ name, balance }))
      .sort((a, b) => b.balance - a.balance)
      .slice(0, 5);

    return {
      totalSales: summary.creditToday + summary.paidToday,
      cashReceived: summary.paidToday,
      newCreditGiven: summary.creditToday,
      totalOutstanding: summary.totalUdhaar,
      expensesToday: summary.expensesToday,
      netGalaCash: summary.netGalaCash,
      txCount: todayTxs.length,
      topCustomers
    };
  }

  function getActivityBuckets(range = 'TODAY') {
    const today = getTodayKey();
    const now = new Date();
    const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    const filtered = history.filter((h) => {
      const dk = h.dateKey || today;
      if (range === 'TODAY') return dk === today;
      if (range === '7D') return new Date(dk) >= sevenDaysAgo;
      return true;
    });

    const buckets = [
      { lbl: '9 AM', credit: 0, cash: 0 },
      { lbl: '11 AM', credit: 0, cash: 0 },
      { lbl: '1 PM', credit: 0, cash: 0 },
      { lbl: '3 PM', credit: 0, cash: 0 },
      { lbl: '5 PM', credit: 0, cash: 0 },
      { lbl: '7 PM', credit: 0, cash: 0 }
    ];

    for (const h of filtered) {
      const timeStr = String(h.time || '').toLowerCase();
      const hourMatch = timeStr.match(/(\d{1,2})/);
      let hour = hourMatch ? Number(hourMatch[1]) : 17;
      if (timeStr.includes('pm') && hour < 12) hour += 12;
      if (timeStr.includes('am') && hour === 12) hour = 0;

      let idx = 4;
      if (hour < 10) idx = 0;
      else if (hour < 12) idx = 1;
      else if (hour < 14) idx = 2;
      else if (hour < 16) idx = 3;
      else if (hour < 18) idx = 4;
      else idx = 5;

      if (h.intent === 'CREDIT') buckets[idx].credit += Number(h.amount) || 0;
      else if (h.intent === 'PAID') buckets[idx].cash += Number(h.amount) || 0;
    }

    return buckets;
  }

  function exportJson() {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      profile,
      ledger,
      phones,
      limits,
      rates,
      learnedAliases,
      history
    }, null, 2);
  }

  function reset() {
    ledger = { ...DEFAULT_LEDGER };
    history = [];
    phones = {};
    limits = {};
    expenses = [];
    rates = { ...DEFAULT_RATES };
    save();
  }

  return {
    getLedger,
    getCustomerNames,
    getCustomerPhone,
    getAllPhones,
    getCustomerLimit,
    setCustomerLimit,
    settleCustomer,
    getCustomerStats,
    getDailyInsights,
    getActivityBuckets,
    getHistory,
    getCustomerHistory,
    getProfile,
    saveProfile,
    addCustomer,
    recordTransaction,
    recordExpense,
    getExpenses,
    undoLast,
    updateLastAmount,
    updateTransaction,
    getLearnedAliases,
    saveLearnedAlias,
    deleteLearnedAlias,
    getDailySummary,
    getItemRates,
    setItemRate,
    learnRatesFromTx,
    estimateAmountFromItems,
    exportCsv,
    exportJson,
    getTodayKey,
    reset
  };
})();
