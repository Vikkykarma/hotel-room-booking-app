import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const AdminNotificationAndMessages = () => {
  const [notifForm, setNotifForm] = useState({
    title: '',
    body: '',
    imageUrl: '',
  });
  const [sendingNotif, setSendingNotif] = useState(false);

  const [contacts, setContacts] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(true);

  const fetchContacts = async () => {
    try {
      setLoadingContacts(true);
      const res = await api.get('/admin/contacts');
      setContacts(res.data?.contacts || []);
    } catch (err) {
      console.error('Error fetching contacts:', err);
    } finally {
      setLoadingContacts(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleSendNotification = async (e) => {
    e.preventDefault();
    setSendingNotif(true);
    try {
      const res = await api.post('/admin/send-notification', notifForm);
      alert(res.data?.message || 'Notification sent to all registered users!');
      setNotifForm({ title: '', body: '', imageUrl: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send notification.');
    } finally {
      setSendingNotif(false);
    }
  };

  const handleDeleteContact = async (id) => {
    if (!window.confirm('Delete this user message?')) return;
    try {
      await api.delete(`/admin/contacts/${id}`);
      setContacts((prev) => prev.filter((c) => c._id !== id));
    } catch {
      alert('Failed to delete message');
    }
  };

  return (
    <div className='row g-4'>
      {/* Left: Send Broadcast Push Notification */}
      <div className='col-lg-5'>
        <div className='card rounded-4 border-0 shadow-sm p-4 bg-white'>
          <h5 className='fw-bold mb-1'>🔔 Send Offer / Alert Notification</h5>
          <p className='text-muted small mb-3'>
            Sabhi registered users ko unke phone/browser par push notification
            bhejein.
          </p>

          <form onSubmit={handleSendNotification}>
            <div className='mb-3'>
              <label className='form-label small fw-bold'>
                Notification Title *
              </label>
              <input
                type='text'
                className='form-control'
                placeholder='e.g. 🎉 Flat 30% Off on Weekend Suites!'
                value={notifForm.title}
                onChange={(e) =>
                  setNotifForm({ ...notifForm, title: e.target.value })
                }
                required
              />
            </div>

            <div className='mb-3'>
              <label className='form-label small fw-bold'>
                Message Description *
              </label>
              <textarea
                rows='3'
                className='form-control'
                placeholder='e.g. Book any Deluxe Suite this weekend and get complimentary breakfast!'
                value={notifForm.body}
                onChange={(e) =>
                  setNotifForm({ ...notifForm, body: e.target.value })
                }
                required
              />
            </div>

            <div className='mb-3'>
              <label className='form-label small fw-bold'>
                Banner Image URL (Optional)
              </label>
              <input
                type='url'
                className='form-control'
                placeholder='https://example.com'
                value={notifForm.imageUrl}
                onChange={(e) =>
                  setNotifForm({ ...notifForm, imageUrl: e.target.value })
                }
              />
            </div>

            <button
              type='submit'
              disabled={sendingNotif}
              className='btn btn-brand-blue w-100 rounded-pill py-2 fw-semibold'
            >
              {sendingNotif
                ? 'Sending to Users...'
                : '🚀 Send Notification to All Users'}
            </button>
          </form>
        </div>
      </div>

      {/* Right: User Contact Messages */}
      <div className='col-lg-7'>
        <div className='card rounded-4 border-0 shadow-sm p-4 bg-white'>
          <div className='d-flex justify-content-between align-items-center mb-3'>
            <div>
              <h5 className='fw-bold mb-0'>
                💬 User Contact Queries ({contacts.length})
              </h5>
              <small className='text-muted'>
                Footer "Contact Us" form se aaye hue messages
              </small>
            </div>
            <button
              type='button'
              onClick={fetchContacts}
              className='btn btn-sm btn-outline-primary rounded-pill px-3'
            >
              ↻ Refresh
            </button>
          </div>

          {loadingContacts ? (
            <div className='text-center py-4'>
              <div className='spinner-border text-primary'></div>
            </div>
          ) : contacts.length === 0 ? (
            <p className='text-muted small text-center py-4 mb-0'>
              Abhi tak koi user message nahi aaya hai.
            </p>
          ) : (
            <div className='d-flex flex-column gap-3'>
              {contacts.map((item) => (
                <div
                  key={item._id}
                  className='p-3 rounded-4 border bg-light d-flex justify-content-between align-items-start gap-3'
                >
                  <div>
                    <div className='d-flex flex-wrap align-items-center gap-2 mb-1'>
                      <span className='badge bg-primary bg-opacity-10 text-primary'>
                        📧 {item.email}
                      </span>
                      <span className='badge bg-success bg-opacity-10 text-success'>
                        📱 {item.mobile}
                      </span>
                      <small className='text-muted'>
                        {new Date(item.createdAt).toLocaleString('en-IN')}
                      </small>
                    </div>
                    <p className='mb-0 text-dark fw-medium small mt-2'>
                      <strong>Question:</strong> {item.question}
                    </p>
                  </div>

                  <button
                    type='button'
                    onClick={() => handleDeleteContact(item._id)}
                    className='btn btn-sm btn-outline-danger rounded-pill flex-shrink-0'
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminNotificationAndMessages;
