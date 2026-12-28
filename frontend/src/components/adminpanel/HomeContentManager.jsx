import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const defaultHeroState = {
  videoUrl: '',
  title: '',
  subtitle: '',
  defaultGuests: 2,
  minGuests: 1,
  maxGuests: 10,
};

const HomeContentManager = () => {
  const navigate = useNavigate();
  const [section, setSection] = useState('hero');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [content, setContent] = useState({
    hero: defaultHeroState,
    deals: [],
    videos: [],
    places: [],
    reviews: [],
  });

  const [newDeal, setNewDeal] = useState({
    title: '',
    subtitle: '',
    image: '',
    gradient: 'linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)',
  });
  const [newVideo, setNewVideo] = useState({
    title: '',
    subtitle: '',
    src: '',
  });
  const [newPlace, setNewPlace] = useState({
    name: '',
    distance: '',
    category: '',
    description: '',
    image: '',
  });
  const [newReview, setNewReview] = useState({
    name: '',
    location: '',
    rating: 5,
    stayType: '',
    comment: '',
  });

  useEffect(() => {
    fetchHomepageContent();
  }, []);

  const fetchHomepageContent = async () => {
    try {
      const res = await api.get('/homepage/content');
      if (res.data) {
        setContent((prev) => ({
          ...prev,
          ...res.data,
          hero: { ...defaultHeroState, ...(res.data.hero || {}) },
        }));
        localStorage.setItem(
          'royalstay_home_content',
          JSON.stringify(res.data)
        );
      }
    } catch (err) {
      const saved = localStorage.getItem('royalstay_home_content');
      if (saved) {
        const parsed = JSON.parse(saved);
        setContent((prev) => ({
          ...prev,
          ...parsed,
          hero: { ...defaultHeroState, ...(parsed.hero || {}) },
        }));
      }
    }
  };

  const handleFileUpload = async (file, onSuccess) => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/homepage/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onSuccess(res.data.url);
    } catch (err) {
      alert('File upload failed! Check backend /homepage/upload route.');
    } finally {
      setUploading(false);
    }
  };

  const saveChanges = async (updatedContent) => {
    setLoading(true);
    setContent(updatedContent);
    localStorage.setItem(
      'royalstay_home_content',
      JSON.stringify(updatedContent)
    );
    try {
      await api.put('/homepage/content', updatedContent);
    } catch (err) {
      console.error('Failed to sync with DB:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveHero = async (e) => {
    e.preventDefault();
    const minG = Math.max(1, Number(content.hero?.minGuests || 1));
    const maxG = Math.max(minG, Number(content.hero?.maxGuests || 10));
    const defG = Math.min(
      maxG,
      Math.max(minG, Number(content.hero?.defaultGuests || 2))
    );

    const sanitizedContent = {
      ...content,
      hero: {
        ...content.hero,
        minGuests: minG,
        maxGuests: maxG,
        defaultGuests: defG,
      },
    };

    await saveChanges(sanitizedContent);
    alert('Hero & Guest Selection settings updated successfully!');
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    const id = Date.now();
    let updated = { ...content };

    if (section === 'deals') {
      updated.deals = [...updated.deals, { id, ...newDeal }];
      setNewDeal({
        title: '',
        subtitle: '',
        image: '',
        gradient: 'linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)',
      });
    } else if (section === 'videos') {
      updated.videos = [...updated.videos, { id, ...newVideo }];
      setNewVideo({ title: '', subtitle: '', src: '' });
    } else if (section === 'places') {
      updated.places = [...updated.places, { id, ...newPlace }];
      setNewPlace({
        name: '',
        distance: '',
        category: '',
        description: '',
        image: '',
      });
    } else if (section === 'reviews') {
      updated.reviews = [...updated.reviews, { id, ...newReview }];
      setNewReview({
        name: '',
        location: '',
        rating: 5,
        stayType: '',
        comment: '',
      });
    }

    saveChanges(updated);
  };

  const handleDelete = (key, id) => {
    const updated = {
      ...content,
      [key]: content[key].filter((item) => item.id !== id),
    };
    saveChanges(updated);
  };

  return (
    <div className='container py-4'>
      <div className='card rounded-4 border-0 shadow-sm p-4'>
        <div className='d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2 border-bottom pb-3'>
          <div>
            <h4 className='fw-bold mb-1'>🎨 Homepage Content Manager</h4>
            <p className='text-muted small mb-0'>
              Control Hero Video, Guest Selection Limits, Deals, Videos, Places
              & Reviews
            </p>
          </div>
          <div className='d-flex gap-2'>
            <button
              type='button'
              onClick={() => navigate('/')}
              className='btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold'
            >
              👁️ Preview Homepage
            </button>
            <button
              type='button'
              onClick={() => navigate('/admin')}
              className='btn btn-dark btn-sm rounded-pill px-3 fw-semibold'
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>

        <div className='d-flex gap-2 mb-4 flex-wrap'>
          {[
            { key: 'hero', label: '🎬 Hero & Guest Settings' },
            { key: 'deals', label: '🏷️ Exclusive Deals' },
            { key: 'videos', label: '🎥 Showcase Videos' },
            { key: 'places', label: '📍 Nearby Places' },
            { key: 'reviews', label: '⭐ Guest Reviews' },
          ].map((tab) => (
            <button
              key={tab.key}
              type='button'
              onClick={() => setSection(tab.key)}
              className={`btn btn-sm rounded-pill px-4 py-2 fw-semibold ${
                section === tab.key ? 'btn-primary' : 'btn-light border'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {section === 'hero' ? (
          <form
            onSubmit={handleSaveHero}
            className='p-4 rounded-4 bg-light border'
          >
            <h6 className='fw-bold mb-3'>
              Hero Background & Landing Page Guest Selection Control
            </h6>
            <div className='row g-3'>
              <div className='col-md-12'>
                <label className='form-label small fw-semibold'>
                  Choose Video File (.mp4)
                </label>
                <input
                  type='file'
                  accept='video/*'
                  className='form-control'
                  disabled={uploading}
                  onChange={(e) =>
                    handleFileUpload(e.target.files[0], (url) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, videoUrl: url },
                      })
                    )
                  }
                />
                {uploading && (
                  <small className='text-primary fw-semibold d-block mt-1'>
                    ⏳ Uploading video file, please wait...
                  </small>
                )}
                {content.hero?.videoUrl && (
                  <video
                    src={content.hero.videoUrl}
                    controls
                    className='mt-2 rounded-3 border'
                    style={{ maxHeight: '150px' }}
                  />
                )}
              </div>

              <div className='col-md-6'>
                <label className='form-label small fw-semibold'>
                  Hero Heading (Optional)
                </label>
                <input
                  type='text'
                  className='form-control'
                  placeholder='Default: Explore RoyalStay'
                  value={content.hero?.title || ''}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, title: e.target.value },
                    })
                  }
                />
              </div>

              <div className='col-md-6'>
                <label className='form-label small fw-semibold'>
                  Hero Subtitle (Optional)
                </label>
                <input
                  type='text'
                  className='form-control'
                  placeholder='Default: in your way!'
                  value={content.hero?.subtitle || ''}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, subtitle: e.target.value },
                    })
                  }
                />
              </div>

              {/* Guest Selection Control Section */}
              <div className='col-12 mt-4'>
                <div className='p-3 rounded-4 bg-white border'>
                  <h6 className='fw-bold text-primary small mb-1'>
                    👥 Landing Page Guest Selection Limits
                  </h6>
                  <p className='text-muted small mb-3'>
                    Set the default, minimum, and maximum guests users can
                    select on the homepage search bar.
                  </p>
                  <div className='row g-3'>
                    <div className='col-md-4'>
                      <label className='form-label small fw-bold'>
                        Minimum Guests *
                      </label>
                      <input
                        type='number'
                        min={1}
                        max={50}
                        className='form-control'
                        value={content.hero?.minGuests ?? 1}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            hero: {
                              ...content.hero,
                              minGuests: Number(e.target.value),
                            },
                          })
                        }
                        required
                      />
                    </div>

                    <div className='col-md-4'>
                      <label className='form-label small fw-bold'>
                        Default Guests *
                      </label>
                      <input
                        type='number'
                        min={1}
                        max={50}
                        className='form-control'
                        value={content.hero?.defaultGuests ?? 2}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            hero: {
                              ...content.hero,
                              defaultGuests: Number(e.target.value),
                            },
                          })
                        }
                        required
                      />
                    </div>

                    <div className='col-md-4'>
                      <label className='form-label small fw-bold'>
                        Maximum Guests Limit *
                      </label>
                      <input
                        type='number'
                        min={1}
                        max={100}
                        className='form-control'
                        value={content.hero?.maxGuests ?? 10}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            hero: {
                              ...content.hero,
                              maxGuests: Number(e.target.value),
                            },
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className='mt-3 d-flex gap-2'>
              <button
                type='submit'
                disabled={uploading || loading}
                className='btn btn-primary rounded-pill px-4 fw-semibold'
              >
                {loading ? 'Saving...' : 'Save Hero & Guest Settings'}
              </button>
              <button
                type='button'
                className='btn btn-outline-danger rounded-pill px-3'
                onClick={() =>
                  saveChanges({
                    ...content,
                    hero: defaultHeroState,
                  })
                }
              >
                Reset Default
              </button>
            </div>
          </form>
        ) : (
          <>
            <form
              onSubmit={handleAddItem}
              className='p-3 rounded-4 bg-light border mb-4'
            >
              <h6 className='fw-bold mb-3 text-capitalize'>
                Add New {section}
              </h6>

              {section === 'deals' && (
                <div className='row g-3'>
                  <div className='col-md-4'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Deal Title'
                      value={newDeal.title}
                      onChange={(e) =>
                        setNewDeal({ ...newDeal, title: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-4'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Subtitle'
                      value={newDeal.subtitle}
                      onChange={(e) =>
                        setNewDeal({ ...newDeal, subtitle: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-4'>
                    <input
                      type='file'
                      accept='image/*'
                      className='form-control'
                      disabled={uploading}
                      onChange={(e) =>
                        handleFileUpload(e.target.files[0], (url) =>
                          setNewDeal({ ...newDeal, image: url })
                        )
                      }
                      required={!newDeal.image}
                    />
                  </div>
                </div>
              )}

              {section === 'videos' && (
                <div className='row g-3'>
                  <div className='col-md-4'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Video Title'
                      value={newVideo.title}
                      onChange={(e) =>
                        setNewVideo({ ...newVideo, title: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-4'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Video Subtitle'
                      value={newVideo.subtitle}
                      onChange={(e) =>
                        setNewVideo({ ...newVideo, subtitle: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-4'>
                    <input
                      type='file'
                      accept='video/*'
                      className='form-control'
                      disabled={uploading}
                      onChange={(e) =>
                        handleFileUpload(e.target.files[0], (url) =>
                          setNewVideo({ ...newVideo, src: url })
                        )
                      }
                      required={!newVideo.src}
                    />
                  </div>
                </div>
              )}

              {section === 'places' && (
                <div className='row g-3'>
                  <div className='col-md-3'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Place Name'
                      value={newPlace.name}
                      onChange={(e) =>
                        setNewPlace({ ...newPlace, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-2'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Distance (3.5 km)'
                      value={newPlace.distance}
                      onChange={(e) =>
                        setNewPlace({ ...newPlace, distance: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-3'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Category'
                      value={newPlace.category}
                      onChange={(e) =>
                        setNewPlace({ ...newPlace, category: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-4'>
                    <input
                      type='file'
                      accept='image/*'
                      className='form-control'
                      disabled={uploading}
                      onChange={(e) =>
                        handleFileUpload(e.target.files[0], (url) =>
                          setNewPlace({ ...newPlace, image: url })
                        )
                      }
                      required={!newPlace.image}
                    />
                  </div>
                  <div className='col-12'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Short Description'
                      value={newPlace.description}
                      onChange={(e) =>
                        setNewPlace({
                          ...newPlace,
                          description: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
              )}

              {section === 'reviews' && (
                <div className='row g-3'>
                  <div className='col-md-3'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Guest Name'
                      value={newReview.name}
                      onChange={(e) =>
                        setNewReview({ ...newReview, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-3'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='City'
                      value={newReview.location}
                      onChange={(e) =>
                        setNewReview({ ...newReview, location: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-3'>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='Stay Type'
                      value={newReview.stayType}
                      onChange={(e) =>
                        setNewReview({ ...newReview, stayType: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className='col-md-3'>
                    <select
                      className='form-select'
                      value={newReview.rating}
                      onChange={(e) =>
                        setNewReview({
                          ...newReview,
                          rating: Number(e.target.value),
                        })
                      }
                    >
                      <option value={5}>5 Stars</option>
                      <option value={4}>4 Stars</option>
                      <option value={3}>3 Stars</option>
                    </select>
                  </div>
                  <div className='col-12'>
                    <textarea
                      className='form-control'
                      rows='2'
                      placeholder='Guest Review Comment...'
                      value={newReview.comment}
                      onChange={(e) =>
                        setNewReview({ ...newReview, comment: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
              )}

              <button
                type='submit'
                disabled={uploading || loading}
                className='btn btn-primary rounded-pill px-4 mt-3 fw-semibold'
              >
                {uploading ? '⏳ Uploading File...' : '+ Add to Homepage'}
              </button>
            </form>

            <div className='row g-3'>
              {content[section]?.map((item) => (
                <div className='col-md-6' key={item.id}>
                  <div className='p-3 border rounded-4 d-flex justify-content-between align-items-start bg-white'>
                    <div>
                      <h6 className='fw-bold mb-1'>
                        {item.title || item.name}
                      </h6>
                      <p className='text-muted small mb-0'>
                        {item.subtitle || item.description || item.comment}
                      </p>
                    </div>
                    <button
                      type='button'
                      onClick={() => handleDelete(section, item.id)}
                      className='btn btn-sm btn-outline-danger rounded-pill ms-2'
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {content[section]?.length === 0 && (
                <p className='text-muted small text-center my-3'>
                  No custom items added yet. Default items are showing on
                  Homepage.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HomeContentManager;
