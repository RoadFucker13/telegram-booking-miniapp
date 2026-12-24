import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [step, setStep] = useState(1)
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
    wantsReceipt: false,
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
      hotel: 'Hotell',
      hotelHint: 'Skriv in hotellets fullständiga namn som det står på Hotels.com så att jag enkelt kan hitta det.',
      hotelPlaceholder: 'Hotellets namn',
      guests: 'Antal gäster',
      select: 'Välj antal',
      children: 'Ja, det finns barn under 18 år',
      childrenHint: 'Tryck Nästa om det inte finns några barn under 18 år med på resan.',
      numChildren: 'Antal barn',
      childAge: 'Ålder barn',
      rooms: 'Antal rum',
      roomType: 'Rumstyp',
      roomHint: 'Skriv vilken typ av rum du vill ha (t.ex. standard, twin, suite). Kolla på Hotels.com vilka rum som finns.',
      roomPlaceholder: 'standard room, twin room, suite',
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
    },
    en: {
      step: 'Step',
      of: 'of',
      next: 'Next',
      back: 'Back',
      hotel: 'Hotel',
      hotelHint: 'Enter the full hotel name as it appears on Hotels.com so I can easily find it.',
      hotelPlaceholder: 'Hotel name',
      guests: 'Number of guests',
      select: 'Select',
      children: 'Yes, there are children under 18',
      childrenHint: 'Press Next if there are no children under 18 on the trip.',
      numChildren: 'Number of children',
      childAge: 'Age of child',
      rooms: 'Number of rooms',
      roomType: 'Room type',
      roomHint: 'Enter the room type you want (e.g. standard, twin, suite). Check Hotels.com for available types.',
      roomPlaceholder: 'standard room, twin room, suite',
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
    }
  }

  const txt = t[lang]

  const tillvalOptions = [
    { id: 'frukost', label: 'Frukost' },
    { id: 'halvpension', label: 'Halvpension' },
    { id: 'helpension', label: 'Helpension' },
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
    const payload = { ...formData, customerChatId }
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

    try {
      const res = await fetch(`${API_URL}/api/booking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        alert('Tack! Din bokning har skickats. Du får en bekräftelse här i Telegram.')
        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.close()
        }
      } else {
        alert('Något gick fel. Försök igen.')
      }
    } catch (err) {
      alert('Kunde inte skicka. Kontrollera att servern är igång.')
      console.error(err)
    }
  }

  return (
    <div className="app">
      <img src="/logo.jpg" alt="Logo" className="logo" />
      <div className="lang-switch">
        <button className={lang === 'sv' ? 'active' : ''} onClick={() => setLang('sv')}>SV</button>
        <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
      </div>
      <p>{txt.step} {step} {txt.of} 14</p>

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
          <button onClick={nextStep} disabled={!formData.hotel}>{txt.next}</button>
        </div>
      )}

      {step === 2 && (
        <div className="step">
          <label>Antal gäster</label>
          <select
            value={formData.guests}
            onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
          >
            <option value="">Välj antal</option>
            {[1,2,3,4,5,6,7,8,9,10].map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep} disabled={!formData.guests}>Nästa</button>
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
            Ja, det finns barn under 18 år
          </label>
          <p className="hint">Tryck Nästa om det inte finns några barn under 18 år med på resan.</p>
          {formData.hasChildren && (
            <>
              <label>Antal barn</label>
              <select
                value={formData.numberOfChildren}
                onChange={(e) => {
                  const count = parseInt(e.target.value) || 0
                  const ages = Array(count).fill('').map((_, i) => formData.childrenAges[i] || '')
                  setFormData({ ...formData, numberOfChildren: e.target.value, childrenAges: ages })
                }}
              >
                <option value="">Välj antal</option>
                {[1,2,3,4,5,6].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              {formData.childrenAges.map((age, i) => (
                <div key={i}>
                  <label>Ålder barn {i + 1}</label>
                  <input
                    type="number"
                    min="0"
                    max="17"
                    placeholder="Ålder"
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
            <button onClick={prevStep}>Tillbaka</button>
            <button
              onClick={nextStep}
              disabled={
                formData.hasChildren &&
                (formData.childrenAges.length === 0 || formData.childrenAges.some(age => !age && age !== 0))
              }
            >
              Nästa
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="step">
          <label>Antal rum</label>
          <select
            value={formData.numberOfRooms}
            onChange={(e) => updateRooms(parseInt(e.target.value) || 1)}
          >
            <option value="">Välj antal</option>
            {[1,2,3,4,5,6,7,8].map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep} disabled={!formData.numberOfRooms}>Nästa</button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="step">
          <label>Rumstyp</label>
          <p className="hint">Skriv vilken typ av rum du vill ha (t.ex. standard, twin, suite). Kolla på Hotels.com vilka rum som finns.</p>
          <input
            type="text"
            placeholder="standard room, twin room, suite"
            value={formData.roomType}
            onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button
              onClick={() => {
                if (!formData.roomType.trim()) {
                  alert('Fyll i vilken typ av rum du önskar. Kolla på Hotels.com för att se vilka rumstyper som finns tillgängliga.');
                  return;
                }
                nextStep();
              }}
            >
              Nästa
            </button>
          </div>
        </div>
      )}

      {step === 6 && (
        <div className="step">
          <label>Namn på bokningen</label>
          <p className="hint">Skriv <strong>förnamn och efternamn</strong> med mellanslag (minst 2 bokstäver vardera). Inga mellannamn.</p>
          {formData.names.map((name, i) => (
            <div key={i}>
              <label>Namn för rum {i + 1}</label>
              <input
                type="text"
                placeholder="För- och efternamn"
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
            <button onClick={prevStep}>Tillbaka</button>
            <button
              onClick={nextStep}
              disabled={formData.names.some(n => {
                const parts = n.trim().split(/\s+/);
                return parts.length < 2 || parts.some(p => p.length < 2);
              })}
            >
              Nästa
            </button>
          </div>
        </div>
      )}

      {step === 7 && (
        <div className="step">
          <label>Incheckningsdatum</label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep} disabled={!formData.startDate}>Nästa</button>
          </div>
        </div>
      )}

      {step === 8 && (
        <div className="step">
          <label>Utcheckningsdatum</label>
          <input
            type="date"
            value={formData.endDate}
            min={formData.startDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          />
          {formData.endDate && formData.endDate <= formData.startDate && (
            <p style={{ color: 'red', fontSize: '14px', margin: '4px 0' }}>
              Utcheckning måste vara efter incheckning
            </p>
          )}
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button
              onClick={nextStep}
              disabled={!formData.endDate || formData.endDate <= formData.startDate}
            >
              Nästa
            </button>
          </div>
        </div>
      )}

      {step === 9 && (
        <div className="step">
          <p className="disclaimer">
            Viktigt: Du ansvarar själv för att kontrollera att hotellet erbjuder de tillval du väljer.
          </p>
          <label>Tillval</label>
          {tillvalOptions.map((option) => (
            <label key={option.id} className="checkbox">
              <input
                type="checkbox"
                checked={formData.tillval.includes(option.id)}
                onChange={() => handleTillvalChange(option.id)}
              />
              {option.label}
            </label>
          ))}
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 10 && (
        <div className="step">
          <label>Speciella önskemål (valfritt)</label>
          <textarea
            placeholder="T.ex. med hund, allergier, etc."
            value={formData.specialRequests}
            onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 11 && (
        <div className="step">
          <label>Hur vill du betala?</label>
          <div className="payment-options">
            <label className="radio">
              <input
                type="radio"
                name="payment"
                value="Revolut"
                checked={formData.paymentMethod === 'Revolut'}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              />
              Revolut
            </label>
            <label className="radio">
              <input
                type="radio"
                name="payment"
                value="Bitcoin"
                checked={formData.paymentMethod === 'Bitcoin'}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              />
              Bitcoin
            </label>
            <label className="radio">
              <input
                type="radio"
                name="payment"
                value="Swish"
                checked={formData.paymentMethod === 'Swish'}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              />
              Swish (max 5 000 kr)
            </label>
            <label className="radio">
              <input
                type="radio"
                name="payment"
                value="Kontant"
                checked={formData.paymentMethod === 'Kontant'}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              />
              Kontant
            </label>
          </div>
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep} disabled={!formData.paymentMethod}>Nästa</button>
          </div>
        </div>
      )}

      {step === 12 && (
        <div className="step">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={formData.wantsReceipt}
              onChange={(e) => setFormData({ ...formData, wantsReceipt: e.target.checked })}
            />
            Ja, jag vill ha kvitto
          </label>
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 13 && (
        <div className="step">
          <label>Kontaktuppgift (valfritt)</label>
          <input
            type="text"
            placeholder="telefon, mail etc"
            value={formData.contactInfo}
            onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 14 && (
        <div className="step summary">
          <h2>Översikt</h2>
          <p className="warning">
            Kontrollera din bokning noggrant. Namn och datum kan inte ändras efter att bokningen är genomförd, och avbokning är inte möjlig.
          </p>
          <p><strong>Hotell:</strong> {formData.hotel}</p>
          <p><strong>Antal gäster:</strong> {formData.guests}</p>
          {formData.hasChildren && (
            <p>
              <strong>Barn:</strong> {formData.numberOfChildren} st, åldrar: {formData.childrenAges.join(', ')}
            </p>
          )}
          <p><strong>Antal rum:</strong> {formData.numberOfRooms}</p>
          <p><strong>Rumstyp:</strong> {formData.roomType}</p>
          <p><strong>Namn:</strong> {formData.names.join(', ')}</p>
          <p>
            <strong>Datum:</strong> {formData.startDate} – {formData.endDate}
          </p>
          <p>
            <strong>Tillval:</strong> {formData.tillval.length ? formData.tillval.join(', ') : 'Inga'}
          </p>
          {formData.specialRequests && (
            <p>
              <strong>Önskemål:</strong> {formData.specialRequests}
            </p>
          )}
          <p>
            <strong>Betalning:</strong> {formData.paymentMethod || '-'}
          </p>
          <p>
            <strong>Kvitto:</strong> {formData.wantsReceipt ? 'Ja' : 'Nej'}
          </p>
          {formData.contactInfo && (
            <p>
              <strong>Kontakt:</strong> {formData.contactInfo}
            </p>
          )}

          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={submitForm} className="approve">
              Godkänn och skicka
            </button>
          </div>
          <p className="warning">
            Kontrollera din bokning noggrant. Namn och datum kan inte ändras efter att bokningen är genomförd, och avbokning är inte möjlig.
          </p>
          <p className="disclaimer" style={{ marginTop: '12px' }}>
            För att få bekräftelse och kvitto måste du först starta boten. Tryck på Start i chatten med boten.
          </p>
        </div>
      )}
    </div>
  )
}

export default App
