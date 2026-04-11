# Relatório de Testes de Fluxo Negativo - SmartReserve/Zelda Site

Foram implementados 10 casos de teste focados em fluxos de erro, exceções e validações na API de perguntas (Questions API).

## Tecnologias Utilizadas
- **Jest**: Framework de testes.
- **Supertest**: Biblioteca para testes de integração HTTP.
- **MongoDB Memory Server**: Banco de dados em memória para testes isolados e rápidos.

## Casos de Teste Implementados

| ID | Cenário | Rota | Resultado Esperado | Validação |
|:---|:---|:---|:---|:---|
| 01 | Criação com corpo vazio | `POST /api/questions` | 400 Bad Request | Verifica se a API rejeita requisições sem `body`. |
| 02 | Criação sem campo `text` | `POST /api/questions` | 400 Bad Request | Garante que o campo obrigatório `text` é validado. |
| 03 | Criação com texto vazio | `POST /api/questions` | 400 Bad Request | Verifica se strings contendo apenas espaços são rejeitadas. |
| 04 | Resposta vazia | `POST /api/questions/:id/answer` | 400 Bad Request | Garante que uma resposta não pode ser salva em branco. |
| 05 | Resposta para ID inexistente | `POST /api/questions/:id/answer` | 404 Not Found | Verifica o comportamento ao tentar responder uma pergunta que não existe no banco. |
| 06 | ID em formato inválido | `POST /api/questions/:id/answer` | 500 Internal Error | Testa a resiliência do sistema contra IDs que não seguem o padrão ObjectId do MongoDB. |
| 07 | Rota inexistente | `GET /api/rota-invalida` | 404 Not Found | Verifica se o servidor lida corretamente com endpoints não mapeados. |
| 08 | Erro de conexão na listagem | `GET /api/questions` | 500 Internal Error | Simula uma falha no banco de dados durante a leitura para validar o `catch`. |
| 09 | Erro de conexão ao salvar | `POST /api/questions` | 500 Internal Error | Simula uma falha no banco de dados durante a escrita. |
| 10 | Payload muito grande | `POST /api/questions` | 413 Payload Too Large | Testa o limite de tamanho do JSON configurado no Express (excesso de dados). |

## Como rodar os testes
Os testes foram configurados no arquivo `Back/__tests__/negative_flow.test.js`. Para executá-los, utilize:

```bash
cd Back
npm test
```

> [!NOTE]
> Os testes utilizam um mock do banco de dados em memória, portanto, não é necessário ter um MongoDB rodando localmente para validar os fluxos negativos.

## Alterações de Infraestrutura
1. O arquivo `Back/server.js` foi modificado para exportar a instância do `app`, permitindo que o `supertest` faça as requisições sem necessidade de subir o servidor em uma porta real durante os testes.
2. Adicionado script `"test": "jest"` ao `package.json`.
