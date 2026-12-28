import React, { useState, useEffect } from 'react';

const ThemeToggle = () => {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('hotel-theme') || 'light'
  );
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.toggle('dark-theme', theme === 'dark');
    localStorage.setItem('hotel-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const isDark = theme === 'dark';

  const buttonStyle = {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '4px 14px 4px 5px',
    borderRadius: '50px',
    cursor: 'pointer',
    fontSize: '0.78rem',
    fontWeight: '700',
    letterSpacing: '0.6px',
    textTransform: 'uppercase',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
    outline: 'none',
    background: isDark
      ? 'linear-gradient(135deg, #161d2e 0%, #090b10 100%)'
      : 'linear-gradient(135deg, #ffffff 0%, #f5efe6 100%)',
    border: isHovered
      ? '1px solid #f7d774'
      : isDark
        ? '1px solid rgba(247, 215, 116, 0.45)'
        : '1px solid rgba(212, 175, 55, 0.45)',
    color: isDark ? '#f7d774' : '#1e1b18',
    boxShadow: isHovered
      ? '0 6px 20px rgba(212, 175, 55, 0.35)'
      : isDark
        ? '0 4px 18px rgba(0, 0, 0, 0.55), 0 0 12px rgba(247, 215, 116, 0.15)'
        : '0 4px 14px rgba(212, 175, 55, 0.18)',
    transform: isHovered ? 'translateY(-1px)' : 'translateY(0)',
  };

  const thumbStyle = {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background:
      'linear-gradient(135deg, #d4af37 0%, #fde047 50%, #b48a1e 100%)',
    boxShadow: '0 2px 8px rgba(212, 175, 55, 0.45)',
    transition: 'transform 0.35s ease',
    transform: isHovered
      ? 'rotate(25deg) scale(1.06)'
      : 'rotate(0deg) scale(1)',
  };

  const labelStyle = {
    lineHeight: 1,
    userSelect: 'none',
  };

  return (
    <button
      type='button'
      onClick={toggleTheme}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={buttonStyle}
      aria-label='Toggle Dark/Light Mode'
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {/* Glowing Metallic Gold Circle with Sun / Moon Icon */}
      <span style={thumbStyle}>
        {isDark ? (
          <svg
            width='15'
            height='15'
            viewBox='0 0 24 24'
            fill='#090b10'
            stroke='#090b10'
            strokeWidth='2.2'
          >
            <circle cx='12' cy='12' r='5'></circle>
            <line x1='12' y1='1' x2='12' y2='3'></line>
            <line x1='12' y1='21' x2='12' y2='23'></line>
            <line x1='4.22' y1='4.22' x2='5.64' y2='5.64'></line>
            <line x1='18.36' y1='18.36' x2='19.78' y2='19.78'></line>
            <line x1='1' y1='12' x2='3' y2='12'></line>
            <line x1='21' y1='12' x2='23' y2='12'></line>
            <line x1='4.22' y1='19.78' x2='5.64' y2='18.36'></line>
            <line x1='18.36' y1='5.64' x2='19.78' y2='4.22'></line>
          </svg>
        ) : (
          <svg
            width='15'
            height='15'
            viewBox='0 0 24 24'
            fill='#090b10'
            stroke='#090b10'
            strokeWidth='2'
          >
            <path d='M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z'></path>
          </svg>
        )}
      </span>

      {/* Mode Label */}
      <span style={labelStyle}>{isDark ? 'Dark' : 'Light'}</span>
    </button>
  );
};

export default ThemeToggle;
