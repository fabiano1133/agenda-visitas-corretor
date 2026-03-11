# Prompt para agente Cursor — Frontend React Native

Use este documento como referência única para adaptar o app React Native (que hoje usa dados mockados) à **API real** de gestão de visitas imobiliárias.

---

## Objetivo

Substituir todos os mocks do frontend por chamadas HTTP à API NestJS. Garantir:

- Base URL e versionamento corretos
- Autenticação (JWT + refresh) e persistência de sessão
- Tipos e payloads alinhados aos DTOs e respostas da API
- Tratamento de erros (401, 403, 404, 409, 422, 429)
- Fluxos de auth: Google, Apple, email/senha (registro e login)

---

## Configuração base

- **Base URL**: variável de ambiente, ex: `API_BASE_URL=https://sua-api.com` (em dev: `http://localhost:3000` ou IP da máquina).
- **Prefixo obrigatório**: todas as rotas da API usam **versionamento por URI** com versão **1**.
  - Base para todas as requisições: `{API_BASE_URL}/v1`
- **Content-Type**: `application/json` em requisições com body.
- **CORS**: a API está preparada para CORS; em produção configurar o domínio/origem do app.

---

## Autenticação

### Visão geral

- **Access token (JWT)**: usado em todas as rotas protegidas no header `Authorization: Bearer <accessToken>`.
- **Refresh token**: a API envia o refresh token em um **cookie HttpOnly** (`refresh_token`) na resposta de login/register/refresh, com `path=/v1/auth` e duração longa (ex.: 30 dias).

### Importante para React Native

Em ambiente **web**, o browser guarda e reenvia o cookie automaticamente. Em **React Native**, o cliente HTTP padrão costuma **não** persistir cookies. Duas abordagens possíveis:

1. **Recomendada (se a API permitir evoluir)**: o backend passar a aceitar o refresh token também no **body** ou em um **header** (ex.: `X-Refresh-Token`) no `POST /v1/auth/refresh`, e o app guardar o refresh token em **armazenamento seguro** (ex.: `expo-secure-store` / `react-native-keychain`) e enviá-lo nesse endpoint. Assim o app não depende de cookie.
2. **Alternativa**: usar um cliente HTTP que suporte cookies (ex.: configurar `axios` com um cookie jar compatível com RN) e garantir que as requisições para `POST /v1/auth/refresh` e `POST /v1/auth/logout` incluam o cookie `refresh_token` quando a API esperar cookie.

Nos exemplos abaixo a API está descrita como está hoje (cookie). Ajuste os exemplos se o backend passar a aceitar refresh no body/header para mobile.

### Endpoints de auth

Todas as rotas de auth estão sob o prefixo **`/v1/auth`**. Rate limit: 15 requisições/minuto por IP.

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/v1/auth/google` | Login com Google |
| POST | `/v1/auth/apple` | Login com Apple |
| POST | `/v1/auth/register` | Registro com email e senha |
| POST | `/v1/auth/login` | Login com email e senha |
| POST | `/v1/auth/refresh` | Renovar access token (usa cookie `refresh_token`) |
| POST | `/v1/auth/logout` | Encerrar sessão (invalida refresh token e limpa cookie) |

**Resposta comum de login/register/refresh (200):**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "usuario@example.com",
    "name": "Nome do Usuário",
    "provider": "GOOGLE"
  }
}
```

`provider`: `"GOOGLE"` | `"APPLE"` | `"EMAIL"`.

**Corpos de requisição:**

- **POST /v1/auth/google**
  ```json
  {
    "idToken": "string",
    "providerId": "string",
    "name": "string",
    "email": "string"
  }
  ```

- **POST /v1/auth/apple**
  ```json
  {
    "identityToken": "string",
    "authorizationCode": "string (opcional)",
    "name": "string (opcional)",
    "email": "string (opcional)"
  }
  ```

- **POST /v1/auth/register**
  ```json
  {
    "name": "string (mín. 2 caracteres)",
    "email": "string (email válido)",
    "password": "string (mín. 8 caracteres)"
  }
  ```

- **POST /v1/auth/login**
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```

- **POST /v1/auth/refresh**  
  Sem body. Enviar cookie `refresh_token` (ou, se a API suportar, token no body/header conforme combinado para React Native).

- **POST /v1/auth/logout**  
  Sem body. Enviar cookie `refresh_token` se a API usar cookie.

**Erros de auth:**

- **401 Unauthorized**: token inválido/expirado, refresh inválido ou credenciais incorretas (mensagem genérica no login: "Credenciais inválidas").
- **409 Conflict**: no registro, quando o email já existe (ex.: "Este email já está vinculado a uma conta. Use o login com Google ou Apple para acessar.").
- **429 Too Many Requests**: excesso de requisições nas rotas de auth.

Após qualquer login/register bem-sucedido: persistir `accessToken` (ex.: memória + secure store) e o `user`; usar o `accessToken` no header `Authorization: Bearer <accessToken>` em todas as chamadas protegidas. Implementar renovação automática quando a API retornar 401 (chamar `/v1/auth/refresh` e repetir a requisição com o novo token, ou redirecionar para login se o refresh falhar).

---

## Rotas protegidas (exigem JWT)

Todas as rotas abaixo exigem:

```http
Authorization: Bearer <accessToken>
```

Se retornar **401**, renovar com `/v1/auth/refresh` (e reenviar cookie/header de refresh no React Native conforme combinado) ou deslogar o usuário.

---

## Usuário atual

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/v1/users/me` | Dados do usuário logado + assinatura |

**Resposta (200):**

```json
{
  "id": "uuid",
  "name": "string",
  "email": "string",
  "phone": "string | null",
  "provider": "GOOGLE",
  "providerId": "string | null",
  "emailVerified": false,
  "lastLoginAt": "string (ISO date) | null",
  "createdAt": "string (ISO date)",
  "updatedAt": "string (ISO date)",
  "subscription": {
    "id": "uuid",
    "userId": "uuid",
    "stripeCustomerId": "string",
    "stripeSubscriptionId": "string",
    "status": "ACTIVE",
    "plan": "PRO_MONTHLY",
    "trialEndsAt": "string | null",
    "currentPeriodEnd": "string | null",
    "createdAt": "string",
    "updatedAt": "string"
  } | null
}
```

Se não houver assinatura, `subscription` vem `null`.  
`status`: `TRIALING` | `ACTIVE` | `PAST_DUE` | `CANCELED`.  
`plan`: `FREE` | `PRO_MONTHLY` | `PRO_YEARLY`.

---

## Imóveis (Properties)

Base: **`/v1/properties`**.

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/v1/properties` | Criar imóvel |
| GET | `/v1/properties` | Listar (query opcionais: `city`, `type`, `purpose`) |
| GET | `/v1/properties/:id` | Buscar por id |
| PATCH | `/v1/properties/:id` | Atualizar (campos parciais) |
| DELETE | `/v1/properties/:id` | Remover |

**Body de criação (POST):**

```json
{
  "title": "string",
  "type": "APARTAMENTO",
  "purpose": "VENDA",
  "price": 500000,
  "street": "string",
  "number": "string",
  "neighborhood": "string",
  "city": "string",
  "state": "string",
  "zipCode": "string",
  "notes": "string (opcional)"
}
```

**Enums:**

- `type`: `APARTAMENTO` | `CASA` | `SALA_COMERCIAL`
- `purpose`: `VENDA` | `ALUGUEL`

**Query params (GET list):** `city`, `type`, `purpose` (opcionais).

**Resposta de criação/atualização/por id:** objeto do imóvel com `id`, `userId`, todos os campos acima, `createdAt`, `updatedAt`.

**DELETE (200):** `{ "success": true }`.

---

## Clientes (Clients)

Base: **`/v1/clients`**.

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/v1/clients` | Criar cliente |
| GET | `/v1/clients` | Listar todos do usuário |
| GET | `/v1/clients/:id` | Buscar por id |
| PATCH | `/v1/clients/:id` | Atualizar (parcial) |
| DELETE | `/v1/clients/:id` | Remover |

**Body de criação (POST):**

```json
{
  "name": "string",
  "phone": "string",
  "email": "string (opcional)",
  "notes": "string (opcional)"
}
```

**Resposta:** objeto do cliente com `id`, `userId`, `name`, `phone`, `email`, `notes`, `createdAt`, `updatedAt`.

**DELETE (200):** `{ "success": true }`.

---

## Visitas (Visits)

Base: **`/v1/visits`**.

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/v1/visits` | Criar visita |
| GET | `/v1/visits` | Listar (filtros opcionais) |
| GET | `/v1/visits/:id` | Buscar por id |
| PATCH | `/v1/visits/:id` | Atualizar (parcial) |
| POST | `/v1/visits/:id/cancel` | Cancelar visita |
| DELETE | `/v1/visits/:id` | Remover |

**Regra de plano:** usuário **FREE** pode ter no máximo **5 visitas ativas** (status diferente de `CANCELADA` e `REALIZADA`). Ao atingir o limite, a API retorna **403** com a mensagem: `"Você atingiu o limite de 5 visitas no plano FREE. Faça upgrade para continuar."` — o app pode usar essa mensagem e oferecer fluxo de upgrade.

**Body de criação (POST):**

```json
{
  "propertyId": "uuid",
  "clientId": "uuid",
  "scheduledAt": "2026-03-05T15:00:00.000Z",
  "expectedDurationMinutes": 60,
  "meetingPoint": "string",
  "notes": "string (opcional)",
  "status": "AGENDADA (opcional)",
  "confirmationStatus": "PENDENTE (opcional)"
}
```

**Enums:**

- `status`: `AGENDADA` | `CONFIRMADA` | `CANCELADA` | `REALIZADA`
- `confirmationStatus`: `PENDENTE` | `CONFIRMADO` | `RECUSADO`

**Query params (GET list):** `status`, `confirmationStatus`, `from` (ISO date), `to` (ISO date) — todos opcionais.

**Cancelar (POST /v1/visits/:id/cancel):**

```json
{ "reason": "string (opcional)" }
```

**Resposta de criação/atualização/por id:** objeto da visita com `id`, `userId`, `propertyId`, `clientId`, `scheduledAt`, `expectedDurationMinutes`, `meetingPoint`, `notes`, `status`, `confirmationStatus`, `cancellationReason`, `reminder24hSent`, `reminder1hSent`, `createdAt`, `updatedAt`. A API pode incluir `property` e `client` nos detalhes (objetos aninhados).

**DELETE (200):** `{ "success": true }`.

---

## Billing (assinaturas)

Base: **`/v1/billing`**. Rotas protegidas por JWT.

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/v1/billing/checkout` | Criar sessão de checkout Stripe |
| POST | `/v1/billing/portal` | Criar sessão do portal de cobrança Stripe |

**POST /v1/billing/checkout — body:**

```json
{
  "plan": "pro_monthly",
  "successUrl": "https://meuapp.com/checkout/sucesso",
  "cancelUrl": "https://meuapp.com/checkout/cancelado"
}
```

`plan`: `"pro_monthly"` | `"pro_yearly"`.

**Resposta (200):**

```json
{
  "url": "https://checkout.stripe.com/c/session_xxx"
}
```

Abrir essa URL no browser (ou WebView) para o usuário concluir o pagamento.

**POST /v1/billing/portal — body:**

```json
{
  "returnUrl": "https://meuapp.com/configuracoes"
}
```

**Resposta (200):**

```json
{
  "url": "https://billing.stripe.com/session_xxx"
}
```

---

## Erros comuns e tratamento no app

- **400 Bad Request**: body inválido ou regra de negócio (ex.: property/client não pertencem ao usuário). Resposta pode ter `message` e/ou array `message` (validação).
- **401 Unauthorized**: token ausente, inválido ou expirado. Acionar refresh ou logout.
- **403 Forbidden**: sem permissão (ex.: limite de 5 visitas no plano FREE). Exibir mensagem da API.
- **404 Not Found**: recurso não encontrado ou não pertence ao usuário.
- **409 Conflict**: conflito (ex.: email já cadastrado no registro).
- **422 Unprocessable Entity**: validação de DTO (campos inválidos). Resposta pode trazer lista de erros por campo.
- **429 Too Many Requests**: rate limit (auth). Aguardar e tentar de novo.

Formato típico de erro da API (NestJS/ValidationPipe):

```json
{
  "statusCode": 400,
  "message": "mensagem ou array de mensagens",
  "error": "Bad Request"
}
```

Usar `message` (string ou array) para exibir no UI.

---

## Tipos TypeScript sugeridos (resumo)

Definir no frontend tipos alinhados à API, por exemplo:

- **User**: `id`, `email`, `name`, `provider` (`'GOOGLE'|'APPLE'|'EMAIL'`), e para `/users/me`: `phone`, `providerId`, `emailVerified`, `lastLoginAt`, `createdAt`, `updatedAt`, `subscription`.
- **Subscription** (quando presente): `id`, `userId`, `stripeCustomerId`, `stripeSubscriptionId`, `status`, `plan`, `trialEndsAt`, `currentPeriodEnd`, `createdAt`, `updatedAt`.
- **Property**: `id`, `userId`, `title`, `type`, `purpose`, `price`, endereço, `notes`, `createdAt`, `updatedAt`.
- **Client**: `id`, `userId`, `name`, `phone`, `email`, `notes`, `createdAt`, `updatedAt`.
- **Visit**: `id`, `userId`, `propertyId`, `clientId`, `scheduledAt`, `expectedDurationMinutes`, `meetingPoint`, `notes`, `status`, `confirmationStatus`, `cancellationReason`, `reminder24hSent`, `reminder1hSent`, `createdAt`, `updatedAt`; opcionalmente `property` e `client` em detalhes.

Enums: usar os literais exatos retornados pela API (`APARTAMENTO`, `VENDA`, `AGENDADA`, etc.).

---

## Checklist de integração

1. [ ] Configurar `API_BASE_URL` e usar sempre o prefixo `/v1`.
2. [ ] Implementar cliente HTTP (axios/fetch) com interceptor que adiciona `Authorization: Bearer <accessToken>` em rotas protegidas.
3. [ ] Persistir `accessToken` e `user` após login/register/refresh; limpar no logout.
4. [ ] Tratar 401: chamar `/v1/auth/refresh` (enviando cookie ou header/body de refresh conforme suporte da API no React Native) e repetir a requisição ou deslogar.
5. [ ] Para React Native: definir como o refresh token será armazenado e enviado (cookie vs. body/header) e ajustar chamadas a `/v1/auth/refresh` e `/v1/auth/logout`.
6. [ ] Substituir mocks de auth por POST `/v1/auth/google`, `/v1/auth/apple`, `/v1/auth/register`, `/v1/auth/login`.
7. [ ] Substituir mock de “usuário atual” por GET `/v1/users/me` (e usar `user.subscription` para plano/limites).
8. [ ] CRUD de imóveis: POST/GET/PATCH/DELETE `/v1/properties` com body e query conforme acima.
9. [ ] CRUD de clientes: POST/GET/PATCH/DELETE `/v1/clients`.
10. [ ] CRUD de visitas: POST/GET/PATCH/DELETE e POST cancel; tratar 403 com mensagem de limite FREE.
11. [ ] Billing: POST `/v1/billing/checkout` e `/v1/billing/portal` e abertura da `url` retornada.
12. [ ] Tratar 400, 403, 404, 409, 422, 429 e exibir mensagens da API no app.

---

## Resumo das bases por recurso

| Recurso    | Base              |
|-----------|-------------------|
| Auth      | `/v1/auth`        |
| Usuário   | `/v1/users`       |
| Imóveis   | `/v1/properties`  |
| Clientes  | `/v1/clients`     |
| Visitas   | `/v1/visits`      |
| Billing   | `/v1/billing`     |

Nenhuma rota de API usa prefixo diferente de `/v1`; o app deve usar **apenas** essas bases e métodos descritos neste documento para substituir os mocks pela API real.
