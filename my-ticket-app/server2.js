const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 4000;
const ticketsFile = path.join(__dirname, 'web', 'tickets.txt');

// Настройка CORS для разрешения запросов с другого домена
app.use(cors({ origin: 'http://localhost:63342' }));
app.use(express.static(path.join(__dirname, 'web')));
app.use(bodyParser.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'web', 'avia_sale2.html'));
});

app.post('/buy-ticket', (req, res) => {
    const { from, to, departDate, returnDate } = req.body;
    const ticketKey = `${from},${to},${departDate},${returnDate}`;

    fs.readFile(ticketsFile, 'utf8', (err, data) => {
        if (err) {
            console.error('Ошибка чтения файла:', err);
            return res.status(500).send('Ошибка сервера при чтении файла');
        }

        const lines = data.trim().split('\n');
        let ticketFound = false;
        const newLines = lines.map(line => {
            const [fromCity, toCity, depDate, retDate, count, price] = line.split(',');

            if (fromCity === from && toCity === to && depDate === departDate && retDate === returnDate) {
                ticketFound = true;
                let newCount = parseInt(count, 10) - 1;
                if (newCount < 0) {
                    newCount = 0;
                }
                return `${fromCity},${toCity},${depDate},${retDate},${newCount},${price}`;
            } else {
                return line;
            }
        });

        if (!ticketFound) {
            return res.status(404).send('Билеты не найдены');
        }

        fs.writeFile(ticketsFile, newLines.join('\n'), 'utf8', (err) => {
            if (err) {
                console.error('Ошибка записи файла:', err);
                return res.status(500).send('Ошибка сервера при записи файла');
            }

            const remainingTickets = newLines.find(line => line.startsWith(ticketKey)).split(',')[4];
            if (remainingTickets === '0') {
                return res.send({ message: 'Билетов нет' });
            } else {
                return res.send({ message: 'Билет куплен', remainingTickets });
            }
        });
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
