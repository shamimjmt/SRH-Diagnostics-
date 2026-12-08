import { useState } from 'react';
import {
  ArrowUpRight, Menu, X, Microscope, Phone, MapPin, Clock,
  MessageCircle, CalendarDays, Droplets, FlaskConical, Activity,
  HeartPulse, TestTube2, ShieldCheck, ChevronRight
} from 'lucide-react';
import './App.css';

const phone = '6203334086';
const whatsapp = '916203334086';
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const serviceGroups = [
  { icon: Droplets, title: 'Blood investigations', text: 'Routine and specialised blood test enquiries.' },
  { icon: TestTube2, title: 'Urine & stool', text: 'Routine urine and stool examination enquiries.' },
  { icon: FlaskConical, title: 'Biochemistry', text: 'Chemistry investigations—please confirm availability.' },
  { icon: Activity, title: 'Hormone & thyroid', text: 'Hormone and thyroid test enquiries.' },
  { icon: HeartPulse, title: 'Health checkups', text: 'Ask about available test combinations and packages.' },
  { icon: Microscope, title: 'Other laboratory tests', text: 'Contact the centre to check a specific test.' },
];

function Brand({ footer = false }) {
  return <a className={`brand ${footer ? 'brand-footer' : ''}`} href="#home" aria-label="SRH Diagnostics Chainpur home">
    <span className="brand-mark" aria-hidden="true"><Microscope size={31}/><span className="brand-cross">+</span></span>
    <span className="brand-name"><strong>SRH <b>DIAGNOSTICS</b></strong><small>CHAINPUR · JHARKHAND</small></span>
  </a>;
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [['Home','#home'],['About','#about'],['Services','#services'],['Appointment','#appointment'],['Contact','#contact']];
  return <header className="header">
    <div className="header-top"><span><MapPin size={14}/> Chainpur, Narayanpur, Jamtara</span><span><Clock size={14}/> Open daily · 7 AM–7 PM</span><a href={`tel:${phone}`}><Phone size={14}/> {phone}</a></div>
    <nav className="nav-wrap"><Brand/>
      <button className="menu-button" aria-label="Toggle menu" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? <X/> : <Menu/>}</button>
      <div className={`nav-links ${menuOpen ? 'open' : ''}`}>{links.map(([label,href])=><a key={label} href={href} onClick={()=>setMenuOpen(false)}>{label}</a>)}</div>
      <a className="nav-cta" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hello SRH Diagnostics Chainpur, I would like to enquire.')}`} target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp us</a>
    </nav>
  </header>;
}

function Hero() {
  return <section className="hero" id="home">
    <div className="hero-shape" aria-hidden="true"/>
    <div className="hero-copy">
      <div className="eyebrow"><span className="eyebrow-dot"/> PATHOLOGY & DIAGNOSTIC LABORATORY</div>
      <h1>Testing with care.<br/><em>Care you can trust.</em></h1>
      <p className="hero-lede">Your neighbourhood diagnostic laboratory in Chainpur. Reach out to enquire about tests, timings and appointments.</p>
      <div className="hero-actions"><a className="button button-primary" href="#appointment"><CalendarDays size={18}/> Request appointment <ArrowUpRight size={18}/></a><a className="button button-outline" href={`tel:${phone}`}><Phone size={18}/> Call the lab</a></div>
      <div className="hero-meta"><span><MapPin size={16}/> Chainpur, Narayanpur, Jamtara</span><span><Clock size={16}/> 7:00 AM – 7:00 PM</span></div>
    </div>
    <div className="hero-photo-wrap"><div className="photo-accent"/><img className="hero-photo" src="/images/srh-team-photo.jpeg" alt="SRH Diagnostics team member"/><div className="photo-caption"><span className="caption-pulse"/><div><strong>SRH Diagnostics Chainpur</strong><small>Serving our local community</small></div></div><div className="photo-side-label">CARE · SCIENCE · COMMUNITY</div></div>
  </section>;
}

function Services() {
  return <section className="section services" id="services"><div className="section-head"><div><p className="eyebrow">OUR LABORATORY</p><h2>Services to help you<br/>make informed choices.</h2></div><p className="section-intro">Browse common categories and contact us to confirm whether a specific test is currently available.</p></div>
    <div className="service-grid">{serviceGroups.map(({icon:Icon,title,text},i)=><article className="service-card" key={title}><div className="service-icon"><Icon size={22}/><span>0{i+1}</span></div><h3>{title}</h3><p>{text}</p><div className="service-bottom"><span>Contact for price</span><a href="#appointment" aria-label={`Enquire about ${title}`}><ChevronRight size={18}/></a></div></article>)}</div>
    <p className="service-disclaimer">Service categories are indicative only. Test availability and pricing must be confirmed with the laboratory.</p>
  </section>;
}

function About() {
  return <section className="about" id="about"><div className="about-inner"><div className="about-visual"><div className="about-number">SRH <span>·</span> CHAINPUR</div><div className="about-symbol"><Microscope size={82}/></div><div className="about-visual-bottom"><span>LOCAL LABORATORY</span><span>EST. IN YOUR COMMUNITY</span></div></div><div className="about-copy"><p className="eyebrow">A LOCAL DIAGNOSTIC CENTRE</p><h2>Science at work.<br/><em>People at heart.</em></h2><p>SRH Diagnostics Chainpur is here to make laboratory testing enquiries and appointments more convenient for people in our area.</p><ul><li><ShieldCheck size={19}/> Helpful service and clear communication</li><li><MapPin size={19}/> Convenient local location</li><li><MessageCircle size={19}/> Phone and WhatsApp enquiries</li></ul><a className="text-link" href="#contact">Find us and get in touch <ArrowUpRight size={17}/></a></div></div></section>;
}


function Appointment() {
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    test: '',
    date: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const change = (e) => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage('');
    setSuccess(false);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/appointments/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: form.name,
            mobile: form.mobile,
            service: form.test,
            preferred_date: form.date
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to submit appointment.');
      }

      setSuccess(true);
      setMessage(
        `Appointment request submitted successfully! Your reference ID is ${data.appointment_id}. Please call the laboratory to confirm availability.`
      );

      setForm({
        name: '',
        mobile: '',
        test: '',
        date: ''
      });

    } catch (error) {
      setSuccess(false);
      setMessage(
        error.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please try again.'
          : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="appointment" id="appointment">
      <div className="appointment-inner">
        <div className="appointment-copy">
          <p className="eyebrow">LET'S GET STARTED</p>
          <h2>Request an<br/><em>appointment.</em></h2>
          <p>
            Submit your appointment request online.
            We will contact you to confirm availability.
          </p>

          <div className="appointment-callout">
            <MessageCircle size={21}/>
            <span>
              Prefer to talk?<br/>
              <a href={`tel:${phone}`}>Call {phone}</a>
            </span>
          </div>
        </div>

        <form className="appointment-form" onSubmit={submit}>
          <div className="form-title">
            <span>01 / APPOINTMENT REQUEST</span>
            <strong>Share a few details</strong>
          </div>

          <label>
            Full name
            <input
              name="name"
              value={form.name}
              onChange={change}
              placeholder="Your name"
              required
            />
          </label>

          <label>
            Mobile number
            <input
              name="mobile"
              value={form.mobile}
              onChange={change}
              placeholder="Mobile number"
              type="tel"
              pattern="[0-9]{10}"
              title="Enter a 10-digit mobile number"
              required
            />
          </label>

          <label>
            Test or service enquiry
            <input
              name="test"
              value={form.test}
              onChange={change}
              placeholder="What test are you enquiring about?"
              required
            />
          </label>

          <label>
            Preferred date
            <input
              name="date"
              value={form.date}
              onChange={change}
              type="date"
              min={new Date(
  Date.now() - new Date().getTimezoneOffset() * 60000
).toISOString().split('T')[0]}
              required
            />
          </label>

          <button
            className="button button-green"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Book Appointment'}
            {!loading && <ArrowUpRight size={18}/>}
          </button>

          {message && (
            <p
              role="status"
              style={{
                color: success ? 'green' : '#c0392b',
                marginTop: '12px'
              }}
            >
              {message}
            </p>
          )}

          <small>
            Your request is not a confirmed appointment.
            The laboratory must confirm availability.
          </small>
        </form>
      </div>
    </section>
  );
}


function Contact() {
  const maps = 'https://maps.app.goo.gl/FSvjZfgTcurFQySA7';

  return (
    <section className="contact" id="contact">
      <div className="contact-heading">
        <p className="eyebrow">VISIT OR CONTACT US</p>
        <h2>We’re close by.</h2>
      </div>

      <div className="contact-grid">
        <a className="contact-item" href={maps} target="_blank" rel="noreferrer">
          <MapPin />
          <span>
            <small>OUR LOCATION</small>
            <strong>Chainpur, Narayanpur,<br />Jamtara, Jharkhand</strong>
            <b className="contact-link">Open map <ArrowUpRight size={15} /></b>
          </span>
        </a>

        <a className="contact-item" href={`tel:${phone}`}>
          <Phone />
          <span>
            <small>CALL US</small>
            <strong>{phone}</strong>
            <b className="contact-link">Call now <ArrowUpRight size={15} /></b>
          </span>
        </a>

        <div className="contact-item">
          <Clock />
          <span>
            <small>OPENING HOURS</small>
            <strong>7:00 AM – 7:00 PM</strong>
            <p>Daily · Confirm by phone</p>
          </span>
        </div>
      </div>

      <div className="location-map-wrap">
        <div className="location-map-heading">
          <div>
            <p className="eyebrow">FIND US ON THE MAP</p>
            <h3>Find SRH Diagnostics Chainpur</h3>
            <p>Use the map below to view our location and plan your visit.</p>
          </div>
          <a className="button button-primary location-directions-top" href={maps} target="_blank" rel="noreferrer">
            <MapPin size={17} /> Get directions <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="location-map-card">
          <div className="location-map-frame">
            <iframe
              title="SRH Diagnostics Chainpur location on Google Maps"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d58309.15270437182!2d86.49442704599609!3d24.01970617327718!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f6b4489889341f%3A0x75eeef37865419f7!2sSRH%20DIAGNOSTICS%20CHAINPUR!5e0!3m2!1sen!2sin!4v1796727617380!5m2!1sen!2sin"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>

          <div className="location-map-details">
            <span className="location-pin"><MapPin size={21} /></span>
            <p className="location-details-label">OUR LABORATORY</p>
            <h4>SRH DIAGNOSTICS CHAINPUR</h4>
            <p className="location-address">Chainpur, Narayanpur,<br />Jamtara, Jharkhand</p>
            <div className="location-detail-line"><Clock size={16} /><span>Open daily · 7 AM–7 PM</span></div>
            <div className="location-detail-line"><Phone size={16} /><a href={`tel:${phone}`}>{phone}</a></div>
            <a className="button button-green location-directions-button" href={maps} target="_blank" rel="noreferrer">
              Get directions <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() { return <footer className="footer"><div className="footer-main"><Brand footer/><p>Local diagnostics. Thoughtful care.<br/>Serving Chainpur and nearby communities.</p><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="footer-wa"><MessageCircle size={17}/> WhatsApp</a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} SRH Diagnostics Chainpur</span><span>Medical testing information is confirmed directly with the laboratory.</span></div></footer>; }

export default function App() { return <><Header/><main><Hero/><Services/><About/><Appointment/><Contact/></main><Footer/><a className="floating-whatsapp" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" aria-label="WhatsApp SRH Diagnostics"><MessageCircle size={24}/></a></>; }
