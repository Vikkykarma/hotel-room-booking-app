import React, { useState } from 'react';

const RoomDescription = ({ room, maxLength = 130 }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Agar database mein room.description hai toh woh use karein, warna room ke details se luxury description banayein
  const fullText =
    room?.description ||
    `Experience refined elegance in our ${room?.roomtype || 'Luxury Suite'} located on Floor ${room?.floor || 1}. Designed for up to ${room?.capacity || 2} guests, this spacious retreat features plush bedding, ambient lighting, modern en-suite bath facilities, high-speed Wi-Fi, climate control AC, and round-the-clock room service for a truly relaxing stay.`;

  const isLongText = fullText.length > maxLength;

  const displayedText =
    isExpanded || !isLongText
      ? fullText
      : `${fullText.slice(0, maxLength).trim()}...`;

  return (
    <div className='my-2'>
      <h6 className='fw-bold text-dark small text-uppercase mb-1'>
        About This Room
      </h6>
      <p
        className='text-muted small mb-1'
        style={{ lineHeight: '1.6', transition: 'all 0.25s ease' }}
      >
        {displayedText}
      </p>

      {isLongText && (
        <button
          type='button'
          onClick={(e) => {
            e.stopPropagation(); // Card click trigger hone se rokne ke liye
            setIsExpanded((prev) => !prev);
          }}
          className='btn btn-link p-0 text-warning fw-semibold small text-decoration-none d-inline-flex align-items-center gap-1'
        >
          <span>{isExpanded ? 'Read Less' : 'Read More'}</span>
          <i
            className={`bi ${isExpanded ? 'bi-chevron-up' : 'bi-chevron-down'}`}
          ></i>
        </button>
      )}
    </div>
  );
};

export default RoomDescription;
