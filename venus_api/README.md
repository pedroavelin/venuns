# Venus API

API REST para gestão de motorizadas, baseada no modelo de `Esquema.png`. Usa
Node.js, Express, Sequelize e PostgreSQL. O esquema é criado na primeira
inicialização através de `sequelize.sync()`; essa chamada não altera tabelas
existentes. Em produção, use migrações versionadas para alterações ao esquema.

## Organização do código

- `src/routes/routes.js` declara URLs e associa cada uma ao middleware ou
  controller correspondente, sem implementar handlers.
- `src/controllers/` contém os handlers HTTP de autenticação, utilizador,
  relatórios e recursos.
- `src/services/` contém a autenticação Google e a emissão de JWT.
- `src/models/` contém um ficheiro por entidade; `index.js` agrega os modelos e
  `associations.js` define as relações Sequelize.

## Configuração

Requisitos: Node.js 20+ e PostgreSQL.

1. Copie `.env.example` para `.env` e configure a ligação PostgreSQL.
2. Crie uma credencial OAuth do tipo aplicação Web no Google Cloud Console,
   configure o cliente Google da aplicação com o mesmo Client ID e defina
   `GOOGLE_CLIENT_ID`.
3. Defina `JWT_SECRET` como um segredo aleatório com pelo menos 32 bytes.
4. Instale dependências e inicie a API:

```sh
npm install
npm start
```

`DATABASE_URL` pode ser usado em vez de `DB_HOST`, `DB_PORT`, `DB_NAME`,
`DB_USER` e `DB_PASSWORD`. Para PostgreSQL com SSL, defina `DB_SSL=true`.
`CORS_ORIGINS` aceita uma lista de origens separadas por vírgulas.

## Autenticação

O cliente obtém um ID token Google através da biblioteca Google Identity
Services e envia-o para `POST /api/auth/google`:

```json
{ "idToken": "<google-id-token>" }
```

A resposta contém um JWT. Envie-o nas rotas protegidas como
`Authorization: Bearer <jwt>`. O servidor valida a assinatura, audiência e
email verificado do token Google antes de criar ou autenticar uma conta.

## Rotas

Todas as rotas de dados requerem JWT. Os registos de operações diárias e
movimentos financeiros são automaticamente associados ao utilizador
autenticado; o cliente não pode definir nem alterar `user_id`.

| Recurso | Rota |
| --- | --- |
| Utilizador autenticado | `GET /api/me` |
| Motoristas | `/api/drivers` |
| Motorizadas | `/api/motorcycles` |
| Operações diárias | `/api/daily-operations` |
| Tipos de movimento | `/api/movement-types` |
| Categorias | `/api/categories` |
| Métodos de pagamento | `/api/payment-methods` |
| Movimentos financeiros | `/api/financial-movements` |
| Relatório financeiro | `GET /api/reports/financial-movements?period=week&date=2026-12-27` |

Cada recurso suporta `GET` (lista paginada), `GET /:id`, `POST`, `PATCH /:id`
e `DELETE /:id`. A paginação aceita `page` e `limit` (máximo 100). `GET
/health` é público. O relatório aceita `period=week`, `month` ou `year` e uma
data de referência em `YYYY-MM-DD`; os totais abrangem o período completo
(semanas de segunda a segunda) e só incluem movimentos do utilizador autenticado.

## Segurança

- Google ID tokens são verificados pela biblioteca oficial; os JWT usam
  HS256, expiração configurável e verificação explícita do algoritmo.
- Sequelize usa operações ORM parametrizadas; IDs, paginação e campos
  graváveis são validados e os campos não permitidos são rejeitados.
- O middleware Helmet, limite de tamanho JSON, limitação de tentativas de
  login e CORS por lista de origens reduzem a superfície de ataque.
- Texto recebido é sanitizado contra HTML/XSS. Como em qualquer API JSON, os
  clientes devem também escapar texto de acordo com o contexto de apresentação.

Execute os testes focados com `npm test`.
