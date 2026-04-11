const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');

const app = express();
const isDevelopment = process.env.NODE_ENV !== 'production';

// Conectar ao MongoDB
connectDB();

// Middleware
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (isDevelopment) {
    // Mantem logs em desenvolvimento sem vazar payload/headers em producao.
    app.use((req, res, next) => {
        console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
        next();
    });
}

// Teste de conexão
app.get('/api/test', (req, res) => {
    console.log('Teste de conexão recebido');
    res.json({ message: 'Backend está funcionando!' });
});

// Rotas
app.use('/api/questions', require('./routes/questions'));

// Tratamento de erros
app.use((err, req, res, next) => {
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ success: false, error: 'Payload muito grande' });
    }
    console.error('Erro:', err);
    res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: isDevelopment ? err.message : undefined
    });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
        console.log(`Banco de dados: oracclum`);
        console.log(`URL do MongoDB: mongodb://127.0.0.1:27017/oracclum`);
        console.log(`Ambiente: ${process.env.NODE_ENV || 'development'}`);
    });
}

module.exports = app;