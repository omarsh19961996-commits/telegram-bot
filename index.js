import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const TOKEN = process.env.BOT_TOKEN;

// ================= MAIN MENU =================
async function sendMainMenu(chatId) {
    await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            chat_id: chatId,
            text: "اختر:",
            reply_markup: {
                inline_keyboard: [
                    [{ text: "المشتريات", callback_data: "purchases" }]
                ]
            }
        })
    });
}

// ================= PURCHASES =================
async function sendPurchases(chatId) {

    // حالياً بيانات وهمية (بعدين نربط SQL)
    const invoices = [
        { number: 1001, guid: "1" },
        { number: 1002, guid: "2" },
        { number: 1003, guid: "3" }
    ];

    const buttons = invoices.map(inv => [{
        text: `فاتورة ${inv.number}`,
        callback_data: `inv_${inv.guid}`
    }]);

    await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            chat_id: chatId,
            text: "اختر فاتورة:",
            reply_markup: { inline_keyboard: buttons }
        })
    });
}

// ================= SEND INVOICE =================
async function sendInvoice(chatId, id) {

    await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            chat_id: chatId,
            text: `تم اختيار الفاتورة رقم ${id}`
        })
    });
}

// ================= WEBHOOK =================
app.post("/webhook", async (req, res) => {

    const body = req.body;

    try {

        if (body.message) {
            const chatId = body.message.chat.id;

            if (body.message.text === "/start") {
                await sendMainMenu(chatId);
            }
        }

        if (body.callback_query) {
            const data = body.callback_query.data;
            const chatId = body.callback_query.from.id;

            if (data === "purchases") {
                await sendPurchases(chatId);
            }

            if (data.startsWith("inv_")) {
                const id = data.replace("inv_", "");
                await sendInvoice(chatId, id);
            }
        }

    } catch (err) {
        console.log("ERROR:", err);
    }

    res.sendStatus(200);
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});