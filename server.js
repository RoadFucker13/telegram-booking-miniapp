import express from 'express';
import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const BOT_TOKEN = process.env.BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID;
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || '*';

app.use(cors({ origin: FRONTEND_URL }));

if (!BOT_TOKEN || !ADMIN_CHAT_ID) {
  console.error('Sätt BOT_TOKEN och ADMIN_CHAT_ID i .env');
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Lagra tillfälliga bokningar (i produktion: använd databas)
const pendingBookings = new Map();

// Ta emot bokning från Mini App
app.post('/api/booking', async (req, res) => {
  const booking = req.body;
  const bookingId = Date.now().toString();

  pendingBookings.set(bookingId, booking);

  const text = formatBookingMessage(booking);

  const keyboard = {
    inline_keyboard: [
      [
        { text: '✅ Godkänt', callback_data: `approve_${bookingId}` },
        { text: '❌ Avvisa', callback_data: `reject_${bookingId}` }
      ]
    ]
  };

  try {
    await bot.sendMessage(ADMIN_CHAT_ID, text, { reply_markup: keyboard, parse_mode: 'HTML' });
    res.json({ success: true, message: 'Bokning skickad!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

// Lagra väntande avvisningar
const pendingRejects = new Map();

// Hantera knapptryck (Godkänt / Avvisa)
bot.on('callback_query', async (query) => {
  const data = query.data;
  const chatId = query.message.chat.id;

  if (data.startsWith('approve_')) {
    const bookingId = data.replace('approve_', '');
    const booking = pendingBookings.get(bookingId);
    if (!booking) {
      await bot.answerCallbackQuery(query.id, { text: 'Bokningen finns inte längre' });
      return;
    }

    try {
      await bot.answerCallbackQuery(query.id, { text: 'Bokning godkänd!' });
      await bot.editMessageText(
        formatBookingMessage(booking) + '\n\n✅ <b>GODKÄND</b>',
        { chat_id: chatId, message_id: query.message.message_id, parse_mode: 'HTML' }
      );

      if (booking.customerChatId) {
        try {
          await bot.sendMessage(
            booking.customerChatId,
            'Din bokning är nu bokad och klar!\n\nOm du valde kvitto skickas det till dig via telefon eller mail.'
          );
        } catch (e) {
          console.log('Kunde inte meddela kunden:', e.message);
        }
      }

      pendingBookings.delete(bookingId);
    } catch (err) {
      console.error('Fel vid godkännande:', err);
      await bot.answerCallbackQuery(query.id, { text: 'Något gick fel, försök igen' });
    }
  }

  if (data.startsWith('reject_')) {
    const bookingId = data.replace('reject_', '');
    const booking = pendingBookings.get(bookingId);
    if (!booking) return;

    pendingRejects.set(bookingId, booking);

    await bot.answerCallbackQuery(query.id);
    await bot.editMessageText(
      formatBookingMessage(booking) + '\n\n❌ <b>AVVISAD</b> – skriv meddelande till kunden nedan',
      { chat_id: chatId, message_id: query.message.message_id, parse_mode: 'HTML' }
    );
    await bot.sendMessage(chatId, 'Skriv meddelandet du vill skicka till kunden:');
  }
});

// Lyssna på meddelanden från admin för avvisningar
bot.on('message', async (msg) => {
  if (msg.chat.id.toString() !== String(ADMIN_CHAT_ID)) return;
  if (!msg.text) return;

  // Hitta om det finns en väntande avvisning
  for (const [bookingId, booking] of pendingRejects.entries()) {
    pendingRejects.delete(bookingId);
    pendingBookings.delete(bookingId);

    if (booking.customerChatId) {
      try {
        await bot.sendMessage(
          booking.customerChatId,
          `Din bokning kunde inte godkännas:\n\n${msg.text}`
        );
        await bot.sendMessage(msg.chat.id, 'Meddelande skickat till kunden.');
      } catch (e) {
        console.log('Kunde inte meddela kunden vid avvisning:', e.message);
        await bot.sendMessage(
          msg.chat.id,
          'Kunde inte skicka meddelande till kunden. De har troligen inte startat boten.'
        );
      }
    } else {
      await bot.sendMessage(msg.chat.id, 'Ingen kund att meddela (saknar chat ID).');
    }
    break;
  }
});

function formatBookingMessage(b) {
  let msg = `<b>Ny bokning</b>\n\n`;
  msg += `<b>Hotell:</b> ${b.hotel || '-'}\n`;
  msg += `<b>Gäster:</b> ${b.guests || 1}\n`;
  if (b.hasChildren) {
    msg += `<b>Barn:</b> ${b.numberOfChildren} st (${(b.childrenAges || []).join(', ')})\n`;
  }
  msg += `<b>Rum:</b> ${b.numberOfRooms || 1} x ${b.roomType || '-'}\n`;
  msg += `<b>Namn:</b> ${(b.names || []).join(', ')}\n`;
  msg += `<b>Datum:</b> ${b.startDate || '-'} – ${b.endDate || '-'}\n`;
  msg += `<b>Tillval:</b> ${(b.tillval || []).join(', ') || 'Inga'}\n`;
  if (b.specialRequests) msg += `<b>Önskemål:</b> ${b.specialRequests}\n`;
  if (b.paymentMethod) msg += `<b>Betalning:</b> ${b.paymentMethod}\n`;
  if (b.contactInfo) msg += `<b>Kontakt:</b> ${b.contactInfo}\n`;
  msg += `<b>Kvitto:</b> ${b.wantsReceipt ? 'Ja' : 'Nej'}`;
  return msg;
}

app.listen(PORT, () => {
  console.log(`Backend körs på port ${PORT}`);
});
