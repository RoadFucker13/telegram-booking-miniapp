import express from 'express';
import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import cors from 'cors';
import fs from 'fs';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const BOT_TOKEN = process.env.BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID;
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || '*';
const BOOKINGS_FILE = './bookings.json';

app.use(cors({ origin: FRONTEND_URL }));

if (!BOT_TOKEN || !ADMIN_CHAT_ID) {
  console.error('Sätt BOT_TOKEN och ADMIN_CHAT_ID i .env');
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Ladda bokningar från fil
let bookings = [];
if (fs.existsSync(BOOKINGS_FILE)) {
  bookings = JSON.parse(fs.readFileSync(BOOKINGS_FILE, 'utf8'));
}

function saveBookings() {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2));
}

const pendingBookings = new Map();
const pendingRejects = new Map();
const pendingPrice = new Map();
const customerChats = new Map();
const customerLang = new Map(); // chatId -> 'sv' eller 'en'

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

    // Skicka status till kunden direkt
    if (booking.customerChatId) {
      try {
        await bot.sendMessage(
          booking.customerChatId,
          '✅ Din bokning är mottagen!\n\nStatus: <b>Väntar på godkännande</b>\n\nDu får ett meddelande här när den är klar.',
          { parse_mode: 'HTML' }
        );
      } catch (e) {
        console.log('Kunde inte skicka status till kund');
      }
    }

    res.json({ success: true, message: 'Bokning skickad!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

// Hantera knapptryck
bot.on('callback_query', async (query) => {
  const data = query.data;
  const chatId = query.message.chat.id;

  if (data === 'lang_sv') {
    await bot.answerCallbackQuery(query.id);
    await bot.editMessageText(
      '<b>Välkommen!</b>\n\n' +
      'Så här gör du:\n\n' +
      '/boka – Öppna bokningsformuläret\n' +
      '/status – Se dina bokningar\n' +
      '/kontakt – Skriv till oss i chatten',
      { chat_id: query.message.chat.id, message_id: query.message.message_id, parse_mode: 'HTML' }
    );
    return;
  }

  if (data === 'lang_en') {
    await bot.answerCallbackQuery(query.id);
    await bot.editMessageText(
      '<b>Welcome!</b>\n\n' +
      'Here\'s how it works:\n\n' +
      '/boka – Open the booking form\n' +
      '/status – See your bookings\n' +
      '/kontakt – Message us in the chat',
      { chat_id: query.message.chat.id, message_id: query.message.message_id, parse_mode: 'HTML' }
    );
    return;
  }
    const bookingId = data.replace('approve_', '');
    const booking = pendingBookings.get(bookingId);
    if (!booking) {
      await bot.answerCallbackQuery(query.id, { text: 'Bokningen finns inte längre' });
      return;
    }

    pendingPrice.set(bookingId, booking);
    await bot.answerCallbackQuery(query.id);
    await bot.sendMessage(chatId, 'Ange pris för bokningen (bara siffror, t.ex. 2500):');
  }

  if (data.startsWith('reject_')) {
    const bookingId = data.replace('reject_', '');
    const booking = pendingBookings.get(bookingId);
    if (!booking) return;

    pendingRejects.set(bookingId, booking);
    await bot.answerCallbackQuery(query.id);
    await bot.editMessageText(
      formatBookingMessage(booking) + '\n\n❌ <b>AVVISAD</b>',
      { chat_id: chatId, message_id: query.message.message_id, parse_mode: 'HTML' }
    );
    await bot.sendMessage(chatId, 'Skriv meddelandet till kunden:');
  }
});

// Meddelanden
bot.on('message', async (msg) => {
  const chatId = msg.chat.id.toString();
  const text = msg.text?.trim();

  if (!text) return;

  // Admin-kommandon och svar
  if (chatId === String(ADMIN_CHAT_ID)) {
    // Pris för godkännande (hotellpris)
    for (const [bookingId, booking] of pendingPrice.entries()) {
      const hotelPrice = parseInt(text);
      if (!isNaN(hotelPrice)) {
        pendingPrice.delete(bookingId);
        pendingBookings.delete(bookingId);

        const customerPrice = Math.round(hotelPrice * 0.5);
        const profit = hotelPrice - customerPrice;

        const finalBooking = {
          ...booking,
          id: bookingId,
          hotelPrice,
          customerPrice,
          profit,
          status: 'Bokad',
          createdAt: new Date().toISOString(),
        };
        bookings.push(finalBooking);
        saveBookings();

        await bot.sendMessage(
          chatId,
          `Bokning godkänd.\n\nHotellpris: ${hotelPrice} kr\nKundpris: ${customerPrice} kr\nDin vinst: ${profit} kr`
        );

        if (booking.customerChatId) {
          const lang = customerLang.get(booking.customerChatId.toString()) || booking.lang || 'sv';
          try {
            const confirmText = lang === 'en'
              ? `Your booking is now confirmed!\n\nPrice: ${customerPrice} kr\n\nIf you requested a receipt, it will be sent to you by phone or email.\n\nType /status to see your booking.`
              : `Din bokning är nu bokad och klar!\n\nPris: ${customerPrice} kr\n\nOm du valde kvitto skickas det till dig via telefon eller mail.\n\nSkriv /status för att se din bokning.`;
            await bot.sendMessage(booking.customerChatId, confirmText);
          } catch (e) {}
        }
        return;
      }
    }

    // Avvisning
    for (const [bookingId, booking] of pendingRejects.entries()) {
      pendingRejects.delete(bookingId);
      pendingBookings.delete(bookingId);

      if (booking.customerChatId) {
        const lang = customerLang.get(booking.customerChatId.toString()) || booking.lang || 'sv';
        try {
          const rejectText = lang === 'en'
            ? `Your booking could not be approved:\n\n${text}`
            : `Din bokning kunde inte godkännas:\n\n${text}`;
          await bot.sendMessage(booking.customerChatId, rejectText);
          await bot.sendMessage(chatId, 'Meddelande skickat.');
        } catch (e) {
          await bot.sendMessage(chatId, 'Kunde inte skicka till kunden.');
        }
      }
      return;
    }

    // Kommandon
    if (text === '/bokningar') {
      if (bookings.length === 0) {
        await bot.sendMessage(chatId, 'Inga bokningar ännu.');
        return;
      }
      let list = '<b>Alla bokningar</b>\n\n';
      bookings.slice(-20).reverse().forEach((b, i) => {
        list += `${i + 1}. ${b.names?.[0] || 'Okänd'} | ${b.hotel} | ${b.startDate} | ${b.customerPrice || '-'} kr | ${b.status}\n`;
      });
      await bot.sendMessage(chatId, list, { parse_mode: 'HTML' });
      return;
    }

    if (text === '/statistik') {
      const total = bookings.length;
      const approved = bookings.filter(b => b.status === 'Bokad').length;
      const totalProfit = bookings.reduce((sum, b) => sum + (b.profit || 0), 0);
      await bot.sendMessage(
        chatId,
        `<b>Statistik</b>\n\nTotalt: ${total}\nGodkända: ${approved}\nTotal vinst: ${totalProfit} kr`,
        { parse_mode: 'HTML' }
      );
      return;
    }

    // Svara kund (reply)
    if (msg.reply_to_message) {
      const replyText = msg.reply_to_message.text || '';
      for (const [custId] of customerChats.entries()) {
        if (replyText.includes(custId)) {
          try {
            await bot.sendMessage(custId, text);
            await bot.sendMessage(ADMIN_CHAT_ID, 'Svar skickat.');
          } catch (e) {
            await bot.sendMessage(ADMIN_CHAT_ID, 'Kunde inte skicka.');
          }
          return;
        }
      }
    }
    return;
  }

  // Kund-kommandon
  if (text === '/status') {
    const lang = customerLang.get(chatId) || 'sv';
    const myBookings = bookings.filter(b => b.customerChatId?.toString() === chatId);
    if (myBookings.length === 0) {
      const noBookings = lang === 'en' ? 'You have no bookings yet.' : 'Du har inga bokningar ännu.';
      await bot.sendMessage(chatId, noBookings);
      return;
    }
    let statusMsg = lang === 'en' ? '<b>Your bookings</b>\n\n' : '<b>Dina bokningar</b>\n\n';
    myBookings.forEach(b => {
      if (lang === 'en') {
        statusMsg += `Hotel: ${b.hotel}\nDates: ${b.startDate} – ${b.endDate}\nStatus: ${b.status}\nPrice: ${b.customerPrice || '-'} kr\n\n`;
      } else {
        statusMsg += `Hotell: ${b.hotel}\nDatum: ${b.startDate} – ${b.endDate}\nStatus: ${b.status}\nPris: ${b.customerPrice || '-'} kr\n\n`;
      }
    });
    await bot.sendMessage(chatId, statusMsg, { parse_mode: 'HTML' });
    return;
  }

  if (text === '/start') {
    await bot.sendMessage(
      chatId,
      '<b>Välkommen! / Welcome! [v2]</b>\n\n' +
      '🇸🇪 Så här gör du:\n' +
      '/boka – Öppna bokningsformuläret\n' +
      '/status – Se dina bokningar\n' +
      '/kontakt – Skriv till oss i chatten\n\n' +
      '🇬🇧 Here\'s how it works:\n' +
      '/boka – Open the booking form\n' +
      '/status – See your bookings\n' +
      '/kontakt – Message us in the chat',
      { parse_mode: 'HTML' }
    );
    return;
  }

  if (text === '/kontakt') {
    await bot.sendMessage(
      chatId,
      'Skriv ditt meddelande här i chatten så svarar jag så snart jag kan.'
    );
    return;
  }

  if (text === '/boka') {
    const miniAppUrl = process.env.FRONTEND_URL || 'https://din-miniapp-url.onrender.com';
    await bot.sendMessage(chatId, 'Tryck på knappen för att öppna bokningen:', {
      reply_markup: {
        inline_keyboard: [[
          { text: 'Boka nu', web_app: { url: miniAppUrl } }
        ]]
      }
    });
    return;
  }

  // Vanligt meddelande från kund
  const customerName = msg.from.first_name || 'Kund';
  customerChats.set(chatId, { lastMessage: text, name: customerName });
  const forward = `<b>Meddelande från ${customerName}</b> (ID: ${chatId})\n\n${text}\n\n<i>Svara genom att svara på det här meddelandet.</i>`;
  await bot.sendMessage(ADMIN_CHAT_ID, forward, { parse_mode: 'HTML' });
});

// Skicka PDF (admin skickar dokument till boten)
bot.on('document', async (msg) => {
  if (msg.chat.id.toString() !== String(ADMIN_CHAT_ID)) return;

  const fileId = msg.document.file_id;
  await bot.sendMessage(ADMIN_CHAT_ID, 'Vilken kund ska få kvittot? Svara med kundens chat ID.');

  bot.once('message', async (reply) => {
    const targetId = reply.text?.trim();
    if (targetId) {
      try {
        await bot.sendDocument(targetId, fileId, { caption: 'Här är ditt kvitto.' });
        await bot.sendMessage(ADMIN_CHAT_ID, 'Kvitto skickat.');
      } catch (e) {
        await bot.sendMessage(ADMIN_CHAT_ID, 'Kunde inte skicka kvitto.');
      }
    }
  });
});

function formatBookingMessage(b) {
  let msg = `<b>Ny bokning</b>\n\n`;
  msg += `<b>Hotell:</b> ${b.hotel || '-'}\n`;
  msg += `<b>Gäster:</b> ${b.guests || 1}\n`;
  if (b.hasChildren) msg += `<b>Barn:</b> ${b.numberOfChildren} st\n`;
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
