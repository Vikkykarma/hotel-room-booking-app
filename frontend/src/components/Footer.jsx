import React, { useState } from 'react';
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
  FaHandshake,
  FaHeadset,
  FaQuestionCircle,
  FaBan,
  FaShieldAlt,
  FaFileContract,
  FaCrown,
} from 'react-icons/fa';

const Footer = () => {
  const socialLinks = [
    { name: 'Facebook', icon: <FaFacebookF />, href: '#facebook' },
    { name: 'Instagram', icon: <FaInstagram />, href: '#instagram' },
    { name: 'Twitter', icon: <FaTwitter />, href: '#twitter' },
    { name: 'YouTube', icon: <FaYoutube />, href: '#youtube' },
  ];

  return (
    <footer id='contact' className='bg-brand-navy text-white pt-5 pb-4 mt-auto'>
      <div className='container'>
        {/* Top Newsletter Section */}
        <div className='row align-items-center justify-content-between pb-4 mb-4 border-bottom border-secondary border-opacity-25 g-3'>
          <div className='col-lg-6 d-flex align-items-center gap-3'>
            <div
              className='rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 text-primary'
              style={{
                width: '48px',
                height: '48px',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
              }}
            >
              <FaEnvelope className='fs-5' />
            </div>
            <div>
              <h5 className='fw-bold mb-1'>Subscribe to our Newsletter</h5>
              <p className='text-secondary small mb-0'>
                Get exclusive deals, travel tips & destination guides in your
                inbox.
              </p>
            </div>
          </div>
        </div>

        {/* Middle 5-Column Links Grid With Icons */}
        <div className='row g-4 py-2'>
          {/* Brand Column */}
          <div className='col-12 col-md-6 col-lg-3'>
            <h4 className='fw-bolder fst-italic text-primary mb-3 d-flex align-items-center gap-2'>
              <FaCrown />
              <span>
                ROYALSTAY<span className='fs-6'>.IN</span>
              </span>
            </h4>
            <p className='text-secondary small mb-4'>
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
                    width: '36px',
                    height: '36px',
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
                  to='/my-bookings'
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
                <Link
                  to='/admin'
                  className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                >
                  <FaHandshake className='text-primary' />
                  <span>Partner With Us</span>
                </Link>
              </li>
              <li className='mb-2'>
                <a
                  href='#contact'
                  className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                >
                  <FaHeadset className='text-primary' />
                  <span>Contact Us</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className='col-6 col-md-4 col-lg-2'>
            <h6 className='fw-bold mb-3'>Support</h6>
            <ul className='list-unstyled small'>
              <li className='mb-2'>
                <a
                  href='#help'
                  className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                >
                  <FaQuestionCircle className='text-primary' />
                  <span>Help Center</span>
                </a>
              </li>
              <li className='mb-2'>
                <a
                  href='#cancel'
                  className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                >
                  <FaBan className='text-primary' />
                  <span>Cancellation Policy</span>
                </a>
              </li>
              <li className='mb-2'>
                <a
                  href='#privacy'
                  className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                >
                  <FaShieldAlt className='text-primary' />
                  <span>Privacy Policy</span>
                </a>
              </li>
              <li className='mb-2'>
                <a
                  href='#terms'
                  className='text-decoration-none text-secondary d-flex align-items-center gap-2'
                >
                  <FaFileContract className='text-primary' />
                  <span>Terms & Conditions</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Us */}
          <div className='col-6 col-md-4 col-lg-3'>
            <h6 className='fw-bold mb-3'>Contact Us</h6>
            <ul className='list-unstyled small text-secondary'>
              <li className='mb-2 d-flex align-items-start gap-2'>
                <FaMapMarkerAlt className='text-primary mt-1 flex-shrink-0' />
                <span>Indore, Madhya Pradesh, India</span>
              </li>
              <li className='mb-2 d-flex align-items-center gap-2'>
                <FaEnvelope className='text-primary flex-shrink-0' />
                <span>support@royalstay.com</span>
              </li>
              <li className='mb-2 d-flex align-items-center gap-2'>
                <FaPhoneAlt className='text-primary flex-shrink-0' />
                <span>+91 98765 43210</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className='border-secondary border-opacity-25 my-4' />

        {/* Bottom Copyright + Powered by Razorpay */}
        <div className='row align-items-center small text-secondary'>
          <div className='col-12 col-md-6 text-center text-md-start mb-2 mb-md-0'>
            © {new Date().getFullYear()} RoyalStay Hotels. All rights reserved.
          </div>
          <div className='col-12 col-md-6 text-center text-md-end'>
            Powered by <strong className='text-primary'>Razorpay</strong>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
