# Keycloak setup

The app now uses Keycloak for browser sign-in with OpenID Connect Authorization Code Flow + PKCE. The Endpoint Protection branded screen remains in the app; the button redirects to the Keycloak-hosted login and returns to the app after authentication.

## Environment variables

Set these in the local `.env` file and in the hosting provider's environment settings, then rebuild/redeploy:

```dotenv
VITE_KEYCLOAK_URL=https://auth.basacpaydemo.site
VITE_KEYCLOAK_REALM=ai-sec-customers
VITE_KEYCLOAK_CLIENT_ID=ai-sec-customer-dashboard
VITE_KEYCLOAK_REDIRECT_URI=https://customer.basacpaydemo.site/
```

A template is included as `.env.example`. Do not commit the real `.env` file. Vite embeds `VITE_*` settings in the client bundle, so they are not secrets; do not put a client secret or service credential in them.

## Keycloak client settings

In realm `ai-sec-customers`, configure client `ai-sec-customer-dashboard` as a **public** client with Standard Flow enabled and PKCE using `S256` required or allowed. Direct Access Grants should remain disabled. Add the exact redirect URI `https://customer.basacpaydemo.site/` (and any development callback URLs you actually use) to Valid Redirect URIs. Add `https://customer.basacpaydemo.site` to Web Origins, or use the narrowest equivalent origin allowed by your Keycloak version. The browser must be able to reach the realm's OpenID Connect token and userinfo endpoints; token exchange requires the configured web origin to permit CORS.

The configured post-logout redirect URI must also be allowed by the client. If the deployment URL changes, update the redirect URI in both the app environment and Keycloak.

## Local development

For Vite development, set `VITE_KEYCLOAK_REDIRECT_URI` to the exact local app URL, commonly `http://localhost:5173/`, and allow that exact URI in the Keycloak client. Restart the Vite server after changing environment variables.

## Scope and backend note

The browser app now delegates identity sign-in to Keycloak. Existing dashboard data in this repository is primarily local/mock data; this change does not add a connection to a separate I-SEC backend API. Use the Keycloak access token (`useAuth().accessToken`) when adding authenticated API calls, and have the API validate the token's issuer, audience, and permissions server-side. Do not treat UI checks as authorization.

The browser keeps tokens in `sessionStorage` to survive page reloads in the current tab. This is JavaScript-accessible storage, so protect the app against XSS and keep any sensitive authorization checks on the server.
