# Deployment Guide: Vercel + TiDB Cloud

This guide puts the hotel website online as a **demo / school project** with fake money (Midtrans sandbox).

- **Website (React)** goes to Vercel, from the `frontend` folder.
- **API (Laravel)** goes to Vercel, from the `backend` folder.
- **Database** goes to TiDB Cloud.

So you will have **two Vercel projects** from one GitHub repository. You do **not** need Docker on your computer. Vercel builds everything on its own servers.

> These deployment files have not been tested with a real deploy yet. If a step fails, copy the error message and ask for help.

Run every command in **Git Bash**. Follow the steps in order.

## Contents

- [Step 0. Make a safe branch](#step-0-make-a-safe-branch)
- [Step 1. Add the deployment files](#step-1-add-the-deployment-files)
- [Step 2. Fix two security problems](#step-2-fix-two-security-problems)
- [Step 3. Create the database on TiDB Cloud](#step-3-create-the-database-on-tidb-cloud)
- [Step 4. Create the empty tables](#step-4-create-the-empty-tables)
- [Step 5. Export your data from phpMyAdmin](#step-5-export-your-data-from-phpmyadmin)
- [Step 6. Import the data into TiDB](#step-6-import-the-data-into-tidb)
- [Step 7. Change the passwords](#step-7-change-the-passwords)
- [Step 8. Push to GitHub](#step-8-push-to-github)
- [Step 9. Deploy the API](#step-9-deploy-the-api)
- [Step 10. Deploy the website](#step-10-deploy-the-website)
- [Step 11. Connect Midtrans](#step-11-connect-midtrans)
- [Step 12. Test it](#step-12-test-it)
- [If something goes wrong](#if-something-goes-wrong)
- [Things that work differently online](#things-that-work-differently-online)

---

## Step 0. Make a safe branch

```bash
cd /d/laragon/www/Webiste-Booking
git switch -c deploy-vercel
git branch --show-current
```

The last command must print `deploy-vercel`. Your `main` and `vanya` branches stay unchanged.

## Step 1. Add the deployment files

Create these files exactly as written. File names are case-sensitive.

### `backend/Dockerfile.vercel`

This is the "recipe" Vercel uses to build the API.

```dockerfile
FROM composer:2 AS vendor
WORKDIR /app
COPY . .
RUN composer install --no-dev --optimize-autoloader --no-interaction --no-scripts

FROM dunglas/frankenphp:1-php8.3-bookworm
RUN install-php-extensions pdo_mysql opcache
WORKDIR /app
COPY --from=vendor /app /app
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
 && chmod -R 777 storage bootstrap/cache \
 && php artisan package:discover
COPY Caddyfile /etc/frankenphp/Caddyfile
ENV PORT=80
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
```

### `backend/Caddyfile`

The web server settings.

```
{
    admin off
}
:{$PORT:80} {
    root * /app/public
    encode zstd gzip
    php_server
}
```

### `backend/.dockerignore`

Files that must **not** be uploaded into the server. `.env` holds your secrets.

```
.env
.env.*
!.env.example
vendor
node_modules
tests
```

### `frontend/vercel.json`

Without this, refreshing a page such as `/admin/dashboard` shows "404".

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### `backend/bootstrap/app.php` (edit, do not replace the whole file)

Find this part:

```php
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'role' => \App\Http\Middleware\CheckRole::class,
        ]);
    })
```

Add one line, so it looks like this:

```php
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');

        $middleware->alias([
            'role' => \App\Http\Middleware\CheckRole::class,
        ]);
    })
```

This makes links use `https` on Vercel.

## Step 2. Fix two security problems

Do this before other people can open your website.

### 2a. Hide the "simulate payment" button online

File: `frontend/src/pages/customer/PaymentResultPage.jsx` (around line 383). Find the button with the text **"Simulasi Bayar QRIS Berhasil"**.

Put `{import.meta.env.DEV && (` before that `<button` and `)}` after its `</button>`:

```jsx
{import.meta.env.DEV && (
  <button
    type="button"
    disabled={simulating}
    onClick={handleSimulatePayment}
    /* ...keep the rest of the button as it is... */
  >
    ...
  </button>
)}
```

The button then appears only on your own computer.

### 2b. Limit password guessing

File: `backend/routes/api.php` (near line 20).

Before:

```php
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
```

After:

```php
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
```

This allows 5 tries per minute.

## Step 3. Create the database on TiDB Cloud

1. Open [tidbcloud.com](https://tidbcloud.com) and sign up.
2. Create a free **Starter** cluster.
3. Click **Connect**. Write down the **host**, **user** and **password**. Create the password there if it asks.
4. Open the **SQL Editor** and run:

```sql
CREATE DATABASE hotel;
```

## Step 4. Create the empty tables

Open a **new** Git Bash window. The settings below exist only in this window, so your local `.env` stays unchanged.

```bash
cd /d/laragon/www/Webiste-Booking/backend
export PATH="/d/laragon/bin/php/php-8.3.16-Win32-vs16-x64:$PATH"

export DB_CONNECTION=mysql
export DB_HOST="PASTE-YOUR-TIDB-HOST"
export DB_PORT=4000
export DB_DATABASE=hotel
export DB_USERNAME="PASTE-YOUR-TIDB-USER"
export MYSQL_ATTR_SSL_CA="D:/laragon/etc/ssl/cacert.pem"
read -s -p "TiDB password: " DB_PASSWORD; export DB_PASSWORD; echo

php artisan migrate --force
```

When you type the password, nothing appears on screen. That is normal. Press Enter.

Every line should end with `DONE`. **Keep this window open** for steps 6 and 7.

## Step 5. Export your data from phpMyAdmin

1. Start Laragon and open phpMyAdmin.
2. Click the database `booking-steve-system`.
3. Click **Export**, choose **Custom**, format **SQL**.
4. Under the format options, choose **data** only (not "structure", not "structure and data").
5. In the table list, **untick** these:
   `migrations`, `cache`, `cache_locks`, `sessions`, `jobs`, `job_batches`, `failed_jobs`, `personal_access_tokens`, `password_reset_tokens`
6. Tick **Disable foreign key checks**.
7. Click **Export** and save the file as `data.sql` in `E:\Download`.

Why data only? A full phpMyAdmin export uses a command that TiDB refuses (`can't set auto_increment`). The tables already exist from step 4.

The file contains real names, emails and phone numbers from your database. Do not add it to git or share it.

If you want a clean website without your test bookings, also untick `bookings`, `booking_extra_items`, `booking_status_histories`, `payments`, `payment_logs`, `refunds` and `reviews`.

## Step 6. Import the data into TiDB

In the window from step 4, replace the host and user:

```bash
/d/laragon/bin/mysql/mysql-8.4.3-winx64/bin/mysql \
  -h "$DB_HOST" -P 4000 -u "$DB_USERNAME" -p \
  --ssl-mode=VERIFY_IDENTITY --ssl-ca="$MYSQL_ATTR_SSL_CA" \
  hotel < /e/Download/data.sql
```

It asks for the TiDB password. No output means success.

TiDB's web "Import" page accepts CSV files only, which is why we use this command.

## Step 7. Change the passwords

The password `password123` is written in your code, so anyone can read it. In the same window:

```bash
php artisan tinker
```

Then type one line for each account, with your own new password:

```php
App\Models\User::where('email', 'admin@booking.com')->first()->update(['password' => 'NEW-PASSWORD-1']);
App\Models\User::where('email', 'staff@booking.com')->first()->update(['password' => 'NEW-PASSWORD-2']);
App\Models\User::where('email', 'customer@booking.com')->first()->update(['password' => 'NEW-PASSWORD-3']);
exit
```

Now **close this window**. This stops your computer from using the online database by accident.

## Step 8. Push to GitHub

```bash
cd /d/laragon/www/Webiste-Booking
git add backend/Dockerfile.vercel backend/Caddyfile backend/.dockerignore backend/bootstrap/app.php backend/routes/api.php frontend/vercel.json frontend/src/pages/customer/PaymentResultPage.jsx guide.md
git status
git commit -m "chore: add Vercel deployment files"
git push -u origin deploy-vercel
```

Check `git status` before committing. There must be **no** `.env` file and **no** `data.sql` in the list.

## Step 9. Deploy the API

1. Open [vercel.com](https://vercel.com), sign in with GitHub, click **Add New** then **Project**.
2. Choose your repository.
3. Set **Root Directory** to `backend`.
4. Make an app key on your computer:
   ```bash
   cd /d/laragon/www/Webiste-Booking/backend
   php artisan key:generate --show
   ```
5. Add these **Environment Variables**:

| Name | Value |
|---|---|
| `APP_KEY` | the key from step 4 above (starts with `base64:`) |
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_URL` | your API address, for example `https://hotel-api.vercel.app` |
| `FRONTEND_URL` | your website address (fill in after step 10) |
| `DB_CONNECTION` | `mysql` |
| `DB_HOST` | from TiDB |
| `DB_PORT` | `4000` |
| `DB_DATABASE` | `hotel` |
| `DB_USERNAME` | from TiDB |
| `DB_PASSWORD` | from TiDB |
| `MYSQL_ATTR_SSL_CA` | `/etc/ssl/certs/ca-certificates.crt` |
| `LOG_CHANNEL` | `stderr` |
| `CACHE_STORE` | `database` |
| `SESSION_DRIVER` | `database` |
| `QUEUE_CONNECTION` | `sync` |
| `MIDTRANS_SERVER_KEY` | your **sandbox** server key |
| `MIDTRANS_CLIENT_KEY` | your **sandbox** client key |
| `MIDTRANS_IS_PRODUCTION` | `false` |

6. In the project settings, set the **Production Branch** to `deploy-vercel`, then deploy.
7. Open `https://YOUR-API.vercel.app/api/v1/hotel`. You should see text data (JSON).

> **Warning:** never use the "placeholder" Midtrans key online. With it, anyone can mark an order as paid.

## Step 10. Deploy the website

1. In Vercel, click **Add New** then **Project** again, with the same repository.
2. Set **Root Directory** to `frontend`. Framework: **Vite**. Node.js version: **22.x**.
3. Add these variables:

| Name | Value |
|---|---|
| `VITE_API_BASE_URL` | `https://YOUR-API.vercel.app/api/v1` |
| `VITE_MIDTRANS_CLIENT_KEY` | your **sandbox** client key |
| `VITE_MIDTRANS_IS_PRODUCTION` | `false` |

4. Set the Production Branch to `deploy-vercel` and deploy.
5. Go back to the **API** project, set `FRONTEND_URL` to the website address (no `/` at the end), and **redeploy** the API.

## Step 11. Connect Midtrans

1. Open the Midtrans **Sandbox** dashboard.
2. Find the **Payment Notification URL** setting.
3. Enter `https://YOUR-API.vercel.app/api/v1/webhooks/midtrans` and save.

## Step 12. Test it

1. Open the website. Rooms should appear.
2. Open `/admin/dashboard` after logging in as admin, then press refresh. No "404".
3. Log in as a customer and make a booking.
4. Pay with the test card `4811 1111 1111 1114`, any future date, CVV `123`, OTP `112233`.
5. The booking should become **confirmed**.

## If something goes wrong

| Problem | What to check |
|---|---|
| Vercel build fails | Copy the build log. Check the Root Directory is `backend` or `frontend`. |
| Website shows no rooms, console says "CORS" | `FRONTEND_URL` must match the website address exactly. Redeploy the API. |
| Error 500 from the API | Open the API project's **Logs** in Vercel. |
| "Connections using insecure transport are prohibited" | `MYSQL_ATTR_SSL_CA` is missing or wrong. |
| "Unknown column" during import | Your local database and this code differ. Run `php artisan migrate` locally, export again. |
| "Duplicate entry" during import | The table already has data. Import only into empty tables. |
| Payment popup does not open | Check both Midtrans keys are sandbox keys and belong to the same account. |

## Things that work differently online

- **Room photos:** paste an image **link** (URL). An uploaded file disappears on Vercel.
- **Automatic expiry:** the timer that tidies unpaid bookings does not run on Vercel. Unpaid bookings still cannot be paid late, only their status updates later.
- **Free plan:** Vercel's Hobby plan is for non-commercial use only. A real hotel business needs a paid plan and Midtrans production keys.
- **Secrets:** keys and passwords go only into Vercel and TiDB. Never into chat, git or screenshots.
