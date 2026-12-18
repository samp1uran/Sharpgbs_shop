# Sharp GBS admin API

The Render service provides the authenticated admin API and PostgreSQL-backed product, sale-poster, and order records. The storefront remains hosted separately and calls `https://api.sharpgbs.in`.

## Render setup

1. In Render, create a PostgreSQL database and a Web Service from this repository's `render.yaml` Blueprint. Choose a database plan in Render; the Blueprint intentionally does not create a billable database automatically.
2. Set the Web Service's `DATABASE_URL` to the database's **internal** connection string. Keep the default `DATABASE_SSL=false` unless using an external database URL that requires SSL.
3. Generate an admin password hash locally from `backend/`:

   ```powershell
   npm ci
   npm run hash-admin-password
   ```

   Enter a password of at least 12 characters. The prompt does not echo the password. Copy the printed bcrypt hash into the Render `ADMIN_PASSWORD_HASH` environment variable, and set `ADMIN_EMAIL` to the admin sign-in email. Never put the password or hash in Git.
4. Render generates `SESSION_SECRET` through the Blueprint. Set the service's custom domain to `api.sharpgbs.in`, then add the DNS record Render specifies for that hostname. The API uses secure, HTTP-only session cookies; the frontend and API are expected to use HTTPS subdomains of `sharpgbs.in`.
5. Deploy the service and verify `https://api.sharpgbs.in/api/health`. The service initializes its tables and inserts the initial catalog and sale campaign on first run.
6. Open `https://shop.sharpgbs.in/admin.html` and sign in. Products and sale poster changes are read by the storefront API. Order records are managed in the admin database only; this storefront does not yet have a checkout or payment integration.

`FRONTEND_ORIGIN` is set in `render.yaml` to `https://shop.sharpgbs.in`. If the storefront uses another origin, update that value in Render before deployment.
