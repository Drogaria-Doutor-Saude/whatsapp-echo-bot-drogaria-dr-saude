const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express().use(bodyParser.json());

// Insira aqui o TOKEN de acesso da Cloud API
const token = process.env.WHATSAPP_TOKEN;

// URL base da API
const whatsappApiUrl = "https://graph.facebook.com/v20.0";

app.post("/webhook", (req, res) => {
    const body = req.body;

    // Confirma recebimento
    res.sendStatus(200);

    // Verifica se há mensagem
    if (
        body.object &&
        body.entry &&
        body.entry[0].changes &&
        body.entry[0].changes[0].value.messages &&
        body.entry[0].changes[0].value.messages[0]
    ) {
        const phoneNumberId = body.entry[0].changes[0].value.metadata.phone_number_id;
        const from = body.entry[0].changes[0].value.messages[0].from;

        // ------------ SUA MENSAGEM AUTOMÁTICA ------------
        const replyMessage =
`Olá, bom dia! Seja bem-vindo(a) à Drogaria Dr. Saúde! Obrigado por entrar em contato. 😊
Como podemos te ajudar?

Atualmente estamos fora do horário de atendimento.

🕒 *Horários de Atendimento*
Segunda a sexta — 08h às 19h
Sábado — 08h às 18h
Feriado — 08h às 12h`;

        // Enviar mensagem
        axios({
            method: "POST",
            url: `${whatsappApiUrl}/${phoneNumberId}/messages`,
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            data: {
                messaging_product: "whatsapp",
                to: from,
                text: { body: replyMessage }
            }
        }).catch(err => console.error("Erro ao enviar mensagem:", err.response?.data || err));
    }
});

// Configuração do webhook (será usada pelo tutorial)
app.get("/webhook", (req, res) => {
    const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode && token === VERIFY_TOKEN) {
        res.status(200).send(challenge);
    } else {
        res.sendStatus(403);
    }
});

app.listen(3000, () => console.log("Bot rodando na porta 3000!"));
