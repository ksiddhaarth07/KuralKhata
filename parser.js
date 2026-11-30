const VoiceParser = (() => {
  // Pre-parse phonetic ASR error correction map (longest/multi-word phrases first)
  const PHONETIC_CORRECTIONS = [
    // Multi-word numbers first
    ['five hundred', '500'],
    ['four hundred', '400'],
    ['three hundred', '300'],
    ['two hundred', '200'],
    ['hundred', '100'],
    ['thousand', '1000'],

    // Tamil & Tanglish numbers
    ['irunooru', '200'],
    ['munnooru', '300'],
    ['nanooru', '400'],
    ['naanooru', '400'],
    ['ainooru', '500'],
    ['nooru', '100'],
    ['aayiram', '1000'],
    ['moonu', '3'],
    ['rendu', '2'],
    ['oru', '1'],
    ['ஐந்நூறு', '500'],
    ['நானூறு', '400'],
    ['முந்நூறு', '300'],
    ['இருநூறு', '200'],
    ['நூறு', '100'],
    ['ஆயிரம்', '1000'],
    ['மூன்று', '3'],
    ['இரண்டு', '2'],
    ['ஒரு', '1'],

    // Names (Tamil & South Indian ASR mishearings)
    ['morgan', 'Murugan'],
    ['murgan', 'Murugan'],
    ['muruga', 'Murugan'],
    ['central', 'Senthil'],
    ['sentil', 'Senthil'],
    ['kavita', 'Kavitha'],
    ['முருகன்', 'Murugan'],
    ['செந்தில்', 'Senthil'],
    ['கவிதா', 'Kavitha'],

    // Ledger keywords
    ['cotton', 'kadan'],
    ['kadam', 'kadan'],
    ['garden', 'kadan'],
    ['udder', 'udhaar'],
    ['udar', 'udhaar'],
    ['kuduthutanga', 'paid'],
    ['kuduthutaru', 'paid'],
    ['kudutharu', 'paid'],
    ['jamaa', 'paid'],
    ['rattu', 'undo'],
    ['cancel', 'undo'],

    // Grocery items & units
    ['arcee', 'arisi'],
    ['arsi', 'arisi'],
    ['rice', 'arisi'],
    ['rc', 'arisi'],
    ['yennai', 'oil'],
    ['ennai', 'oil'],
    ['sakkarai', 'sugar'],
    ['sarkarai', 'sugar'],
    ['parupu', 'paruppu'],
    ['dal', 'paruppu'],
    ['kilos', 'kg'],
    ['kilo', 'kg'],
    ['liters', 'litre'],
    ['liter', 'litre'],

    // Currency
    ['ruba', 'rupees'],
    ['roopa', 'rupees'],
    ['rupee', 'rupees'],
    ['rs', 'rupees']
  ];

  const UNDO_PATTERN = /(undo|cancel last|delete last|கடைசி என்ட்ரி ரத்து|ரத்து)/i;
  const CONFIRM_PATTERN = /^(yes|yeah|yep|confirm|ok|okay|save|aama|ஆமா|சரி)$/i;
  const SUMMARY_PATTERN = /\b(today'?s summary|daily summary|innaiku hisab|today hisab|closing report)\b|(இன்றைய கணக்கு|இன்னைக்கு கணக்கு)/i;
  const EXPENSE_PATTERN = /\b(expense|expenses|selavu|kharcha|spent)\b|(செலவு)/i;
  const STATEMENT_PATTERN = /\b(statement|mini statement)\b|(ஸ்டேட்மென்ட்|பட்டியல்)/i;
  const SET_RATE_PATTERN = /\b(set\s+.*?\brate|rate\s+is|price\s+is|per\s+kg|per\s+litre|per\s+packet)\b|(விலை|ரேட்)/i;
  const SEND_REMINDER_PATTERN = /\b(send reminder|reminder|remind|vasooli)\b|(நினைவூட்டல்|வசூல்)/i;
  const ADD_CUSTOMER_PATTERN = /\b(add new customer|add customer|new customer|register customer)\b|(புதிய வாடிக்கையாளர்|வாடிக்கையாளர் சேர்)/i;
  const QUERY_BALANCE_PATTERN = /\b(what is|check|show|how much|evlo|yevlo|balance|hisab)\b|(எவ்வளவு|பேலன்ஸ்|பாக்கி|என்ன கணக்கு)/i;
  const PAID_PATTERN = /\b(paid|gave|cash|received|jama)\b|(கொடுத்துட்டாரு|தந்தார்|வரவு)/i;
  const CREDIT_PATTERN = /\b(credit|kadan|udhaar|kanakkula)\b|(கடன்|எழுது|கணக்குல)/i;

  const UNIT_QUANTITY_PATTERN = /\d+(?:\.\d+)?\s*(?:kg|g|gm|gram|grams|litre|ml|packet|packets|pack|pcs|piece|pieces|bag|bags|bottle|bottles)\b/gi;

  const NON_CUSTOMER_WORDS = new Set([
    'add', 'credit', 'kadan', 'udhaar', 'paid', 'gave', 'cash', 'received',
    'rupee', 'rupees', 'kg', 'litre', 'packet', 'arisi', 'oil', 'sugar',
    'paruppu', 'kanakkula', 'undo', 'கடன்', 'எழுது', 'கணக்குல', 'வரவு',
    'ரூபாய்', 'அரிசி', 'எண்ணெய்', 'பருப்பு', 'சர்க்கரை'
  ]);

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function levenshtein(a, b) {
    const s = a.toLowerCase();
    const t = b.toLowerCase();
    const m = s.length;
    const n = t.length;
    if (m === 0) return n;
    if (n === 0) return m;

    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i += 1) dp[i][0] = i;
    for (let j = 0; j <= n; j += 1) dp[0][j] = j;

    for (let i = 1; i <= m; i += 1) {
      for (let j = 1; j <= n; j += 1) {
        const cost = s[i - 1] === t[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[m][n];
  }

  function applyPhoneticCorrections(rawText) {
    let corrected = rawText.trim();
    let matchedLearnedAlias = false;

    if (typeof StorageEngine !== 'undefined' && typeof StorageEngine.getLearnedAliases === 'function') {
      const learned = StorageEngine.getLearnedAliases();
      for (const [alias, canonical] of Object.entries(learned)) {
        const isAscii = /^[\x00-\x7F]+$/.test(alias);
        const pattern = isAscii
          ? new RegExp(`\\b${escapeRegex(alias)}\\b`, 'gi')
          : new RegExp(`(^|\\s)${escapeRegex(alias)}(?=\\s|$)`, 'g');
        if (pattern.test(corrected)) {
          matchedLearnedAlias = true;
          corrected = corrected.replace(pattern, isAscii ? canonical : `$1${canonical}`);
        }
      }
    }

    for (const [source, target] of PHONETIC_CORRECTIONS) {
      const isAscii = /^[\x00-\x7F]+$/.test(source);
      const pattern = isAscii
        ? new RegExp(`\\b${escapeRegex(source)}\\b`, 'gi')
        : new RegExp(`(^|\\s)${escapeRegex(source)}(?=\\s|$)`, 'g');
      corrected = corrected.replace(pattern, isAscii ? target : `$1${target}`);
    }
    return {
      correctedText: corrected.replace(/\s+/g, ' ').trim(),
      matchedLearnedAlias
    };
  }

  function extractAmount(correctedText) {
    // 1. Explicit currency-tagged amount has highest priority
    const afterCurrency = correctedText.match(/(?:₹|rupees?)\s*(\d+(?:\.\d+)?)/i);
    if (afterCurrency) return Number(afterCurrency[1]);

    const beforeCurrency = correctedText.match(/(\d+(?:\.\d+)?)\s*(?:rupees?|ரூபாய்|₹)/i);
    if (beforeCurrency) return Number(beforeCurrency[1]);

    // 2. Strip quantities tied to item units (e.g., "2 kg", "1 litre", "500 g")
    const withoutUnitQuantities = correctedText.replace(UNIT_QUANTITY_PATTERN, ' ');
    const standaloneNumbers = withoutUnitQuantities.match(/\d+(?:\.\d+)?/g);
    if (standaloneNumbers && standaloneNumbers.length > 0) {
      return Number(standaloneNumbers[standaloneNumbers.length - 1]);
    }

    return 0;
  }

  function matchKnownCustomer(correctedText, knownCustomers) {
    const lowerText = correctedText.toLowerCase();

    // Exact boundary match first
    const exact = knownCustomers.find((name) => {
      const pattern = new RegExp(`(^|\\s)${escapeRegex(name.toLowerCase())}(\\s|'s|oda|kanakkula|கணக்குல|$)`, 'i');
      return pattern.test(lowerText);
    });
    if (exact) return { name: exact, isKnown: true };

    // Fuzzy Levenshtein <= 2 match on candidate tokens
    const tokens = correctedText.split(/\s+/);
    for (const rawTok of tokens) {
      const tok = rawTok
        .replace(/(kanakkula|கணக்குல|'s)$/i, '')
        .replace(/[^a-zA-Z\u0B80-\u0BFF]/g, '');
      if (tok.length < 4 || NON_CUSTOMER_WORDS.has(tok.toLowerCase())) continue;

      let bestMatch = null;
      let bestDist = 3;
      for (const known of knownCustomers) {
        const dist = levenshtein(tok, known);
        if (dist <= 2 && dist < bestDist) {
          bestDist = dist;
          bestMatch = known;
        }
      }
      if (bestMatch) return { name: bestMatch, isKnown: true };
    }

    return null;
  }

  function extractCustomer(correctedText, knownCustomers) {
    const knownMatch = matchKnownCustomer(correctedText, knownCustomers);
    if (knownMatch) return knownMatch;

    const firstRaw = correctedText.split(/\s+/)[0] || '';
    const cleanedToken = firstRaw
      .replace(/(kanakkula|கணக்குல|'s)$/i, '')
      .replace(/[^a-zA-Z\u0B80-\u0BFF]/g, '');

    if (!cleanedToken || /^\d+$/.test(cleanedToken) || NON_CUSTOMER_WORDS.has(cleanedToken.toLowerCase())) {
      return { name: 'Walk-in Customer', isKnown: false };
    }

    return {
      name: cleanedToken.charAt(0).toUpperCase() + cleanedToken.slice(1),
      isKnown: false
    };
  }

  function extractItems(correctedText, customerName, amount, isPaid) {
    let items = correctedText;

    if (customerName !== 'Walk-in Customer') {
      items = items.replace(new RegExp(`\\b${escapeRegex(customerName)}\\b`, 'gi'), ' ');
      items = items.replace(new RegExp(escapeRegex(customerName), 'gi'), ' ');
    }

    if (amount > 0) {
      items = items.replace(
        new RegExp(`(?:₹|rupees?)?\\s*\\b${escapeRegex(String(amount))}\\b\\s*(?:rupees?|ரூபாய்|₹)?`, 'gi'),
        ' '
      );
    }

    items = items
      .replace(/\b(credit|udhaar|kadan|gave|paid|cash|received|kanakkula|rupees?|for|in|to|account|entry)\b/gi, ' ')
      .replace(/(கடன்|எழுது|கணக்குல|கொடுத்துட்டாரு|தந்தார்|வரவு|ரூபாய்)/g, ' ')
      .replace(/[₹.,]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!items) {
      return isPaid ? 'Cash Settlement' : 'General Groceries';
    }

    return items;
  }

  function extractAddCustomerInfo(correctedText) {
    // Match 10-digit Indian mobile number (with optional spaces or +91)
    const compactDigits = correctedText.replace(/(\+91|[\s-])+/g, '');
    const phoneMatch = compactDigits.match(/([6-9]\d{9})/);
    const phone = phoneMatch ? phoneMatch[1] : '';

    const withoutCommand = correctedText
      .replace(/\b(add new customer|add customer|new customer|register customer|phone|mobile|number)\b/gi, ' ')
      .replace(/(புதிய வாடிக்கையாளர்|வாடிக்கையாளர் சேர்)/g, ' ')
      .replace(/(\+91)?[\s-]*[6-9](?:[\s-]*\d){9}/g, ' ')
      .replace(/[^a-zA-Z\u0B80-\u0BFF\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const firstToken = withoutCommand.split(/\s+/)[0] || '';
    const customer = firstToken
      ? firstToken.charAt(0).toUpperCase() + firstToken.slice(1)
      : '';

    return { customer, phone };
  }

  function extractQueryCustomer(correctedText, knownCustomers) {
    const knownMatch = matchKnownCustomer(correctedText, knownCustomers);
    if (knownMatch) return knownMatch;

    const stripped = correctedText
      .replace(/\b(what is|check|show|how much|evlo|yevlo|balance|hisab|kadan|credit|for|of)\b/gi, ' ')
      .replace(/(எவ்வளவு|பேலன்ஸ்|பாக்கி|என்ன கணக்கு|கடன்)/g, ' ')
      .replace(/'s\b/gi, ' ')
      .replace(/[^a-zA-Z\u0B80-\u0BFF\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const firstToken = stripped.split(/\s+/)[0] || '';
    if (!firstToken) return { name: '', isKnown: false };
    return {
      name: firstToken.charAt(0).toUpperCase() + firstToken.slice(1),
      isKnown: false
    };
  }

  function extractRateInfo(correctedText) {
    const rate = extractAmount(correctedText);
    const cleaned = correctedText
      .replace(/\b(set|rate|price|is|per|kg|litre|packet|rupees?|for|to)\b/gi, ' ')
      .replace(/(விலை|ரேட்|ரூபாய்)/g, ' ')
      .replace(/\d+(?:\.\d+)?/g, ' ')
      .replace(/[^a-zA-Z\u0B80-\u0BFF\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const item = (cleaned.split(/\s+/)[0] || '').toLowerCase();
    return { item, rate };
  }

  function extractReminderCustomer(correctedText, knownCustomers) {
    const knownMatch = matchKnownCustomer(correctedText, knownCustomers);
    if (knownMatch) return knownMatch;

    const stripped = correctedText
      .replace(/\b(send|reminder|remind|vasooli|to|for|payment)\b/gi, ' ')
      .replace(/(நினைவூட்டல்|வசூல்)/g, ' ')
      .replace(/[^a-zA-Z\u0B80-\u0BFF\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const firstToken = stripped.split(/\s+/)[0] || '';
    if (!firstToken) return { name: '', isKnown: false };
    return {
      name: firstToken.charAt(0).toUpperCase() + firstToken.slice(1),
      isKnown: false
    };
  }

  function scoreParsed(tx) {
    let score = 0;
    if (tx.intent === 'UNDO') score += 50;
    if (tx.intent === 'ADD_CUSTOMER' && tx.customer) score += 55;
    if (tx.intent === 'SET_RATE' && tx.items && tx.amount > 0) score += 55;
    if (tx.intent === 'SEND_REMINDER' && tx.customer) score += 55;
    if (tx.intent === 'QUERY_BALANCE' && tx.customer) score += 50;
    if (tx.amount > 0) score += 40;
    if (tx.isKnownCustomer) score += 30;
    if (tx.hasExplicitIntent) score += 15;
    return score;
  }

  function parse(rawText, knownCustomers = []) {
    const raw = String(rawText || '').trim();
    const { correctedText, matchedLearnedAlias } = applyPhoneticCorrections(raw);
    const wasCorrected = raw.toLowerCase() !== correctedText.toLowerCase();

    if (CONFIRM_PATTERN.test(correctedText)) {
      return {
        intent: 'CONFIRM',
        customer: '',
        items: '',
        amount: 0,
        phone: '',
        isKnownCustomer: false,
        matchedLearnedAlias: false,
        hasExplicitIntent: true,
        rawText: raw,
        correctedText,
        wasCorrected
      };
    }

    if (UNDO_PATTERN.test(correctedText)) {
      return {
        intent: 'UNDO',
        customer: '',
        items: '',
        amount: 0,
        phone: '',
        isKnownCustomer: false,
        hasExplicitIntent: true,
        rawText: raw,
        correctedText,
        wasCorrected
      };
    }

    if (SUMMARY_PATTERN.test(correctedText)) {
      return {
        intent: 'SUMMARY',
        customer: '',
        items: '',
        amount: 0,
        phone: '',
        isKnownCustomer: false,
        hasExplicitIntent: true,
        rawText: raw,
        correctedText,
        wasCorrected
      };
    }

    if (EXPENSE_PATTERN.test(correctedText)) {
      const expAmt = extractAmount(correctedText);
      const note = correctedText
        .replace(/\b(expense|expenses|selavu|kharcha|spent|rupees?|for)\b/gi, ' ')
        .replace(/(செலவு|ரூபாய்)/g, ' ')
        .replace(/\d+(?:\.\d+)?/g, ' ')
        .replace(/\s+/g, ' ')
        .trim() || 'Shop Expense';
      return {
        intent: 'EXPENSE',
        customer: '',
        items: note,
        amount: expAmt,
        phone: '',
        isKnownCustomer: false,
        hasExplicitIntent: true,
        rawText: raw,
        correctedText,
        wasCorrected
      };
    }

    if (STATEMENT_PATTERN.test(correctedText)) {
      const stmtCust = extractReminderCustomer(
        correctedText.replace(/\b(statement|mini statement)\b/gi, ' ').replace(/(ஸ்டேட்மென்ட்|பட்டியல்)/g, ' '),
        knownCustomers
      );
      return {
        intent: 'STATEMENT',
        customer: stmtCust.name,
        items: '',
        amount: 0,
        phone: '',
        isKnownCustomer: stmtCust.isKnown,
        hasExplicitIntent: true,
        rawText: raw,
        correctedText,
        wasCorrected
      };
    }

    // Split payment: e.g. "Murugan 340 bill 200 cash paid balance credit"
    const splitMatch = correctedText.match(/(\d+(?:\.\d+)?)\s*(?:rupees?)?\s*(?:bill|total).*?(\d+(?:\.\d+)?)\s*(?:rupees?)?\s*(?:cash|paid)/i);
    if (splitMatch) {
      const totalBill = Number(splitMatch[1]);
      const cashPaid = Number(splitMatch[2]);
      if (totalBill > 0 && cashPaid > 0 && cashPaid < totalBill) {
        const customerInfo = extractCustomer(correctedText, knownCustomers);
        return {
          intent: 'SPLIT',
          customer: customerInfo.name,
          phone: '',
          items: `Split Bill (Total ₹${totalBill})`,
          amount: totalBill,
          cashPaid,
          creditBalance: totalBill - cashPaid,
          isSplit: true,
          isKnownCustomer: customerInfo.isKnown || matchedLearnedAlias,
          matchedLearnedAlias,
          hasExplicitIntent: true,
          rawText: raw,
          correctedText,
          wasCorrected
        };
      }
    }

    // Change calculator: e.g. "340 bill 500 note given"
    const changeMatch = correctedText.match(/(\d+(?:\.\d+)?)\s*(?:rupees?)?\s*(?:bill|total).*?(\d+(?:\.\d+)?)\s*(?:rupees?)?\s*(?:note|given)/i);
    if (changeMatch) {
      const billAmt = Number(changeMatch[1]);
      const noteAmt = Number(changeMatch[2]);
      if (billAmt > 0 && noteAmt > billAmt) {
        return {
          intent: 'CHANGE',
          customer: '',
          items: `Bill ₹${billAmt}, Note ₹${noteAmt}`,
          amount: billAmt,
          noteGiven: noteAmt,
          changeDue: noteAmt - billAmt,
          phone: '',
          isKnownCustomer: false,
          hasExplicitIntent: true,
          rawText: raw,
          correctedText,
          wasCorrected
        };
      }
    }

    if (SET_RATE_PATTERN.test(correctedText)) {
      const { item, rate } = extractRateInfo(correctedText);
      return {
        intent: 'SET_RATE',
        customer: '',
        items: item,
        amount: rate,
        phone: '',
        isKnownCustomer: false,
        hasExplicitIntent: true,
        rawText: raw,
        correctedText,
        wasCorrected
      };
    }

    if (SEND_REMINDER_PATTERN.test(correctedText)) {
      const remCust = extractReminderCustomer(correctedText, knownCustomers);
      return {
        intent: 'SEND_REMINDER',
        customer: remCust.name,
        items: '',
        amount: 0,
        phone: '',
        isKnownCustomer: remCust.isKnown,
        hasExplicitIntent: true,
        rawText: raw,
        correctedText,
        wasCorrected
      };
    }

    if (ADD_CUSTOMER_PATTERN.test(correctedText)) {
      const { customer, phone } = extractAddCustomerInfo(correctedText);
      return {
        intent: 'ADD_CUSTOMER',
        customer,
        phone,
        items: '',
        amount: 0,
        isKnownCustomer: false,
        hasExplicitIntent: true,
        rawText: raw,
        correctedText,
        wasCorrected
      };
    }

    const amount = extractAmount(correctedText);
    const isPaid = PAID_PATTERN.test(correctedText);

    if (QUERY_BALANCE_PATTERN.test(correctedText) && amount === 0 && !isPaid) {
      const queryCustomer = extractQueryCustomer(correctedText, knownCustomers);
      return {
        intent: 'QUERY_BALANCE',
        customer: queryCustomer.name,
        phone: '',
        items: '',
        amount: 0,
        isKnownCustomer: queryCustomer.isKnown,
        hasExplicitIntent: true,
        rawText: raw,
        correctedText,
        wasCorrected
      };
    }

    const isCredit = CREDIT_PATTERN.test(correctedText);
    const intent = isPaid ? 'PAID' : 'CREDIT';
    const hasExplicitIntent = isPaid || isCredit;
    const customerInfo = extractCustomer(correctedText, knownCustomers);
    const items = extractItems(correctedText, customerInfo.name, amount, isPaid);

    return {
      intent,
      customer: customerInfo.name,
      phone: '',
      items,
      amount,
      isKnownCustomer: customerInfo.isKnown || matchedLearnedAlias,
      matchedLearnedAlias,
      hasExplicitIntent,
      rawText: raw,
      correctedText,
      wasCorrected
    };
  }

  function computeConfidence(tx, altResults) {
    let confidence = 0;
    const reasons = [];

    if (tx.isKnownCustomer || tx.matchedLearnedAlias) {
      confidence += 35;
      reasons.push(tx.matchedLearnedAlias ? 'Matched learned voice alias (+35)' : 'Matched known customer (+35)');
    }
    if (tx.amount > 0) {
      confidence += 35;
      reasons.push('Clear rupee amount (+35)');
    }
    if (tx.hasExplicitIntent) {
      confidence += 20;
      reasons.push(`Explicit ${tx.intent} keyword (+20)`);
    }
    if (altResults.length >= 2 && altResults[0].amount > 0 && altResults[0].amount === altResults[1].amount) {
      confidence += 10;
      reasons.push('Top 2 ASR hypotheses agreed on amount (+10)');
    }

    return { confidence: Math.min(100, confidence), reasons };
  }

  function parseBest(alternatives, knownCustomers = []) {
    const list = Array.isArray(alternatives)
      ? alternatives.filter((item) => String(item || '').trim().length > 0)
      : [String(alternatives || '')];

    if (list.length === 0) {
      const emptyParsed = parse('', knownCustomers);
      return { ...emptyParsed, confidence: 0, reasons: [] };
    }

    const altResults = [];
    let best = null;
    let bestScore = -1;

    for (const alt of list) {
      const parsed = parse(alt, knownCustomers);
      altResults.push(parsed);
      const score = scoreParsed(parsed);
      if (score > bestScore) {
        bestScore = score;
        best = { ...parsed, score, alternativesTried: list.length };
      }
    }

    const { confidence, reasons } = computeConfidence(best, altResults);
    return { ...best, confidence, reasons };
  }

  return { parse, parseBest, scoreParsed };
})();
