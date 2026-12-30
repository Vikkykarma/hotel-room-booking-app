import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaHome,
  FaBed,
  FaConciergeBell,
  FaSuitcase,
  FaInfoCircle,
  FaHeadset,
  FaQuestionCircle,
  FaBan,
  FaShieldAlt,
  FaFileContract,
  FaCrown,
  FaPaperPlane,
} from 'react-icons/fa';
import api from '../api/axios';
import { showAlert } from './CustomAlert';

const Footer = () => {
  const [supportData, setSupportData] = useState({
    whatsappNumber: '919876543210',
    supportEmail: 'support@royalstay.com',
    supportPhone: '+91 98765 43210',
    cancellationPolicy: 'Free cancellation up to 24 hours before check-in.',
    privacyPolicy:
      'Your personal and payment data is 100% encrypted and secure.',
    termsAndConditions:
      'Standard check-in at 12:00 PM and check-out at 11:00 AM.',
  });

  const [showContactModal, setShowContactModal] = useState(false);
  const [contactForm, setContactForm] = useState({
    email: '',
    mobile: '',
    question: '',
  });
  const [sendingQuery, setSendingQuery] = useState(false);

  useEffect(() => {
    const loadSupportData = async () => {
      try {
        const res = await api.get('/homepage/content');
        if (res.data?.support) {
          setSupportData((prev) => ({ ...prev, ...res.data.support }));
          return;
        }
      } catch {}

      const saved = localStorage.getItem('royalstay_home_content');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed?.support) {
            setSupportData((prev) => ({ ...prev, ...parsed.support }));
          }
        } catch {}
      }
    };
    loadSupportData();
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSendingQuery(true);
    try {
      const res = await api.post('/user/contact-us', contactForm);
      showAlert(res.data?.message || 'Message sent successfully!', 'success');
      setContactForm({ email: '', mobile: '', question: '' });
      setShowContactModal(false);
    } catch (err) {
      showAlert(
        err.response?.data?.message || 'Failed to send message. Try again.',
        'error'
      );
    } finally {
      setSendingQuery(false);
    }
  };

  const socialLinks = [
    { name: 'Facebook', icon: <FaFacebookF />, href: '#facebook' },
    { name: 'Instagram', icon: <FaInstagram />, href: '#instagram' },
    { name: 'Twitter', icon: <FaTwitter />, href: '#twitter' },
    { name: 'YouTube', icon: <FaYoutube />, href: '#youtube' },
  ];

  const cleanWhatsapp = String(supportData.whatsappNumber || '').replace(
    /[^0-9]/g,
    ''
  );

  return (
    <>
      <footer
        id='contact'
        className='bg-brand-navy text-white pt-4 pb-3 mt-auto'
      >
        <div className='container'>
          <div className='row g-4 py-2'>
            {/* Brand Column */}
            <div className='col-12 col-md-6 col-lg-3'>
              <h4 className='fw-bolder fst-italic text-primary mb-2 d-flex align-items-center gap-2'>
                <FaCrown />
                <span>
                  ROYALSTAY<span className='fs-6'>.IN</span>
                </span>
              </h4>
              <p className='text-secondary small mb-3'>
                Book luxury suites, curated dining, and trusted journeys with
                confidence.
              </p>
              <div className='d-flex gap-2'>
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    aria-label={social.name}
                    className='rounded-circle d-flex align-items-center justify-content-center text-white text-decoration-none'
                    style={{
                      width: '34px',
                      height: '34px',
                      backgroundColor: 'rgba(255,255,255,0.08)',
                    }}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className='col-6 col-md-3 col-lg-2'>
              <h6 className='fw-bold mb-3'>Quick Links</h6>
              <ul className='list-unstyled small'>
                <li className='mb-2'>
                  <a
                    href='/#home'
                    className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                  >
                    <FaHome className='text-primary' />
                    <span>Home</span>
                  </a>
                </li>
                <li className='mb-2'>
                  <Link
                    to='/select-room'
                    className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                  >
                    <FaBed className='text-primary' />
                    <span>Suites & Villas</span>
                  </Link>
                </li>
                <li className='mb-2'>
                  <a
                    href='/#amenities'
                    className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                  >
                    <FaConciergeBell className='text-primary' />
                    <span>Amenities</span>
                  </a>
                </li>
                <li className='mb-2'>
                  <Link
                    to='/userdashboard'
                    className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                  >
                    <FaSuitcase className='text-primary' />
                    <span>My Bookings</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div className='col-6 col-md-3 col-lg-2'>
              <h6 className='fw-bold mb-3'>Company</h6>
              <ul className='list-unstyled small'>
                <li className='mb-2'>
                  <a
                    href='/#about-us'
                    className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                  >
                    <FaInfoCircle className='text-primary' />
                    <span>About Us</span>
                  </a>
                </li>
                <li className='mb-2'>
                  <button
                    type='button'
                    onClick={() => setShowContactModal(true)}
                    className='btn btn-link p-0 text-decoration-none text-secondary small d-flex align-items-center gap-2'
                  >
                    <FaHeadset className='text-primary' />
                    <span>Contact Us</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div className='col-6 col-md-4 col-lg-2'>
              <h6 className='fw-bold mb-3'>Support</h6>
              <ul className='list-unstyled small'>
                <li className='mb-2'>
                  <a
                    href={`https://wa.me{cleanWhatsapp}`}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                  >
                    <FaQuestionCircle className='text-primary' />
                    <span>Help Center</span>
                  </a>
                </li>
                <li className='mb-2'>
                  <button
                    type='button'
                    onClick={() =>
                      showAlert(
                        supportData.cancellationPolicy,
                        'info',
                        'Cancellation Policy'
                      )
                    }
                    className='btn btn-link p-0 text-decoration-none text-secondary small d-flex align-items-center gap-2 text-start'
                  >
                    <FaBan className='text-primary flex-shrink-0' />
                    <span>Cancellation Policy</span>
                  </button>
                </li>
                <li className='mb-2'>
                  <button
                    type='button'
                    onClick={() =>
                      showAlert(
                        supportData.privacyPolicy,
                        'info',
                        'Privacy Policy'
                      )
                    }
                    className='btn btn-link p-0 text-decoration-none text-secondary small d-flex align-items-center gap-2 text-start'
                  >
                    <FaShieldAlt className='text-primary flex-shrink-0' />
                    <span>Privacy Policy</span>
                  </button>
                </li>
                <li className='mb-2'>
                  <button
                    type='button'
                    onClick={() =>
                      showAlert(
                        supportData.termsAndConditions,
                        'info',
                        'Terms & Conditions'
                      )
                    }
                    className='btn btn-link p-0 text-decoration-none text-secondary small d-flex align-items-center gap-2 text-start'
                  >
                    <FaFileContract className='text-primary flex-shrink-0' />
                    <span>Terms & Conditions</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact Us + Ask a Question Button */}
            <div className='col-6 col-md-4 col-lg-3'>
              <h6 className='fw-bold mb-3'>Contact Us</h6>
              <ul className='list-unstyled small text-secondary mb-3'>
                <li className='mb-2 d-flex align-items-start gap-2'>
                  <FaMapMarkerAlt className='text-primary mt-1 flex-shrink-0' />
                  <span>Indore, Madhya Pradesh, India</span>
                </li>
                <li className='mb-2 d-flex align-items-center gap-2'>
                  <FaEnvelope className='text-primary flex-shrink-0' />
                  <span className='text-break'>{supportData.supportEmail}</span>
                </li>
                <li className='mb-2 d-flex align-items-center gap-2'>
                  <FaPhoneAlt className='text-primary flex-shrink-0' />
                  <span>{supportData.supportPhone}</span>
                </li>
              </ul>

              <button
                type='button'
                onClick={() => setShowContactModal(true)}
                className='btn btn-brand-blue btn-sm rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2'
              >
                <FaPaperPlane />
                <span style={{ color: 'white' }}>Send Query / Contact Us</span>
              </button>
            </div>
          </div>

          <hr className='border-secondary border-opacity-25 my-3' />

          <div className='text-center small text-secondary'>
            © {new Date().getFullYear()} RoyalStay Hotels. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Contact Us Popup Modal */}
      {showContactModal && (
        <div
          className='position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3'
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            backdropFilter: 'blur(5px)',
            zIndex: 1060,
          }}
          onClick={() => setShowContactModal(false)}
        >
          <div
            className='bg-white text-dark rounded-4 p-4 shadow-lg border'
            style={{ maxWidth: '450px', width: '100%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className='d-flex justify-content-between align-items-center border-bottom pb-3 mb-3'>
              <div>
                <h5 className='fw-bold mb-0'>📩 Contact RoyalStay Support</h5>
                <small className='text-muted'>
                  Tell us what is your question
                </small>
              </div>
              <button
                type='button'
                className='btn-close'
                onClick={() => setShowContactModal(false)}
              ></button>
            </div>

            <form onSubmit={handleContactSubmit}>
              <div className='mb-3'>
                <label className='form-label small fw-bold'>
                  Email Address *
                </label>
                <input
                  type='email'
                  className='form-control'
                  placeholder='you@example.com'
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className='mb-3'>
                <label className='form-label small fw-bold'>
                  Mobile Number *
                </label>
                <input
                  type='tel'
                  className='form-control'
                  placeholder='9876543210'
                  value={contactForm.mobile}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, mobile: e.target.value })
                  }
                  required
                />
              </div>

              <div className='mb-3'>
                <label className='form-label small fw-bold'>
                  Your Question / Message *
                </label>
                <textarea
                  rows='3'
                  className='form-control'
                  placeholder='Write your query regarding rooms, booking, or offers...'
                  value={contactForm.question}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, question: e.target.value })
                  }
                  required
                />
              </div>

              <div className='d-flex gap-2'>
                <button
                  type='submit'
                  disabled={sendingQuery}
                  className='btn btn-brand-blue flex-grow-1 rounded-pill py-2 fw-semibold'
                >
                  {sendingQuery ? 'Sending...' : 'Send Message →'}
                </button>
                <button
                  type='button'
                  onClick={() => setShowContactModal(false)}
                  className='btn btn-outline-secondary rounded-pill px-3'
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Footer;
