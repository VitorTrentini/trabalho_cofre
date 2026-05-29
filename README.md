




npm install
npx prisma migrate dev
npm run dev

npm install express-rate-limit
npm install --save-dev @types/express-rate-limit

1. Rota de segredos restaurada — `server.ts`
A linha `app.use("/api", secretRoutes)` estava comentada, tornando todos os endpoints de segredos inacessíveis.

2. Rate limiting no login — `auth.routes.ts`
Adicionado `express-rate-limit` com limite de 10 tentativas por minuto por IP no endpoint `POST /api/login`.

3. IDOR corrigido — `secret.controllers.ts`
A query agora filtra por `id` e `userId` simultaneamente em uma única operação, impedindo que um usuário acesse segredos de outro.

4. try/catch em getSecret — `secret.controllers.ts`
Adicionado tratamento de erro. Erros internos retornam mensagem genérica sem expor stack trace.

5. Mensagens de login unificadas — `auth.controller.ts`
Email não encontrado e senha incorreta retornam a mesma mensagem (`Credenciais inválidas.`), evitando enumeração de usuários.

6. Validação de ID numérico — `secret.controllers.ts`
IDs não numéricos (ex: `abc`) são rejeitados com HTTP 400 antes de chegar ao banco.

