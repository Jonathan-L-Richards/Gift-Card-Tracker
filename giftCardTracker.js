//initializing html element variables for GC dialog
const addGCForm = document.getElementById('add-gift-card-form');
const addGCDialog = document.getElementById('add-gift-card-dialog');
const addGCBtn = document.getElementById('add-gift-card');
const closeGCDialogBtn = document.getElementById('close-gift-card-form');
const gCNameInput = document.getElementById('gift-card-name-input');
const gCBalanceInput = document.getElementById('gift-card-balance-input');
const gCColorInput = document.getElementById('gift-card-color-input');
const gCContainer = document.getElementById('gift-card-container');
const submitGCBtn = document.getElementById('submit-gc')

//initializing html element variables for transaction dialog
const addTransactionForm = document.getElementById('add-transaction-form');
const addTransactionDialog = document.getElementById('add-transaction-dialog');
const addTransactionBtn = document.getElementById('add-transaction');
const closeTransactionDialogBtn = document.getElementById('close-transaction-form');
const transactionNameInput = document.getElementById('transaction-name-input');
const transactionAmountInput = document.getElementById('transaction-amount-input');
const transactionDateInput = document.getElementById('transaction-date-input');
const submitTransactionBtn = document.getElementById('submit-transaction');
const gcDropdown = document.getElementById('gc-dropdown');

let giftCards = {};

const formatPrice = num => {
    return num.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })
};

const formatDate = date => {
    return date.toLocaleString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    })
}

const setData = () => {
    localStorage.setItem('giftCards', JSON.stringify(giftCards));
    localStorage.setItem('runningId', JSON.stringify(GiftCard.runningId));
    localStorage.setItem('transactionRunningId', JSON.stringify(Transaction.runningId));
}

const getData = () => {
    giftCards = localStorage.getItem('giftCards') ? JSON.parse(localStorage.getItem('giftCards')) : {};
    GiftCard.runningId = localStorage.getItem('runningId') ? JSON.parse(localStorage.getItem('runningId')) : 0;
    Transaction.runningId = localStorage.getItem('transactionRunningId') ? JSON.parse(localStorage.getItem('transactionRunningId')) : 0;
}

const updateGCUI = () => {
    gCContainer.innerHTML = '';
    gcDropdown.innerHTML = '';
    for (const gc in giftCards) {
        if (giftCards[gc].balance <= 0 ) {
            delete giftCards[gc]
            continue
        }
        gCContainer.innerHTML += GiftCard.HTML(giftCards[gc]);
        gcDropdown.innerHTML += `<option value="${giftCards[gc].id}">${giftCards[gc].name}</option>`;
    };
    if (Object.values(giftCards).length === 0) {
        gCContainer.innerHTML = `
        <h4 style="text-align: center">It doesn't look like you have any gift cards saved yet.</h4>
        <p style="text-align: center">Click the '+' button in the bottom corner to add your first gift card.</p>`;
    }
    document.querySelectorAll('.delete-gc').forEach(btn => {
        btn.addEventListener('click', () => {
            if (confirm("Are you sure you want to delete this gift card?")) {
                let id = btn.id.replace('delete-', '');
                console.log('id', id);
                delete giftCards[id];
                if (Object.values(giftCards).length === 0) {
                    GiftCard.runningId = 0;
                }
                setData();
                updateGCUI();
            };
        });
    });
    document.querySelectorAll('.delete-transaction').forEach(btn => {
        btn.addEventListener('click', () => {
            if (confirm("Are you sure you want to delete this transaction?")) {
                let gc = giftCards[btn.dataset.gcId];
                let transaction = gc.transactions.find(trans => trans.id == +btn.id);
                gc.balance += transaction.amount;
                gc.transactions = gc.transactions.filter(trans => trans.id !== +btn.id).sort((a, b) => new Date(a.date) - new Date(b.date));
                setData();
                updateGCUI();
            }
        })
    })
}

document.addEventListener('DOMContentLoaded', () => {
    getData();
    updateGCUI();
});



class GiftCard {
    constructor(name, color, startBalance) {
        this.name = name;
        this.color = color;
        this.balance = +startBalance;
        this.transactions = [];
        this.id = `gc${GiftCard.runningId}`;
        GiftCard.runningId++;
    }


    static runningId = 0;
    static HTML(gc) {
        let transactionStr = ``;
        for (const transaction of gc.transactions) {
            transactionStr += `
            <div class="transaction">
                <h4>${transaction.name}</h4>
                <p>${formatDate(new Date(transaction.date))}</p>
                <p>${formatPrice(transaction.amount)}</p>
                <button data-gc-id="${gc.id}" id="${transaction.id}" type="button" class="delete-transaction">
                    <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                    </svg>
                </button>
            </div>
            `;
        }

        //Finish this section once the transaction HTML string is finalized

        return `<div class="gift-card">
            <button id="delete-${gc.id}" class="delete-gc">
                <svg xmlns="http://www.w3.org/2000/svg" height="30px" viewBox="0 -960 960 960" width="30px" fill="#c9c9c9"><path d="m480-444.62-209.69 209.7q-7.23 7.23-17.5 7.42-10.27.19-17.89-7.42-7.61-7.62-7.61-17.7 0-10.07 7.61-17.69L444.62-480l-209.7-209.69q-7.23-7.23-7.42-17.5-.19-10.27 7.42-17.89 7.62-7.61 17.7-7.61 10.07 0 17.69 7.61L480-515.38l209.69-209.7q7.23-7.23 17.5-7.42 10.27-.19 17.89 7.42 7.61 7.62 7.61 17.7 0 10.07-7.61 17.69L515.38-480l209.7 209.69q7.23 7.23 7.42 17.5.19 10.27-7.42 17.89-7.62 7.61-17.7 7.61-10.07 0-17.69-7.61L480-444.62Z"/></svg>
            </button>
            <h3>${gc.name}</h3>
            <div class="color-container">
                <div style="background-color: ${gc.color}" class="color"></div>
                <p>Balance: <strong>${formatPrice(gc.balance)}</strong></p>
            </div>
            ${transactionStr ?
                `<details>
                    <summary>Transactions</summary>
                    ${transactionStr}
                </details>` : ''}
        </div>`


    }
}

class Transaction {
    constructor(name, amount, date) {
        this.name = name;
        this.amount = +amount;
        this.date = date;
        this.id = Transaction.runningId;
        Transaction.runningId++;
    }

    static runningId = 0;
}

closeGCDialogBtn.addEventListener('click', () => {
    addGCDialog.close();
});

addGCBtn.addEventListener('click', () => {
    addGCDialog.showModal()
});

addTransactionBtn.addEventListener('click', () => {
    if (Object.keys(giftCards).length > 0) {
        addTransactionDialog.showModal();
    }

    else {
        alert("You must add a gift card before you add a transaction.")
    }
    
});

closeTransactionDialogBtn.addEventListener('click', () => {
    addTransactionDialog.close();
});



addGCForm.addEventListener('submit', () => {
    console.log('form');
    let name = gCNameInput.value;
    let balance = gCBalanceInput.value;
    let color = gCColorInput.value;
    let dupe = Object.values(giftCards).find(gc => gc.name == name);
    if (dupe) {
        alert(`You already have a gift card named "${name}." Please choose a different name for you gift card.`);
        return
    }

    let gC = new GiftCard(name, color, balance);
    giftCards[gC.id] = gC;
    console.log(giftCards);
    updateGCUI();
    setData();
});

getData()
console.log(giftCards)

addTransactionForm.addEventListener('submit', () => {
    let gc = giftCards[gcDropdown.value];
    let name = transactionNameInput.value;
    let amount = transactionAmountInput.value;


    if (amount > gc.balance) {
        alert(`The transaction amount is more than the remaining balance on this gift card. Outstanding balance: ${formatPrice(amount - gc.balance)}`);
        amount = gc.balance;
        gc.balance = 0;
    } else {
        gc.balance -= amount;
    }
    const [year, month, day] = transactionDateInput.value.split('-').map(Number);
    let date = new Date(year, month - 1, day);
    let transaction = new Transaction(name, amount, date);
    gc.transactions.push(transaction);
    gc.transactions = gc.transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
    //Finish logic for subtracting amount from balance and what to do when the amount is too great
    setData();
    updateGCUI();
})



