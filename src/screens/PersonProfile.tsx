import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, Briefcase, MessageCircle, Building } from 'lucide-react';
import { PERSON_POOL, type Attendee } from '../utils/personPool';
import './PersonProfile.css';

export default function PersonProfile() {
  const navigate = useNavigate();
  const { personId } = useParams<{ personId: string }>();
  
  // Zoek de persoon in de pool
  const person = PERSON_POOL.find((p: Attendee) => p.id === personId);
  
  if (!person) {
    return (
      <div className="person-profile">
        <div className="header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
            Terug
          </button>
        </div>
        <div className="error-state">
          <h2>Persoon niet gevonden</h2>
          <p>De gevraagde persoon bestaat niet in het systeem.</p>
        </div>
      </div>
    );
  }
  
  const handleWhatsAppClick = () => {
    // Open WhatsApp met vooraf ingevuld bericht
    const message = encodeURIComponent(`Hoi ${person.name.split(' ')[0]}, ik wil je op de hoogte houden van mijn reis...`);
    window.open(`https://wa.me/${person.whatsapp.replace(/\+/g, '')}?text=${message}`, '_blank');
  };
  
  const handleEmailClick = () => {
    window.location.href = `mailto:${person.email}?subject=Reis update`;
  };
  
  const handlePhoneClick = () => {
    window.location.href = `tel:${person.phone}`;
  };
  
  return (
    <div className="person-profile">
      <div className="header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
          Terug
        </button>
      </div>
      
      {/* Profiel Header */}
      <div className="profile-header">
        <div className="avatar-large">
          {person.avatar}
        </div>
        <h1>{person.name}</h1>
        <p className="role">{person.role}</p>
        {person.company && (
          <div className="company-badge">
            <Building size={16} />
            <span>{person.company}</span>
          </div>
        )}
      </div>
      
      {/* Contact Informatie */}
      <div className="contact-section">
        <h2>Contact informatie</h2>
        
        <div className="contact-grid">
          <button className="contact-card" onClick={handlePhoneClick}>
            <div className="contact-icon phone-icon">
              <Phone size={24} />
            </div>
            <div className="contact-info">
              <span className="contact-label">Telefoon</span>
              <span className="contact-value">{person.phone}</span>
            </div>
          </button>
          
          <button className="contact-card" onClick={handleEmailClick}>
            <div className="contact-icon email-icon">
              <Mail size={24} />
            </div>
            <div className="contact-info">
              <span className="contact-label">Email</span>
              <span className="contact-value">{person.email}</span>
            </div>
          </button>
          
          <button className="contact-card" onClick={handleWhatsAppClick}>
            <div className="contact-icon whatsapp-icon">
              <MessageCircle size={24} />
            </div>
            <div className="contact-info">
              <span className="contact-label">WhatsApp</span>
              <span className="contact-value">{person.whatsapp}</span>
            </div>
          </button>
          
          {person.location && (
            <div className="contact-card location-card">
              <div className="contact-icon location-icon">
                <MapPin size={24} />
              </div>
              <div className="contact-info">
                <span className="contact-label">Locatie</span>
                <span className="contact-value">{person.location}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Snelle acties</h2>
        <div className="action-buttons">
          <button className="action-btn primary" onClick={handleWhatsAppClick}>
            <MessageCircle size={20} />
            WhatsApp versturen
          </button>
          <button className="action-btn secondary" onClick={handleEmailClick}>
            <Mail size={20} />
            Email versturen
          </button>
          <button className="action-btn secondary" onClick={handlePhoneClick}>
            <Phone size={20} />
            Bellen
          </button>
        </div>
      </div>
      
      {/* Functie Details */}
      <div className="details-section">
        <h2>Details</h2>
        <div className="details-card">
          <div className="detail-row">
            <Briefcase size={18} className="detail-icon" />
            <div>
              <span className="detail-label">Functie</span>
              <span className="detail-value">{person.role}</span>
            </div>
          </div>
          {person.company && (
            <div className="detail-row">
              <Building size={18} className="detail-icon" />
              <div>
                <span className="detail-label">Bedrijf</span>
                <span className="detail-value">{person.company}</span>
              </div>
            </div>
          )}
          {person.location && (
            <div className="detail-row">
              <MapPin size={18} className="detail-icon" />
              <div>
                <span className="detail-label">Werklocatie</span>
                <span className="detail-value">{person.location}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
