import React from 'react';

const AboutUsSection = () => {
  return (
    <section id='about-us' className='py-0'>
      <div className='container'>
        <div className='row align-items-center g-4 mb-0'>
          <div className='col-lg-6'>
            <span className='badge bg-primary bg-opacity-10 text-primary mb-2 px-3 py-2 rounded-pill'>
              About RoyalStay
            </span>
            <h2 className='display-6 fw-bold mb-3'>
              Redefining Hospitality — Stay, Dine & Ride in One Place
            </h2>
            <p className='text-muted mb-3'>
              We bring comfort, convenience, and warm hospitality together under
              one roof. Whether you are planning a relaxing getaway, a quick
              business trip, or a family vacation, our platform takes care of
              every step of your journey.
            </p>
            <p className='text-muted mb-3'>
              From reserving your ideal room to ordering hot meals and booking
              reliable local transport, everything is just a few clicks away.
            </p>

            <div className='row g-3 text-center'>
              <div className='col-4'>
                <div className='p-3 bg-white rounded-4 clean-card'>
                  <h4 className='fw-bold text-primary mb-0'>500+</h4>
                  <small className='text-muted'>Happy Guests</small>
                </div>
              </div>
              <div className='col-4'>
                <div className='p-3 bg-white rounded-4 clean-card'>
                  <h4 className='fw-bold text-primary mb-0'>24/7</h4>
                  <small className='text-muted'>Room & Cab Service</small>
                </div>
              </div>
              <div className='col-4'>
                <div className='p-3 bg-white rounded-4 clean-card'>
                  <h4 className='fw-bold text-primary mb-0'>4.9★</h4>
                  <small className='text-muted'>Guest Rating</small>
                </div>
              </div>
            </div>
          </div>

          <div className='col-lg-6'>
            <div className='card border-0 shadow rounded-4 overflow-hidden'>
              <img
                src='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSMdKmPfBbl6GtJHl9gnFuY2cLhDS9JC9ZnJUGg-cHKg&s=10'
                alt='Luxury Hospitality Experience'
                className='img-fluid w-100'
                style={{ height: '350px', objectFit: 'cover' }}
              />
              <div className='card-body bg-brand-navy text-white p-3 p-md-4'>
                <div className='d-flex justify-content-between align-items-center'>
                  <div>
                    <h5 className='fw-bold mb-1'>
                      All-in-One Guest Experience
                    </h5>
                    <p className='small text-white-50 mb-0'>
                      Seamless bookings, curated dining, and trusted rides.
                    </p>
                  </div>
                  <span className='badge bg-primary text-white fw-semibold px-3 py-2 rounded-pill'>
                    Trusted Service
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUsSection;
