# Telegram Bokningsbot + Mini App

Komplett lösning för hotellbokningar via Telegram Mini App.

## Vad som ingår

- Dynamiskt formulär (Mini App) med alla steg du specificerade
- Backend som skickar bokningen till dig med knappar **Godkänt** / **Avvisa**
- Vid Avvisa kan du skriva ett eget meddelande till kunden
- Kunden får automatiskt meddelande när du godkänner eller avvisar

## Steg för att köra igång

### 1. Skapa boten (om du inte redan har en)

1. Öppna Telegram och sök efter **@BotFather**
2. Skicka `/newbot`
3. Följ instruktionerna och kopiera **Bot Token**

### 2. Hitta ditt Telegram User ID

1. Sök efter **@userinfobot** i Telegram
2. Starta den – den skickar ditt numeriska User ID

### 3. Installera och konfigurera

```bash
cd telegram-booking-miniapp
npm install
cp .env.example .env
```

Öppna filen `.env` och fyll i:

```
BOT_TOKEN=din_riktiga_bot_token
ADMIN_CHAT_ID=ditt_numeriska_user_id
PORT=3000
```

### 4. Starta backend

```bash
npm run server
```

Backend körs nu på `http://localhost:3000`.

### 5. Bygg och hosta Mini Appen

För att Mini Appen ska fungera i Telegram måste den ligga på en **HTTPS-adress**.

**Snabbtest lokalt (med ngrok):**

```bash
# I en annan terminal
npm run build
npx vite preview --host
```

Starta sedan ngrok (eller liknande):

```bash
ngrok http 4173
```

Kopiera HTTPS-URL:en som ngrok ger.

**Riktig hosting (rekommenderat):**
- Ladda upp `dist/`-mappen till t.ex. Vercel, Netlify, Render eller din egen server.
- Eller deploya hela projektet till Render/Railway.

### 6. Koppla Mini Appen till boten

1. Gå till @BotFather
2. Skicka `/mybots` → välj din bot
3. Välj **Bot Settings** → **Menu Button**
4. Ange din HTTPS-URL till Mini Appen (t.ex. `https://din-app.vercel.app`)

Nu kan kunder starta boten och öppna formuläret via menyn.

## Så här fungerar det

1. Kunden fyller i formuläret i Mini Appen
2. När de godkänner skickas bokningen till dig i Telegram
3. Du får ett meddelande med all information + knapparna **Godkänt** och **Avvisa**
4. Trycker du **Godkänt** → kunden får ett bekräftelsemeddelande
5. Trycker du **Avvisa** → boten ber dig skriva ett meddelande → det skickas till kunden

## Kvitto (PDF)

När du är klar med bokningen:
1. Skapa PDF:en på din telefon
2. Skicka den till boten (eller till dig själv)
3. Vidarebefordra den manuellt till kunden, eller bygg vidare på koden om du vill automatisera det.

## Tips

- Under utveckling kan du använda `ngrok` för att exponera både backend (`3000`) och frontend (`4173`).
- Ändra URL:en i `src/App.jsx` (raden med `fetch('http://localhost:3000/api/booking'`) till din riktiga backend-URL när du deployar.
- Tokenet ligger bara i din `.env` – dela aldrig den.

Klart! Du kan nu testa hela flödet.
