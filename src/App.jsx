import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [step, setStep] = useState(1)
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
    wantsReceipt: false,
  })

  useEffect(() => {
    // Hämta chat ID från Telegram Mini App
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      const initData = tg.initDataUnsafe;
      if (initData?.user?.id) {
        setCustomerChatId(initData.user.id);
      }
    }
  }, []);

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
    const ages = Array(count).fill('').map((_, i) => formData.childrenAges[i] || '')
    setFormData((prev) => ({ ...prev, numberOfChildren: count, childrenAges: ages }))
  }

  const updateRooms = (count) => {
    const names = Array(count).fill('').map((_, i) => formData.names[i] || '')
    setFormData((prev) => ({ ...prev, numberOfRooms: count, names }))
  }

  const nextStep = () => setStep((s) => s + 1)
  const prevStep = () => setStep((s) => s - 1)

  const submitForm = async () => {
    const payload = { ...formData, customerChatId };

    try {
      const res = await fetch('http://localhost:3000/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert('Tack! Din bokning har skickats. Du får en bekräftelse här i Telegram.');
        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.close();
        }
      } else {
        alert('Något gick fel. Försök igen.');
      }
    } catch (err) {
      alert('Kunde inte skicka. Kontrollera att servern är igång.');
      console.error(err);
    }
  }

  return (
    <div className="app">
      <h1>Bokning</h1>
      <p>Steg {step} av 12</p>

      {step === 1 && (
        <div className="step">
          <label>Hotell</label>
          <input
            type="text"
            placeholder="Hotellets namn"
            value={formData.hotel}
            onChange={(e) => setFormData({ ...formData, hotel: e.target.value })}
          />
          <button onClick={nextStep} disabled={!formData.hotel}>Nästa</button>
        </div>
      )}

      {step === 2 && (
        <div className="step">
          <label>Antal gäster</label>
          <input
            type="number"
            min="1"
            value={formData.guests}
            onChange={(e) => setFormData({ ...formData, guests: parseInt(e.target.value) || 1 })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="step">
          <label>
            <input
              type="checkbox"
              checked={formData.hasChildren}
              onChange={(e) => setFormData({ ...formData, hasChildren: e.target.checked, numberOfChildren: e.target.checked ? 1 : 0 })}
            />
            Finns det barn under 18 år?
          </label>
          {formData.hasChildren && (
            <>
              <label>Antal barn</label>
              <input
                type="number"
                min="1"
                value={formData.numberOfChildren}
                onChange={(e) => updateChildren(parseInt(e.target.value) || 1)}
              />
              {formData.childrenAges.map((age, i) => (
                <div key={i}>
                  <label>Ålder barn {i + 1}</label>
                  <input
                    type="number"
                    min="0"
                    max="17"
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
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="step">
          <label>Antal rum</label>
          <input
            type="number"
            min="1"
            value={formData.numberOfRooms}
            onChange={(e) => updateRooms(parseInt(e.target.value) || 1)}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="step">
          <label>Rumstyp</label>
          <input
            type="text"
            placeholder="standard room, twin room, suite"
            value={formData.roomType}
            onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 6 && (
        <div className="step">
          <label>Namn på bokningen</label>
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
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 7 && (
        <div className="step">
          <label>Startdatum</label>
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
          <label>Slutdatum</label>
          <input
            type="date"
            value={formData.endDate}
            min={formData.startDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep} disabled={!formData.endDate}>Nästa</button>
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
          <label>
            <input
              type="checkbox"
              checked={formData.wantsReceipt}
              onChange={(e) => setFormData({ ...formData, wantsReceipt: e.target.checked })}
            />
            Vill du ha kvitto?
          </label>
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 12 && (
        <div className="step summary">
          <h2>Översikt</h2>
          <p><strong>Hotell:</strong> {formData.hotel}</p>
          <p><strong>Antal gäster:</strong> {formData.guests}</p>
          {formData.hasChildren && (
            <p><strong>Barn:</strong> {formData.numberOfChildren} st, åldrar: {formData.childrenAges.join(', ')}</p>
          )}
          <p><strong>Antal rum:</strong> {formData.numberOfRooms}</p>
          <p><strong>Rumstyp:</strong> {formData.roomType}</p>
          <p><strong>Namn:</strong> {formData.names.join(', ')}</p>
          <p><strong>Datum:</strong> {formData.startDate} – {formData.endDate}</p>
          <p><strong>Tillval:</strong> {formData.tillval.length ? formData.tillval.join(', ') : 'Inga'}</p>
          {formData.specialRequests && <p><strong>Önskemål:</strong> {formData.specialRequests}</p>}
          <p><strong>Kvitto:</strong> {formData.wantsReceipt ? 'Ja' : 'Nej'}</p>

          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={submitForm} className="approve">Godkänn och skicka</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App


  return (
    <div className="app">
      <h1>Bokning</h1>
      <p>Steg {step} av 12</p>

      {step === 1 && (
        <div className="step">
          <label>Hotell</label>
          <input
            type="text"
            placeholder="Hotellets namn"
            value={formData.hotel}
            onChange={(e) => setFormData({ ...formData, hotel: e.target.value })}
          />
          <button onClick={nextStep} disabled={!formData.hotel}>Nästa</button>
        </div>
      )}

      {step === 2 && (
        <div className="step">
          <label>Antal gäster</label>
          <input
            type="number"
            min="1"
            value={formData.guests}
            onChange={(e) => setFormData({ ...formData, guests: parseInt(e.target.value) || 1 })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="step">
          <label>
            <input
              type="checkbox"
              checked={formData.hasChildren}
              onChange={(e) => setFormData({ ...formData, hasChildren: e.target.checked, numberOfChildren: e.target.checked ? 1 : 0 })}
            />
            Finns det barn under 18 år?
          </label>
          {formData.hasChildren && (
            <>
              <label>Antal barn</label>
              <input
                type="number"
                min="1"
                value={formData.numberOfChildren}
                onChange={(e) => updateChildren(parseInt(e.target.value) || 1)}
              />
              {formData.childrenAges.map((age, i) => (
                <div key={i}>
                  <label>Ålder barn {i + 1}</label>
                  <input
                    type="number"
                    min="0"
                    max="17"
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
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="step">
          <label>Antal rum</label>
          <input
            type="number"
            min="1"
            value={formData.numberOfRooms}
            onChange={(e) => updateRooms(parseInt(e.target.value) || 1)}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="step">
          <label>Rumstyp</label>
          <input
            type="text"
            placeholder="standard room, twin room, suite"
            value={formData.roomType}
            onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 6 && (
        <div className="step">
          <label>Namn på bokningen</label>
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
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 7 && (
        <div className="step">
          <label>Startdatum</label>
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
          <label>Slutdatum</label>
          <input
            type="date"
            value={formData.endDate}
            min={formData.startDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          />
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep} disabled={!formData.endDate}>Nästa</button>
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
          <label>
            <input
              type="checkbox"
              checked={formData.wantsReceipt}
              onChange={(e) => setFormData({ ...formData, wantsReceipt: e.target.checked })}
            />
            Vill du ha kvitto?
          </label>
          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={nextStep}>Nästa</button>
          </div>
        </div>
      )}

      {step === 12 && (
        <div className="step summary">
          <h2>Översikt</h2>
          <p><strong>Hotell:</strong> {formData.hotel}</p>
          <p><strong>Antal gäster:</strong> {formData.guests}</p>
          {formData.hasChildren && (
            <p><strong>Barn:</strong> {formData.numberOfChildren} st, åldrar: {formData.childrenAges.join(', ')}</p>
          )}
          <p><strong>Antal rum:</strong> {formData.numberOfRooms}</p>
          <p><strong>Rumstyp:</strong> {formData.roomType}</p>
          <p><strong>Namn:</strong> {formData.names.join(', ')}</p>
          <p><strong>Datum:</strong> {formData.startDate} – {formData.endDate}</p>
          <p><strong>Tillval:</strong> {formData.tillval.length ? formData.tillval.join(', ') : 'Inga'}</p>
          {formData.specialRequests && <p><strong>Önskemål:</strong> {formData.specialRequests}</p>}
          <p><strong>Kvitto:</strong> {formData.wantsReceipt ? 'Ja' : 'Nej'}</p>

          <div className="buttons">
            <button onClick={prevStep}>Tillbaka</button>
            <button onClick={submitForm} className="approve">Godkänn och skicka</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
