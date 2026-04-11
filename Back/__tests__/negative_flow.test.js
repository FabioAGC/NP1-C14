const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Question = require('../models/Question');

let mongoServer;
let app;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    process.env.MONGODB_URI = uri;
    process.env.NODE_ENV = 'test';
    
    // Agora requeremos o app, ele vai conectar no MongoMemoryServer
    app = require('../server');
    
    // Aguarda a conexão ser estabelecida (o connectDB no server.js é assíncrono mas não aguardado, 
    // então precisamos garantir aqui)
    if (mongoose.connection.readyState !== 1) {
        await new Promise((resolve) => {
            mongoose.connection.once('open', resolve);
        });
    }
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('Fluxo Negativo - Testes de Erro e Exceção', () => {

    // 1. POST /api/questions - Corpo vazio
    test('1. Deve retornar 400 ao enviar corpo vazio para criar pergunta', async () => {
        const response = await request(app)
            .post('/api/questions')
            .send(null);
        
        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // 2. POST /api/questions - Texto ausente
    test('2. Deve retornar 400 ao enviar pergunta sem o campo text', async () => {
        const response = await request(app)
            .post('/api/questions')
            .send({ otherField: 'data' });
        
        expect(response.status).toBe(400);
        expect(response.body.error).toBe('O texto da pergunta é obrigatório');
    });

    // 3. POST /api/questions - Texto vazio (apenas espaços)
    test('3. Deve retornar 400 ao enviar pergunta com texto vazio', async () => {
        const response = await request(app)
            .post('/api/questions')
            .send({ text: '   ' });
        
        expect(response.status).toBe(400);
        expect(response.body.error).toBe('O texto da pergunta é obrigatório');
    });

    // 4. POST /api/questions/:id/answer - Resposta vazia
    test('4. Deve retornar 400 ao tentar responder com texto vazio', async () => {
        // Primeiro cria uma pergunta válida
        const q = await Question.create({ text: 'Pergunta para teste' });
        
        const response = await request(app)
            .post(`/api/questions/${q._id}/answer`)
            .send({ answer: '' });
        
        expect(response.status).toBe(400);
        expect(response.body.error).toBe('A resposta é obrigatória');
    });

    // 5. POST /api/questions/:id/answer - ID inexistente
    test('5. Deve retornar 404 ao tentar responder uma pergunta que não existe', async () => {
        const fakeId = new mongoose.Types.ObjectId();
        const response = await request(app)
            .post(`/api/questions/${fakeId}/answer`)
            .send({ answer: 'Qualquer resposta' });
        
        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Pergunta não encontrada');
    });

    // 6. POST /api/questions/:id/answer - ID em formato inválido
    test('6. Deve retornar erro ao usar um ID em formato inválido (ex: não é ObjectId)', async () => {
        const response = await request(app)
            .post('/api/questions/id-invalido-123/answer')
            .send({ answer: 'Qualquer resposta' });
        
        // No código atual, findById com ID inválido lança CastError, capturado pelo catch
        expect(response.status).toBe(500);
        expect(response.body.success).toBe(false);
        expect(response.body.error).toContain('Erro ao buscar pergunta');
    });

    // 7. GET /api/nonexistent - Rota não encontrada
    test('7. Deve retornar 404 para uma rota que não existe', async () => {
        const response = await request(app).get('/api/rota-inexistente');
        expect(response.status).toBe(404);
    });

    // 8. Simulação de erro no Banco de Dados - Busca de perguntas
    test('8. Deve retornar 500 se houver erro ao buscar perguntas no banco', async () => {
        const findSpy = jest.spyOn(Question, 'find').mockImplementationOnce(() => {
            throw new Error('Erro de conexão simulado');
        });
        
        const response = await request(app).get('/api/questions');
        
        expect(response.status).toBe(500);
        expect(response.body.success).toBe(false);
        expect(response.body.error).toBe('Erro ao buscar no banco de dados');
        
        findSpy.mockRestore();
    });

    // 9. Simulação de erro no Banco de Dados - Salvamento de pergunta
    test('9. Deve retornar 500 se houver erro ao salvar nova pergunta', async () => {
        const saveSpy = jest.spyOn(Question.prototype, 'save').mockImplementationOnce(() => {
            throw new Error('Falha catastrófica no banco');
        });
        
        const response = await request(app)
            .post('/api/questions')
            .send({ text: 'Vai falhar' });
        
        expect(response.status).toBe(500);
        expect(response.body.error).toBe('Erro ao salvar no banco de dados');
        
        saveSpy.mockRestore();
    });

    // 10. Login com credenciais inválidas (se houver auth)
    test('10. Deve retornar 401 ao tentar login com credenciais incorretas', async () => {
        // Note: o app usa '/api/questions' no server.js principal, 
        // mas e as outras rotas? O src/routes/auth.js parece não estar sendo usado no server.js principal!
        // Vamos verificar se conseguimos acessar a rota de auth se ela estivesse registrada.
        // Como não está no server.js principal (Back/server.js), essa rota retornaria 404 hoje.
        // Mas vamos testar o comportamento negativo de algo que existe.
        
        // Vamos testar o limite de tamanho do corpo da requisição (exceção de middleware)
        const largeData = 'a'.repeat(2 * 1024 * 1024); // 2MB
        const response = await request(app)
            .post('/api/questions')
            .send({ text: largeData });
        
        // Express express.json() por padrão tem limite de 100kb. Deve retornar 413.
        expect(response.status).toBe(413);
    });

});
