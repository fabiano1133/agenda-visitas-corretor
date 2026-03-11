# Configurar Login com Google

O erro **"Acesso bloqueado: erro de autorização"** ao voltar do Google acontece quando o **URI de redirecionamento** que o app envia não está cadastrado no Google Cloud Console.

## Passos no Google Cloud Console

1. Acesse [Google Cloud Console](https://console.cloud.google.com/) → **APIs e Serviços** → **Credenciais**.

2. Abra o **Cliente OAuth 2.0** que você usa no app (o Client ID que termina em `.apps.googleusercontent.com`).

3. O tipo do cliente precisa ser **"Aplicativo da Web"** (Web application) para o fluxo com Expo.

4. Em **URIs de redirecionamento autorizados**, adicione **exatamente** esta URL (troque `SEU_USUARIO_EXPO` pelo seu usuário Expo):

   ```text
   https://auth.expo.io/@SEU_USUARIO_EXPO/saas-app
   ```

   **Importante:** O Google **não** aceita `saas-app://` (mostra "Origem inválida: é preciso ter um domínio"). Use sempre a URL do proxy acima.

5. Em **Origens JavaScript autorizadas** (se existir), você pode adicionar por exemplo:
   - `https://auth.expo.io`
   - Para web: a origem do seu site (ex.: `http://localhost:8081` em dev).

6. Clique em **Salvar** e aguarde alguns minutos para propagar.

## Descobrir o redirect URI que o app está usando

Ao tocar em "Entrar com Google" no app, no **Metro/terminal** onde o Expo está rodando aparece uma linha:

```text
[Google Sign-In] Redirect URI para colar no Google Console: https://auth.expo.io/@...
```

Copie essa URL e coloque em **URIs de redirecionamento autorizados** no cliente OAuth (passo 4 acima). Ela precisa ser **idêntica** (incluindo maiúsculas/minúsculas).

## Tela de consentimento OAuth

Se o app OAuth estiver em modo **"Teste"**:

- Em **APIs e Serviços** → **Tela de consentimento OAuth**
- Adicione seu e-mail (e de outros testadores) em **Usuários de teste**, senão o Google bloqueia com "Acesso bloqueado".

Para qualquer pessoa poder entrar, publique o app (alterar de "Teste" para "Em produção" e seguir o processo de verificação do Google, se aplicável).

## Resumo rápido

| Onde | O quê |
|------|--------|
| Google Console → Credenciais → Cliente OAuth | Tipo: **Aplicativo da Web** |
| URIs de redirecionamento | Adicionar a URL que aparece no log `[Google Sign-In] Redirect URI...` |
| Tela de consentimento | Se em modo Teste, adicionar seu e-mail em **Usuários de teste** |

Depois de salvar, feche o app, abra de novo e tente "Entrar com Google" outra vez.
