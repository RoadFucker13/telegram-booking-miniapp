import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [step, setStep] = useState(0)
  const [lang, setLang] = useState('sv')
  const [customerChatId, setCustomerChatId] = useState(null)
  const [formData, setFormData] = useState({
    hotel: '',
    guests: 1,
    hasChildren: false,
    numberOfChildren: 0,
    childrenAges: [],
    numberOfRooms: 1,
    roomType: '',
    names: [''],
    startDate: '',
    endDate: '',
    tillval: [],
    specialRequests: '',
    paymentMethod: '',
    wantsReceipt: undefined,
    contactInfo: '',
  })

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp
      tg.ready()
      tg.expand()
      const initData = tg.initDataUnsafe
      if (initData?.user?.id) {
        setCustomerChatId(initData.user.id)
      }
    }
  }, [])

  const t = {
    sv: {
      step: 'Steg',
      of: 'av',
      next: 'Nästa',
      back: 'Tillbaka',
      chooseLang: 'Välj språk',
      hotel: 'Hotell',
      hotelHint: 'Skriv in hotellets fullständiga namn som det står på Hotels.com så att jag enkelt kan hitta det.',
      hotelPlaceholder: 'Hotellets namn',
      guests: 'Antal gäster',
      select: 'Välj antal',
      children: 'Ja, det finns barn under 18 år',
      childrenHint: 'Tryck Nästa om det inte finns några barn under 18 år med på resan.',
      numChildren: 'Antal barn',
      childAge: 'Ålder barn',
      agePlaceholder: 'Ålder',
      rooms: 'Antal rum',
      roomType: 'Rumstyp',
      roomHint: 'Skriv vilken typ av rum du vill ha (t.ex. standard, twin, suite). Kolla på Hotels.com vilka rum som finns.',
      roomPlaceholder: 'standard room, twin room, suite',
      roomError: 'Fyll i vilken typ av rum du önskar. Kolla på Hotels.com för att se vilka rumstyper som finns tillgängliga.',
      names: 'Namn på bokningen',
      nameHint: 'Skriv förnamn och efternamn med mellanslag (minst 2 bokstäver vardera). Inga mellannamn.',
      namePlaceholder: 'För- och efternamn',
      nameForRoom: 'Namn för rum',
      checkin: 'Incheckningsdatum',
      checkout: 'Utcheckningsdatum',
      tillval: 'Tillval',
      tillvalDisclaimer: 'Viktigt: Du ansvarar själv för att kontrollera att hotellet erbjuder de tillval du väljer.',
      special: 'Speciella önskemål (valfritt)',
      specialPlaceholder: 'T.ex. med hund, allergier, etc.',
      payment: 'Hur vill du betala?',
      receipt: 'Ja, jag vill ha kvitto',
      contact: 'Kontaktuppgift (valfritt)',
      contactPlaceholder: 'telefon, mail etc',
      summary: 'Översikt',
      approve: 'Godkänn och skicka',
      warning: 'Kontrollera din bokning noggrant. Namn och datum kan inte ändras efter att bokningen är genomförd, och avbokning är inte möjlig.',
      startBot: 'För att få bekräftelse och kvitto måste du först starta boten. Tryck på Start i chatten med boten.',
      thanks: 'Tack! Din bokning har skickats. Du får en bekräftelse här i Telegram.',
      error: 'Något gick fel. Försök igen.',
      sendError: 'Kunde inte skicka. Kontrollera att servern är igång.',
    },
    en: {
      step: 'Step',
      of: 'of',
      next: 'Next',
      back: 'Back',
      chooseLang: 'Choose language',
      hotel: 'Hotel',
      hotelHint: 'Enter the full hotel name as it appears on Hotels.com so I can easily find it.',
      hotelPlaceholder: 'Hotel name',
      guests: 'Number of guests',
      select: 'Select',
      children: 'Yes, there are children under 18',
      childrenHint: 'Press Next if there are no children under 18 on the trip.',
      numChildren: 'Number of children',
      childAge: 'Age of child',
      agePlaceholder: 'Age',
      rooms: 'Number of rooms',
      roomType: 'Room type',
      roomHint: 'Enter the room type you want (e.g. standard, twin, suite). Check Hotels.com for available types.',
      roomPlaceholder: 'standard room, twin room, suite',
      roomError: 'Please enter the room type you want. Check Hotels.com for available room types.',
      names: 'Name on booking',
      nameHint: 'Enter first and last name with a space (at least 2 letters each). No middle names.',
      namePlaceholder: 'First and last name',
      nameForRoom: 'Name for room',
      checkin: 'Check-in date',
      checkout: 'Check-out date',
      tillval: 'Extras',
      tillvalDisclaimer: 'Important: You are responsible for checking that the hotel offers the extras you select.',
      special: 'Special requests (optional)',
      specialPlaceholder: 'E.g. with dog, allergies, etc.',
      payment: 'How do you want to pay?',
      receipt: 'Yes, I want a receipt',
      contact: 'Contact info (optional)',
      contactPlaceholder: 'phone, email etc',
      summary: 'Summary',
      approve: 'Confirm and send',
      warning: 'Please check your booking carefully. Name and dates cannot be changed after the booking is made, and cancellation is not possible.',
      startBot: 'To receive confirmation and receipt you must first start the bot. Press Start in the bot chat.',
      thanks: 'Thank you! Your booking has been sent. You will receive a confirmation here in Telegram.',
      error: 'Something went wrong. Please try again.',
      sendError: 'Could not send. Check that the server is running.',
      datePast: 'You cannot select a date in the past.',
      dateSame: 'Check-in and check-out cannot be the same day.',
      dateTooLong: 'You cannot book more than 29 days in a row.',
      thanks: 'Thank you! Your booking has been sent. You will receive a confirmation here in Telegram.',
      error: 'Something went wrong. Please try again.',
      sendError: 'Could not send. Check that the server is running.',
    }
  }

  const txt = t[lang]

  const tillvalOptions = [
    { id: 'frukost', label: lang === 'sv' ? 'Frukost' : 'Breakfast' },
    { id: 'halvpension', label: lang === 'sv' ? 'Halvpension' : 'Half board' },
    { id: 'helpension', label: lang === 'sv' ? 'Helpension' : 'Full board' },
    { id: 'allinclusive', label: 'All Inclusive' },
  ]

  const handleTillvalChange = (id) => {
    setFormData((prev) => {
      let newTillval = [...prev.tillval]
      if (newTillval.includes(id)) {
        newTillval = newTillval.filter((t) => t !== id)
      } else {
        if (id === 'halvpension') {
          newTillval = newTillval.filter((t) => t !== 'frukost')
        } else if (id === 'helpension') {
          newTillval = newTillval.filter((t) => t !== 'frukost' && t !== 'halvpension')
        } else if (id === 'allinclusive') {
          newTillval = newTillval.filter((t) => !['frukost', 'halvpension', 'helpension'].includes(t))
        }
        newTillval.push(id)
      }
      return { ...prev, tillval: newTillval }
    })
  }

  const updateChildren = (count) => {
    const num = parseInt(count) || 0
    const ages = Array(num).fill('').map((_, i) => formData.childrenAges[i] || '')
    setFormData((prev) => ({ ...prev, numberOfChildren: count, childrenAges: ages }))
  }

  const updateRooms = (count) => {
    const num = parseInt(count) || 0
    const names = Array(num).fill('').map((_, i) => formData.names[i] || '')
    setFormData((prev) => ({ ...prev, numberOfRooms: count, names }))
  }

  const nextStep = () => setStep((s) => s + 1)
  const prevStep = () => setStep((s) => s - 1)

  const submitForm = async () => {
    const payload = { ...formData, customerChatId, lang }
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

    try {
      const res = await fetch(`${API_URL}/api/booking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        alert(txt.thanks)
        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.close()
        }
      } else {
        alert(txt.error)
      }
    } catch (err) {
      alert(txt.sendError)
      console.error(err)
    }
  }

  const PAUSED = true; // Sätt till false när du vill gå live

  if (PAUSED) {
    return (
      <div className="app">
        <img src="/logo.jpg" alt="Logo" className="logo" />
        <div className="step" style={{ textAlign: 'center', marginTop: '40px' }}>
          <h2 style={{ marginBottom: '16px' }}>På paus</h2>
          <p style={{ fontSize: '16px', lineHeight: '1.5', color: '#333' }}>
            På grund av en stor bokning är Hotels på paus fram till <strong>1 februari</strong>.
          </p>
          <p style={{ fontSize: '15px', color: '#666', marginTop: '12px' }}>
            Ber om ursäkt för eventuella problem.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <img src="/logo.jpg" alt="Logo" className="logo" />
      {step > 0 && <p>{txt.step} {step} {txt.of} 14</p>}

      {step === 0 && (
        <div className="step">
          <label>{txt.chooseLang}</label>
          <div className="lang-choice">
            <button onClick={() => { setLang('sv'); nextStep(); }}>🇸🇪 Svenska</button>
            <button onClick={() => { setLang('en'); nextStep(); }}>🇬🇧 English</button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="step">
          <label>{txt.hotel}</label>
          <p className="hint">{txt.hotelHint}</p>
          <input
            type="text"
            placeholder={txt.hotelPlaceholder}
            value={formData.hotel}
            onChange={(e) => setFormData({ ...formData, hotel: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button onClick={nextStep} disabled={!formData.hotel}>{txt.next}</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="step">
          <label>{txt.guests}</label>
          <select
            value={formData.guests}
            onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
          >
            <option value="">{txt.select}</option>
            {[1,2,3,4,5,6,7,8,9,10].map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button onClick={nextStep} disabled={!formData.guests}>{txt.next}</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="step">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={formData.hasChildren}
              onChange={(e) => {
                const checked = e.target.checked
                setFormData({
                  ...formData,
                  hasChildren: checked,
                  numberOfChildren: checked ? '1' : '',
                  childrenAges: checked ? [''] : [],
                })
              }}
            />
            {txt.children}
          </label>
          <p className="hint">{txt.childrenHint}</p>
          {formData.hasChildren && (
            <>
              <label>{txt.numChildren}</label>
              <select
                value={formData.numberOfChildren}
                onChange={(e) => updateChildren(e.target.value)}
              >
                <option value="">{txt.select}</option>
                {[1,2,3,4,5,6].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              {formData.childrenAges.map((age, i) => (
                <div key={i}>
                  <label>{txt.childAge} {i + 1}</label>
                  <input
                    type="number"
                    min="0"
                    max="17"
                    placeholder={txt.agePlaceholder}
                    value={age}
                    onChange={(e) => {
                      const newAges = [...formData.childrenAges]
                      newAges[i] = e.target.value
                      setFormData({ ...formData, childrenAges: newAges })
                    }}
                  />
                </div>
              ))}
            </>
          )}
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button
              onClick={nextStep}
              disabled={
                formData.hasChildren &&
                (formData.childrenAges.length === 0 || formData.childrenAges.some(age => !age && age !== 0))
              }
            >
              {txt.next}
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="step">
          <label>{txt.rooms}</label>
          <select
            value={formData.numberOfRooms}
            onChange={(e) => updateRooms(parseInt(e.target.value) || 1)}
          >
            <option value="">{txt.select}</option>
            {[1,2,3,4,5,6,7,8].map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button onClick={nextStep} disabled={!formData.numberOfRooms}>{txt.next}</button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="step">
          <label>{txt.roomType}</label>
          <p className="hint">{txt.roomHint}</p>
          <input
            type="text"
            placeholder={txt.roomPlaceholder}
            value={formData.roomType}
            onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button
              onClick={() => {
                if (!formData.roomType.trim()) {
                  alert(txt.roomError);
                  return;
                }
                nextStep();
              }}
            >
              {txt.next}
            </button>
          </div>
        </div>
      )}

      {step === 6 && (
        <div className="step">
          <label>{txt.names}</label>
          <p className="hint">{txt.nameHint}</p>
          {formData.names.map((name, i) => (
            <div key={i}>
              <label>{txt.nameForRoom} {i + 1}</label>
              <input
                type="text"
                placeholder={txt.namePlaceholder}
                value={name}
                onChange={(e) => {
                  const newNames = [...formData.names]
                  newNames[i] = e.target.value
                  setFormData({ ...formData, names: newNames })
                }}
              />
            </div>
          ))}
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button
              onClick={nextStep}
              disabled={formData.names.some(n => {
                const parts = n.trim().split(/\s+/);
                return parts.length < 2 || parts.some(p => p.length < 2);
              })}
            >
              {txt.next}
            </button>
          </div>
        </div>
      )}

      {step === 7 && (
        <div className="step">
          <label>{txt.checkin}</label>
          <input
            type="date"
            value={formData.startDate}
            min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
          />
          <label>{txt.checkout}</label>
          <input
            type="date"
            value={formData.endDate}
            min={formData.startDate ? new Date(new Date(formData.startDate).getTime() + 86400000).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button
              onClick={() => {
                const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
                if (formData.startDate < today || formData.endDate < today) {
                  alert(txt.datePast);
                  return;
                }
                if (formData.startDate === formData.endDate) {
                  alert(txt.dateSame);
                  return;
                }
                const start = new Date(formData.startDate);
                const end = new Date(formData.endDate);
                const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
                if (days > 29) {
                  alert(txt.dateTooLong);
                  return;
                }
                nextStep();
              }}
              disabled={!formData.startDate || !formData.endDate}
            >
              {txt.next}
            </button>
          </div>
        </div>
      )}

      {step === 8 && (
        <div className="step">
          <label>{txt.tillval}</label>
          <p className="disclaimer">{txt.tillvalDisclaimer}</p>
          {tillvalOptions.map((opt) => (
            <label key={opt.id} className="checkbox">
              <input
                type="checkbox"
                checked={formData.tillval.includes(opt.id)}
                onChange={() => handleTillvalChange(opt.id)}
              />
              {opt.label}
            </label>
          ))}
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button onClick={nextStep}>{txt.next}</button>
          </div>
        </div>
      )}

      {step === 9 && (
        <div className="step">
          <label>{txt.special}</label>
          <textarea
            placeholder={txt.specialPlaceholder}
            value={formData.specialRequests}
            onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button onClick={nextStep}>{txt.next}</button>
          </div>
        </div>
      )}

      {step === 10 && (
        <div className="step">
          <label>{txt.payment}</label>
          <div className="payment-options">
            <label className="radio">
              <input type="radio" name="payment" value="Revolut" checked={formData.paymentMethod === 'Revolut'} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })} />
              Revolut
            </label>
            <label className="radio">
              <input type="radio" name="payment" value="Bitcoin" checked={formData.paymentMethod === 'Bitcoin'} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })} />
              Bitcoin
            </label>
            <label className="radio">
              <input type="radio" name="payment" value="Swish" checked={formData.paymentMethod === 'Swish'} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })} />
              Swish (max 5 000 kr)
            </label>
            <label className="radio">
              <input type="radio" name="payment" value="Kontant" checked={formData.paymentMethod === 'Kontant'} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })} />
              Kontant
            </label>
          </div>
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button onClick={nextStep} disabled={!formData.paymentMethod}>{txt.next}</button>
          </div>
        </div>
      )}

      {step === 11 && (
        <div className="step">
          <label>{lang === 'sv' ? 'Kvitto?' : 'Receipt?'}</label>
          <div className="payment-options">
            <label className="radio">
              <input
                type="radio"
                name="receipt"
                checked={formData.wantsReceipt === true}
                onChange={() => setFormData({ ...formData, wantsReceipt: true })}
              />
              {lang === 'sv' ? 'Ja (PDF)' : 'Yes (PDF)'}
            </label>
            <label className="radio">
              <input
                type="radio"
                name="receipt"
                checked={formData.wantsReceipt === false}
                onChange={() => setFormData({ ...formData, wantsReceipt: false })}
              />
              {lang === 'sv' ? 'Nej, det behövs inte' : 'No, not needed'}
            </label>
          </div>
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button onClick={nextStep} disabled={formData.wantsReceipt === undefined}>{txt.next}</button>
          </div>
        </div>
      )}

      {step === 12 && (
        <div className="step">
          <label>{txt.contact}</label>
          <input
            type="text"
            placeholder={txt.contactPlaceholder}
            value={formData.contactInfo}
            onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button onClick={nextStep}>{txt.next}</button>
          </div>
        </div>
      )}

      {step === 13 && (
        <div className="step">
          <h2>{txt.summary}</h2>
          <div className="warning">{txt.warning}</div>
          <div className="summary">
            <p><strong>{txt.hotel}:</strong> {formData.hotel}</p>
            <p><strong>{txt.guests}:</strong> {formData.guests}</p>
            {formData.hasChildren && <p><strong>{txt.numChildren}:</strong> {formData.numberOfChildren} ({formData.childrenAges.join(', ')})</p>}
            <p><strong>{txt.rooms}:</strong> {formData.numberOfRooms}</p>
            <p><strong>{txt.roomType}:</strong> {formData.roomType}</p>
            <p><strong>{txt.names}:</strong> {formData.names.join(', ')}</p>
            <p><strong>{txt.checkin}:</strong> {formData.startDate} – {formData.endDate}</p>
            <p><strong>{txt.tillval}:</strong> {formData.tillval.length ? formData.tillval.map(id => tillvalOptions.find(o => o.id === id)?.label).join(', ') : (lang === 'sv' ? 'Inga' : 'None')}</p>
            {formData.specialRequests && <p><strong>{txt.special}:</strong> {formData.specialRequests}</p>}
            <p><strong>{txt.payment}:</strong> {formData.paymentMethod}</p>
            <p><strong>Kvitto:</strong> {formData.wantsReceipt ? (lang === 'sv' ? 'Ja' : 'Yes') : (lang === 'sv' ? 'Nej' : 'No')}</p>
            {formData.contactInfo && <p><strong>{txt.contact}:</strong> {formData.contactInfo}</p>}
          </div>
          <div className="warning">{txt.warning}</div>
          <div className="buttons">
            <button onClick={prevStep}>{txt.back}</button>
            <button className="approve" onClick={submitForm}>{txt.approve}</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
