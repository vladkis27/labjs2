    // Варіант 11
    // https://api.frankfurter.dev/v1/latest
    const API_URL = 'https://api.frankfurter.dev/v1/latest';
    const storage_key = 'currencies-saved';
    const form = document.getElementById('search-form');
    const amountInput = document.getElementById('amount');
    const fromSelect = document.getElementById('fromSelect');
    const toSelect = document.getElementById('toSelect');   
    const btn = form.querySelector('button[type="submit"]');
    const statusEl = document.getElementById('status');
    const resultsEl = document.getElementById('results');
    const savedEl = document.getElementById('saved');
    const CURRENCIES = ['EUR', 'USD', 'IDR', 'PLN', 'GBP', 'JPY', 'CHF', 'CAD'];
    let saved = JSON.parse(localStorage.getItem(storage_key) || '[]');

    async function load(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
    }


    function fillSelects() {
        CURRENCIES.forEach(function (code) {
            const optionFrom = document.createElement('option');
            optionFrom.value = code;
            optionFrom.textContent = code;
            if(code === 'EUR') optionFrom.selected = true;
            fromSelect.appendChild(optionFrom);

            const optionTo = document.createElement('option');
            optionTo.value = code;
            optionTo.textContent = code;
            if(code === 'USD') optionTo.selected = true;
            toSelect.appendChild(optionTo);
        });
    }
    function renderValue(value, isSavedList) {
        const div = document.createElement('div');  
        const pairInfo = document.createElement('p');
        const dateEl = document.createElement('p');
        const actionBtn = document.createElement('button');

        pairInfo.textContent = `${value.amount} ${value.from} -> ${value.converted} ${value.to} (курс ${value.rate})`;
        div.appendChild(pairInfo);
        dateEl.textContent = `Дата курсу: ${value.date}`;
        div.appendChild(dateEl);
        actionBtn.type = 'button';
        if (isSavedList) {
            actionBtn.textContent = "Remove";
            actionBtn.onclick = function () {
                saved = saved.filter(function (item) {
                    return !(item.id === value.id && item.amount === value.amount && item.date === value.date);
                });
                localStorage.setItem(storage_key, JSON.stringify(saved));
                renderSaved();
            }
        } else {
            actionBtn.textContent = "Add";
            actionBtn.onclick = function () {
                const exists = saved.some(function (item) {
                    return item.id === value.id && item.amount === value.amount && item.date === value.date;
                });
                if (!exists) {
                    saved.push(value);
                    localStorage.setItem(storage_key, JSON.stringify(saved));
                    renderSaved();
                }
            }
        }
        div.appendChild(actionBtn);
        return div;
    }

    function renderSaved() {
        savedEl.textContent = '';
        if (saved.length === 0) {
            savedEl.textContent = 'Favorites are empty';
            return;
        }
        saved.forEach(function (item) {
            savedEl.appendChild(renderValue(item, true));
        });
    }

    async function convertCurrency() {
        const amount = amountInput.value;
        const from = fromSelect.value;
        const to = toSelect.value;
        if(from === to) {
            resultsEl.textContent = '';
            statusEl.textContent = '';
            const item = {
                id: `${from}-${to}`,
                from: from,
                to: to,
                amount: amount,
                rate: 1,
                converted: amount.toFixed(4),
                date: new Date().toISOString().split('T')[0]
            };
            resultsEl.appendChild(renderValue(item, false));
            return;
        }
        btn.disabled = true;
        resultsEl.textContent = '';
        statusEl.textContent = 'Searching';
        const url = `${API_URL}?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`;

        try {
            const json = await load(url);
            const rate = json.rates[to];
            statusEl.textContent = '';
            const converted = (amount * rate).toFixed(4);

            const valueData = {
                id: `${from}-${to}`,    
                from: from,
                to: to,
                amount: amount,
                rate: rate,
                converted: converted,
                date: json.date || "Unknown"
            };
            resultsEl.appendChild(renderValue(valueData, false));

        } catch(err) {
            if(err.message === '404' || err.message === '422') {
                statusEl.textContent = 'Not found';
            } else {
                statusEl.textContent = 'Cant load';
            }
        } finally {
            btn.disabled = false;
        }
    }
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            convertCurrency();
    });
    fillSelects();
    renderSaved();