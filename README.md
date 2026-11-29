# VideoTube Backend

## Objective

A JavaScript backend for a VideoTube-style application. It handles user registration, login, and logout; stores application data in MongoDB; and uploads user images to Cloudinary.

## Project structure

- `src/routes/` maps HTTP paths to middleware and controllers.
- `src/controllers/` handles registration, login, and logout requests.
- `src/middlewares/` includes upload handling and JWT authentication.
- `src/models/` defines MongoDB documents and user password/JWT methods.
- `src/utils/` contains shared response, error, and Cloudinary helpers.

## MongoDB Atlas

The Atlas cluster identified during setup is named `Cluster0`. The application is configured to use the database name `videotube` (`src/constants.js`) and Mongoose uses the `users` collection for user records. The database and collection may not appear in Atlas until the first successful user registration writes a document.

Cloudinary stores uploaded image files; MongoDB stores their URLs in the user record. Changing the MongoDB cluster does not require changing Cloudinary settings.

To connect:

1. In Atlas, open the target cluster and choose **Connect → Drivers**.
2. Create or select a **database user** for that Atlas project and allow your development machine's IP under **Network Access**. This database user is separate from your Atlas website login.
3. Put the Atlas URI in the local `.env` as `MONGODB_URI`. The connection code passes `DB_NAME` separately, so the Atlas URI can include its trailing slash and query parameters.
4. Start the server and register a user. MongoDB creates the database and collection on the first successful write.

Set secrets and service credentials only in the local `.env`. Never put email addresses, passwords, MongoDB URIs, API keys, or tokens in this README or commit them to source control. Rotate credentials if they are exposed.

## Run locally

Install dependencies and configure the required environment variables in `.env`, then run:

```sh
npm run dev
```

The server uses `PORT` (defaults to `8000`). Check the terminal for the MongoDB connection and server-start messages.

## Try the user endpoints in Postman

Base URL: `http://localhost:8000/api/v1/users`

### Register

Send `POST /register` with **Body → form-data**:

| Key | Type | Required |
| --- | --- | --- |
| `fullName` | Text | Yes |
| `email` | Text | Yes |
| `username` | Text | Yes |
| `password` | Text | Yes |
| `avatar` | File | Yes |
| `coverImage` | File | No |

Let Postman set the multipart `Content-Type` header. The avatar upload also requires valid Cloudinary environment variables.

### Log in

Send `POST /login` with **Body → raw → JSON** and `Content-Type: application/json`:

```json
{
  "email": "the-email-used-during-registration",
  "password": "your-password"
}
```

You can send `username` instead of `email`. The password is checked against its bcrypt hash in MongoDB.

### Log out

Send `POST /logout`. This route is protected: first log in, then send either the `accessToken` cookie or an `Authorization` header:

```text
Authorization: Bearer <access-token>
```

For local Postman testing, the Authorization header is useful if the secure cookie is not sent over HTTP.

## How authentication works

1. The client sends its email or username and password to `/login`.
2. The server verifies the password and creates a signed access token and refresh token.
3. The server returns `Set-Cookie` headers for both tokens. A browser stores these cookies and automatically includes them in later matching requests. `HttpOnly` prevents browser JavaScript from reading the cookie; `Secure` restricts it to HTTPS.
4. Alternatively, a client can send the access token explicitly as `Authorization: Bearer <token>`. `verifyJWT` reads the cookie first, otherwise it removes the `Bearer ` prefix from the header, verifies the token, loads the user, and sets `req.user`.
5. On logout, the server clears the stored refresh token and both cookies.

JWTs are **signed, not encrypted**: their payload can be decoded, but changing it invalidates the signature. The access-token payload contains the user ID, email, username, and full name; the refresh-token payload contains the user ID. Neither token contains the password. The access token is not stored in MongoDB; the refresh token is stored on the user document.

In the current login response, both tokens are also included in JSON under `data`. JavaScript can read those JSON copies; `HttpOnly` protects only the cookie copies. Do not log or share tokens. A refresh-token endpoint is not currently wired as a route.

## Common request errors

- **401 `Unauthorized request`**: a protected route received no access token. Log in and send its cookie or Bearer token.
- **`req.body` is undefined**: use raw JSON for `/login`; registration uses multipart form-data because it includes an avatar file.
- **MongoDB namespace/database error**: `DB_NAME` is configured in `src/constants.js`; confirm the server is using the intended Atlas cluster URI and the updated database connection code.
