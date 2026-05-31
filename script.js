let transactions = [];
let chart = null;

// โหลดข้อมูลเก่า
const savedData = localStorage.getItem("transactions");

if (savedData) {
    transactions = JSON.parse(savedData);
}

// เริ่มต้นแสดงผล
updateUI();

function addTransaction() {

    const description =
        document.getElementById("description").value;

    const amount =
        Number(document.getElementById("amount").value);

    const type =
        document.getElementById("type").value;

    if (description === "" || amount <= 0) {
        alert("กรุณากรอกข้อมูลให้ครบ");
        return;
    }

    const date = new Date();

    transactions.push({
        description,
        amount,
        type,
        date: date.toLocaleString("th-TH")
    });

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    document.getElementById("description").value = "";
    document.getElementById("amount").value = "";

    updateUI();
}

function updateUI() {

    let income = 0;
    let expense = 0;

    const list =
        document.getElementById("list");

    const allList =
        document.getElementById("allList");

    list.innerHTML = "";

    if (allList) {
        allList.innerHTML = "";
    }

    // แสดง 5 รายการล่าสุด
    const latestFive =
        [...transactions].reverse().slice(0, 5);

    latestFive.forEach(item => {

        const li =
            document.createElement("li");

        const sign =
            item.type === "income" ? "+" : "-";

        li.innerHTML = `
            <strong>${item.description}</strong><br>
            ${sign}${item.amount} บาท<br>
            <small>${item.date}</small>
        `;

        list.appendChild(li);
    });

    // แสดงรายการทั้งหมด
    if (allList) {

        [...transactions].reverse().forEach(item => {

            const li =
                document.createElement("li");

            const sign =
                item.type === "income" ? "+" : "-";

            li.innerHTML = `
                <strong>${item.description}</strong><br>
                ${sign}${item.amount} บาท<br>
                <small>${item.date}</small>
            `;

            allList.appendChild(li);
        });
    }

    // คำนวณยอดรวม
    transactions.forEach(item => {

        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }
    });

    document.getElementById("income").textContent =
        income;

    document.getElementById("expense").textContent =
        expense;

    document.getElementById("balance").textContent =
        income - expense;

    updateChart();
}

function clearData() {

    if (confirm("ต้องการล้างข้อมูลทั้งหมดหรือไม่?")) {

        transactions = [];

        localStorage.removeItem("transactions");

        updateUI();
    }
}

function toggleAllTransactions() {

    const section =
        document.getElementById("allTransactions");

    const btn =
        document.getElementById("showAllBtn");

    if (!section || !btn) return;

    const isHidden =
        section.style.display === "none" ||
        section.style.display === "";

    if (isHidden) {

        section.style.display = "block";
        btn.textContent = "🔼 ซ่อนรายการ";

    } else {

        section.style.display = "none";
        btn.textContent = "👀 ดูทั้งหมด";
    }
}

function updateChart() {

    const labels = [];
    const incomeData = [];
    const expenseData = [];

    transactions.forEach(item => {

        const day =
            item.date.split(" ")[0];

        let index =
            labels.indexOf(day);

        if (index === -1) {

            labels.push(day);
            incomeData.push(0);
            expenseData.push(0);

            index =
                labels.length - 1;
        }

        if (item.type === "income") {
            incomeData[index] += item.amount;
        } else {
            expenseData[index] += item.amount;
        }
    });

    const ctx =
        document.getElementById("expenseChart");

    if (!ctx) return;

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [
                {
                    label: "📈 รายรับ",
                    data: incomeData,
                    backgroundColor:
                        "rgba(34,197,94,0.7)"
                },
                {
                    label: "📉 รายจ่าย",
                    data: expenseData,
                    backgroundColor:
                        "rgba(239,68,68,0.7)"
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}