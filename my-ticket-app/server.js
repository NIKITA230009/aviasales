const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = 3000;

// Настройка CORS для разрешения запросов с другого домена
app.use(cors({ origin: 'http://localhost:63342' }));
app.use(express.static(path.join(__dirname, 'web')));
app.use(bodyParser.json());

// Обслуживание загруженных изображений
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Отправка изображения клиенту (пример использования)
app.get('/get-image', (req, res) => {
    const imagePath = path.join(__dirname, 'uploads', 'air3.jpg'); // Убедитесь, что путь правильный и файл существует
    fs.readFile(imagePath, (err, data) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Ошибка при чтении изображения' });
        }
        res.writeHead(200, { 'Content-Type': 'image/jpeg' });
        res.end(data);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
