const tradeForm = document.getElementById("tradeForm");
const tradeList = document.getElementById("tradeList");

let trades = JSON.parse(localStorage.getItem("trades")) || [];

function renderTrades() {
    tradeList.innerHTML = "";
    trades.forEach((trade) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${trade.pair}</td>
            <td>${trade.direction}</td>
            <td>1:${trade.rr}</td>
            <td>${trade.outcome}</td>
        `;
        tradeList.appendChild(row);
    });
}

tradeForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const newTrade = {
        pair: document.getElementById("pair").value.trim().toUpperCase(),
        direction: document.getElementById("direction").value,
        rr: document.getElementById("rr").value,
        outcome: document.getElementById("outcome").value
    };

    trades.push(newTrade);
    localStorage.setItem("trades", JSON.stringify(trades));
    renderTrades();
    tradeForm.reset();
});

renderTrades();
