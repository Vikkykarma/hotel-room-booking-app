import React, { useEffect, useState } from 'react';
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaInfoCircle,
  FaCrown,
} from 'react-icons/fa';

let externalTrigger = null;

export const showAlert = (message, type = 'auto', title = '') => {
  if (externalTrigger) {
    externalTrigger({ message: String(message), type, title });
  }
};

const detectAlertType = (msg, explicitType) => {
  if (explicitType && explicitType !== 'auto') return explicitType;
  const lower = msg.toLowerCase();
  if (
    lower.includes('success') ||
    lower.includes('verified') ||
    lower.includes('booked') ||
    lower.includes('updated') ||
    lower.includes('added') ||
    lower.includes('recorded')
  ) {
    return 'success';
  }
  if (
    lower.includes('fail') ||
    lower.includes('error') ||
    lower.includes('invalid') ||
    lower.includes('cannot') ||
    lower.includes('rejected')
  ) {
    return 'error';
  }
  if (
    lower.includes('capacity') ||
    lower.includes('please') ||
    lower.includes('select') ||
    lower.includes('kripya') ||
    lower.includes('warning') ||
    lower.includes('due')
  ) {
    return 'warning';
  }
  return 'info';
};

const CustomAlert = () => {
  const [alertState, setAlertState] = useState(null);
  const [isDark, setIsDark] = useState(
    () =>
      document.documentElement.getAttribute('data-theme') === 'dark' ||
      localStorage.getItem('hotel-theme') === 'dark'
  );

  useEffect(() => {
    const syncTheme = () => {
      const dark =
        document.documentElement.getAttribute('data-theme') === 'dark' ||
        localStorage.getItem('hotel-theme') === 'dark';
      setIsDark(dark);
    };

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    window.addEventListener('storage', syncTheme);

    externalTrigger = ({ message, type, title }) => {
      syncTheme();
      const resolvedType = detectAlertType(message, type);
      setAlertState({ message, type: resolvedType, title });
    };

    const originalAlert = window.alert;
    window.alert = (msg) => {
      showAlert(msg, 'auto');
    };

    return () => {
      observer.disconnect();
      window.removeEventListener('storage', syncTheme);
      window.alert = originalAlert;
      externalTrigger = null;
    };
  }, []);

  useEffect(() => {
    if (!alertState) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        setAlertState(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [alertState]);

  if (!alertState) return null;

  const configMap = {
    success: {
      icon: <FaCheckCircle size={28} />,
      accent: '#16a34a',
      badgeBg: isDark ? 'rgba(22, 163, 74, 0.18)' : 'rgba(22, 163, 74, 0.12)',
      defaultTitle: 'Success',
    },
    error: {
      icon: <FaTimesCircle size={28} />,
      accent: '#dc2626',
      badgeBg: isDark ? 'rgba(220, 38, 38, 0.18)' : 'rgba(220, 38, 38, 0.12)',
      defaultTitle: 'Action Failed',
    },
    warning: {
      icon: <FaExclamationTriangle size={28} />,
      accent: '#d97706',
      badgeBg: isDark ? 'rgba(217, 119, 6, 0.2)' : 'rgba(245, 158, 11, 0.15)',
      defaultTitle: 'Attention Required',
    },
    info: {
      icon: <FaInfoCircle size={28} />,
      accent: '#0d6efd',
      badgeBg: isDark ? 'rgba(13, 110, 253, 0.2)' : 'rgba(13, 110, 253, 0.12)',
      defaultTitle: 'RoyalStay Notice',
    },
  };

  const current = configMap[alertState.type] || configMap.info;

  return (
    <div
      className='position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3'
      style={{
        backgroundColor: isDark
          ? 'rgba(5, 8, 17, 0.78)'
          : 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        zIndex: 9999,
      }}
      onClick={() => setAlertState(null)}
    >
      <div
        className='rounded-4 p-4 text-center shadow-lg position-relative'
        style={{
          maxWidth: '420px',
          width: '100%',
          background: isDark
            ? 'linear-gradient(145deg, #161d2e 0%, #0d121f 100%)'
            : 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
          color: isDark ? '#f8fafc' : '#1a202c',
          border: isDark
            ? '1px solid rgba(247, 215, 116, 0.35)'
            : '1px solid rgba(13, 110, 253, 0.18)',
          boxShadow: isDark
            ? '0 20px 45px rgba(0, 0, 0, 0.7)'
            : '0 20px 45px rgba(15, 23, 42, 0.18)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Brand Pill */}
        <div className='d-flex justify-content-center mb-3'>
          <span
            className='badge rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1 fw-bold'
            style={{
              backgroundColor: isDark
                ? 'rgba(247, 215, 116, 0.14)'
                : 'rgba(13, 110, 253, 0.08)',
              color: isDark ? '#f7d774' : '#0d6efd',
              fontSize: '0.7rem',
              letterSpacing: '0.8px',
            }}
          >
            <FaCrown /> ROYALSTAY
          </span>
        </div>

        {/* Status Icon */}
        <div
          className='mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center'
          style={{
            width: '60px',
            height: '60px',
            backgroundColor: current.badgeBg,
            color: current.accent,
          }}
        >
          {current.icon}
        </div>

        {/* Title */}
        <h5
          className='fw-bold mb-2'
          style={{ color: isDark ? '#ffffff' : '#0f172a' }}
        >
          {alertState.title || current.defaultTitle}
        </h5>

        {/* Message */}
        <p
          className='small mb-4 px-2'
          style={{
            color: isDark ? '#cbd5e1' : '#475569',
            lineHeight: '1.6',
          }}
        >
          {alertState.message}
        </p>

        {/* Action Button */}
        <button
          type='button'
          onClick={() => setAlertState(null)}
          className='btn w-100 py-2 rounded-pill fw-bold'
          style={{
            background: isDark
              ? 'linear-gradient(135deg, #d4af37 0%, #f7d774 100%)'
              : 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)',
            color: isDark ? '#090b10' : '#ffffff',
            border: 'none',
            boxShadow: isDark
              ? '0 4px 16px rgba(212, 175, 55, 0.35)'
              : '0 4px 14px rgba(13, 110, 253, 0.3)',
          }}
        >
          OK, Got It
        </button>
      </div>
    </div>
  );
};

export default CustomAlert;
