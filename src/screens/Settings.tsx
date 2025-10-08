import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, MessageSquare, Smartphone, CheckCircle, Info } from 'lucide-react'
import type { NotificationSettings } from './ActiveTravel'
import './Settings.css'

export default function Settings() {
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)
  
  // Load settings from localStorage
  const [settings, setSettings] = useState<NotificationSettings>(() => {
    const stored = localStorage.getItem('notificationSettings')
    if (stored) {
      return JSON.parse(stored)
    }
    return {
      whatsapp: true,
      email: true,
      sms: true,
      messageTemplate: 'Hoi {naam}, ik loop {vertraging} minuten vertraging op. Nieuwe aankomst: {aankomst}. Afspraak: {afspraak}'
    }
  })

  const handleChannelToggle = (channel: 'whatsapp' | 'email' | 'sms') => {
    setSettings({ ...settings, [channel]: !settings[channel] })
    setSaved(false)
  }

  const handleTemplateChange = (template: string) => {
    setSettings({ ...settings, messageTemplate: template })
    setSaved(false)
  }

  const handleSave = () => {
    localStorage.setItem('notificationSettings', JSON.stringify(settings))
    setSaved(true)
    
    // Auto-hide success message na 3 seconden
    setTimeout(() => setSaved(false), 3000)
    
    console.log('✅ Notificatie instellingen opgeslagen:', settings)
  }

  // Reset knop voor default settings
  const handleReset = () => {
    const defaultSettings: NotificationSettings = {
      whatsapp: true,
      email: true,
      sms: true,
      messageTemplate: 'Hoi {naam}, ik loop {vertraging} minuten vertraging op. Nieuwe aankomst: {aankomst}. Afspraak: {afspraak}'
    }
    setSettings(defaultSettings)
    localStorage.setItem('notificationSettings', JSON.stringify(defaultSettings))
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="settings">
      <div className="header">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Terug
        </button>
      </div>

      <div className="settings-hero">
        <div className="settings-hero-image"></div>
        <h1>Notificatie Instellingen</h1>
        <p className="settings-subtitle">Beheer hoe en wanneer deelnemers worden geïnformeerd</p>
      </div>

      {saved && (
        <div className="success-banner">
          <CheckCircle size={20} />
          <span>Instellingen succesvol opgeslagen!</span>
        </div>
      )}

      <div className="settings-section">
        <h2>Verzendkanalen</h2>
        <p className="section-description">
          Selecteer via welke kanalen de deelnemers van je afspraken automatisch worden geïnformeerd over vertragingen
        </p>

        <div className="channels-list">
          <div
            className={`channel-card ${settings.whatsapp ? 'active' : ''}`}
            onClick={() => handleChannelToggle('whatsapp')}
          >
            <div className="channel-header">
              <MessageSquare className="channel-icon" />
              <h3>WhatsApp</h3>
            </div>
            <div className="checkbox-indicator">
              {settings.whatsapp ? <span className="checkmark">✓</span> : null}
            </div>
            <p className="channel-description">
              Verstuur directe berichten via WhatsApp aan deelnemers
            </p>
          </div>

          <div
            className={`channel-card ${settings.email ? 'active' : ''}`}
            onClick={() => handleChannelToggle('email')}
          >
            <div className="channel-header">
              <Mail className="channel-icon" />
              <h3>E-mail</h3>
            </div>
            <div className="checkbox-indicator">
              {settings.email ? <span className="checkmark">✓</span> : null}
            </div>
            <p className="channel-description">
              Verstuur e-mails naar de geregistreerde adressen
            </p>
          </div>

          <div
            className={`channel-card ${settings.sms ? 'active' : ''}`}
            onClick={() => handleChannelToggle('sms')}
          >
            <div className="channel-header">
              <Smartphone className="channel-icon" />
              <h3>SMS</h3>
            </div>
            <div className="checkbox-indicator">
              {settings.sms ? <span className="checkmark">✓</span> : null}
            </div>
            <p className="channel-description">
              Verstuur SMS berichten naar mobiele nummers
            </p>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h2>Berichtsjabloon</h2>
        <p className="section-description">
          Pas het bericht aan dat automatisch wordt verstuurd naar deelnemers bij vertragingen
        </p>

        <div className="template-editor">
          <textarea
            value={settings.messageTemplate}
            onChange={(e) => handleTemplateChange(e.target.value)}
            rows={6}
            placeholder="Typ hier je bericht..."
          />
          <div className="template-help">
            <div className="help-header">
              <Info size={18} />
              <h4>Beschikbare variabelen:</h4>
            </div>
            <ul>
              <li>
                <code>{'{naam}'}</code> - Voornaam van de deelnemer
              </li>
              <li>
                <code>{'{vertraging}'}</code> - Aantal minuten vertraging
              </li>
              <li>
                <code>{'{aankomst}'}</code> - Nieuwe aankomsttijd
              </li>
              <li>
                <code>{'{afspraak}'}</code> - Naam van de afspraak
              </li>
            </ul>
            <div className="template-preview">
              <strong>Voorbeeld:</strong>
              <p>Hoi Anna, ik loop 10 minuten vertraging op. Nieuwe aankomst: 18:34. Afspraak: Projectbespreking met Anna</p>
            </div>
          </div>
        </div>
      </div>

      <div className="action-buttons">
        <button className="reset-btn" onClick={handleReset}>
          Standaard herstellen
        </button>
        <button className="save-btn" onClick={handleSave}>
          Instellingen opslaan
        </button>
      </div>
    </div>
  )
}
