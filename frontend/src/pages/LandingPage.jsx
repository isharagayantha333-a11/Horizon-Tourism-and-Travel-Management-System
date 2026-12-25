import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Star, MessageSquare, Quote, User, ShieldCheck, Globe, CreditCard, Headset, ArrowRight, MapPin, Play, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DestinationsMapSection from '../components/DestinationsMapSection';
import AOS from 'aos';
import 'aos/dist/aos.css';

const LandingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [residences, setResidences] = useState([]);
  const [allFeedbacks, setAllFeedbacks] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [newFeedback, setNewFeedback] = useState({ rating: 5, comment: '', residence: null });
  const [reels, setReels] = useState([]);

  useEffect(() => {
    AOS.init({ duration: 800, once: true, offset: 50 });
    fetchResidences();
    fetchAllFeedback();
    fetchReels();
  }, []);

  const fetchResidences = async () => {
    try {
      const res = await axios.get('/api/residences');
      setResidences(res.data.data);
    } catch (err) {
      console.error('Error fetching residences:', err);
    }
  };

  const fetchAllFeedback = async () => {
    try {
      const res = await axios.get('/api/feedback');
      setAllFeedbacks(res.data.data);
      const generalFeedbacks = res.data.data.filter(f => !f.residence);
      setFeedbacks(generalFeedbacks.slice(0, 6));
    } catch (err) {
      console.error('Error fetching feedback:', err);
    }
  };

  const fetchReels = async () => {
    try {
      const res = await axios.get('/api/reels');
      setReels(res.data.data);
    } catch (err) {
      console.error('Error fetching reels:', err);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      localStorage.setItem('pendingFeedback', JSON.stringify(newFeedback));
      alert('Please login to submit your review!');
      navigate('/login');
      return;
    }
    if (user.role !== 'Customer') {
      alert('Only customers can leave reviews.');
      return;
    }

    try {
      await axios.post('/api/feedback', newFeedback);
      alert('Thank you for your feedback! 💖');
      setNewFeedback({ rating: 5, comment: '', residence: null });
      fetchAllFeedback();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit feedback');
    }
  };

  const getAverageRating = (residenceId, residenceName) => {
    if (!allFeedbacks || !Array.isArray(allFeedbacks) || allFeedbacks.length === 0) return 0;
    const ridStr = residenceId?.toString();
    const rNameLower = residenceName?.toLowerCase().trim();
    const propertyFeedbacks = allFeedbacks.filter(f => {
      if (!f.residence) return false;
      const fRid = (typeof f.residence === 'object') ? f.residence._id : f.residence;
      if (fRid && fRid.toString() === ridStr) return true;
      const fName = (typeof f.residence === 'object') ? f.residence.name : null;
      if (fName && rNameLower && fName.toLowerCase().trim() === rNameLower) return true;
      return false;
    });
    if (propertyFeedbacks.length === 0) return 0;
    const sum = propertyFeedbacks.reduce((acc, f) => acc + f.rating, 0);
    return parseFloat((sum / propertyFeedbacks.length).toFixed(1));
  };

  return (
    <div className="landing-layout">
      {/* BACKGROUND BLOBS */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      
      {/* HERO SECTION */}
      <section className="hero-ultra">
        <div className="hero-ultra-bg"></div>
        <div className="hero-ultra-content" data-aos="zoom-out-up">
          <div className="hero-badge">
            <Compass size={18} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '6px' }} />
            Welcome to Paradise
          </div>
          <h1 className="hero-title">
            Discover The <br/>
            <span className="text-gradient-vibrant">Magic of Sri Lanka</span>
          </h1>
          <p className="hero-subtitle">
            Unforgettable adventures, premium stays, and local experiences wrapped in world-class hospitality. Let's make memories! 🌴🌊
          </p>
          <div className="hero-actions">
            <button className="btn-ultra-primary" onClick={() => navigate('/login')}>
              Start Exploring 🚀
            </button>
            <button className="btn-ultra-secondary" onClick={() => { window.scrollTo(0, 0); navigate('/accommodations'); }}>
              View Stays 🏨
            </button>
          </div>
        </div>
      </section>

      {/* DESTINATIONS SECTION */}
      <section className="section-ultra bg-soft-blue">
        <div className="container-ultra">
          <div className="section-head-center" data-aos="fade-up">
            <h2>🔥 Trending Destinations</h2>
            <p>Where everyone wants to go right now!</p>
          </div>
          
          <div className="destinations-grid-modern">
            <div className="dest-card-new" data-aos="fade-up" data-aos-delay="100">
              <img src="https://t4.ftcdn.net/jpg/02/26/76/09/360_F_226760954_HnzqHSCZSfd6ml7i3NfcagAxzIlU6uiD.jpg" alt="Colombo" />
              <div className="dest-card-new-info">
                <h3>🏙️ Colombo</h3>
                <p>The vibrant heart of the island.</p>
                <button onClick={() => { window.scrollTo(0, 0); navigate('/accommodations'); }}>Explore <ArrowRight size={16}/></button>
              </div>
            </div>
            
            <div className="dest-card-new" data-aos="fade-up" data-aos-delay="200">
              <img src="https://t3.ftcdn.net/jpg/02/27/14/38/240_F_227143827_EXLC46IAzD7y5V97vbg7FbFIjMm6quuv.jpg" alt="Kandy" />
              <div className="dest-card-new-info">
                <h3>🛕 Kandy</h3>
                <p>Sacred hills and rich history.</p>
                <button onClick={() => { window.scrollTo(0, 0); navigate('/accommodations'); }}>Explore <ArrowRight size={16}/></button>
              </div>
            </div>
            
            <div className="dest-card-new" data-aos="fade-up" data-aos-delay="300">
              <img src="https://images.squarespace-cdn.com/content/v1/5a3bb03b4c326d76de73ddaa/9732566d-6b33-4a1a-ba0c-1b73ed8848a4/The+Common+Wanderer-9888.jpg" alt="Ella" />
              <div className="dest-card-new-info">
                <h3>⛰️ Ella</h3>
                <p>Breathtaking mountain paradise.</p>
                <button onClick={() => { window.scrollTo(0, 0); navigate('/accommodations'); }}>Explore <ArrowRight size={16}/></button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION - REDESIGNED */}
      <section className="section-ultra">
        <div className="container-ultra">
          <div className="section-head-center" data-aos="fade-up">
            <h2>💡 Everything You Need</h2>
            <p>Seamless travel experiences crafted just for you.</p>
          </div>
          
          <div className="services-bento-grid">
            <div className="bento-box bg-gradient-1" data-aos="zoom-in" onClick={() => navigate('/accommodations')}>
              <div className="bento-icon">🏨</div>
              <h3>Accommodations</h3>
              <p>Top-rated hotels & cozy homestays with premium vibes.</p>
            </div>
            
            <div className="bento-box bg-gradient-2" data-aos="zoom-in" data-aos-delay="100" onClick={() => navigate('/vehicles')}>
              <div className="bento-icon">🚘</div>
              <h3>Transport</h3>
              <p>Reliable vehicles and super experienced drivers.</p>
            </div>
            
            <div className="bento-box bg-gradient-3" data-aos="zoom-in" data-aos-delay="200" onClick={() => navigate('/tourguides')}>
              <div className="bento-icon">🗺️</div>
              <h3>Tour Guides</h3>
              <p>Local experts who know all the hidden gems.</p>
            </div>
            
            <div className="bento-box bg-gradient-4" data-aos="zoom-in" data-aos-delay="300">
              <div className="bento-icon">🎧</div>
              <h3>24/7 Support</h3>
              <p>We're always here to make your trip flawless.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ACCOMMODATION SECTION */}
      <section className="section-ultra bg-light-gray">
        <div className="container-ultra">
          <div className="section-head-flex" data-aos="fade-up">
            <div className="sh-left">
              <h2>👑 Premium Stays</h2>
              <p>Handpicked luxury for your perfect getaway.</p>
            </div>
            <button className="btn-ultra-outline" onClick={() => { window.scrollTo(0, 0); navigate('/accommodations'); }}>
              View All Stays ➡️
            </button>
          </div>
          
          <div className="accom-grid-ultra">
            {residences.slice(0, 6).map((res, index) => (
              <div key={res._id} className="accom-card-ultra" data-aos="fade-up" data-aos-delay={index * 100}>
                <div className="accom-image-box">
                  <img src={res.image && res.image !== 'no-photo.jpg' ? res.image : (res.type === 'Hotel' ? 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80' : 'https://images.unsplash.com/photo-1544124499-58912cbddaad?auto=format&fit=crop&w=600&q=80')} alt={res.name} />
                  <div className="accom-price-chip">
                    <span className="currency">LKR</span> {Number(res.pricePerNight || res.price || 0).toLocaleString(undefined, { minimumFractionDigits: 0 })} <span className="night">/ night</span>
                  </div>
                  <div className={`accom-status ${res.availability ? 'is-avail' : 'is-booked'}`}>
                    {res.availability ? '✨ Available' : '🔒 Booked'}
                  </div>
                </div>
                
                <div className="accom-content-box">
                  <div className="accom-top-row">
                    <span className="accom-loc"><MapPin size={14}/> {res.location}</span>
                    <span className="accom-rating"><Star size={14} fill="#f59e0b" color="#f59e0b"/> {getAverageRating(res._id, res.name) > 0 ? getAverageRating(res._id, res.name) : 'New'}</span>
                  </div>
                  <h3>{res.name}</h3>
                  <p className="accom-desc-text">{res.description || 'Experience the ultimate comfort in this premium location.'}</p>
                  
                  <div className="accom-buttons">
                    <button 
                      className={`btn-book-ultra ${!res.availability ? 'disabled' : ''}`}
                      disabled={!res.availability}
                      onClick={() => navigate('/book', { state: { property: res } })}
                    >
                      {res.availability ? 'Reserve Now ⚡' : 'Not Available'}
                    </button>
                    <button className="btn-details-ultra" onClick={() => navigate(`/accommodation/${res._id}`, { state: { property: res } })}>
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT US & MAP SECTION */}
      <section className="section-ultra">
        <div className="container-ultra">
          <div className="about-ultra-grid">
            <div className="about-text-zone" data-aos="fade-right">
              <h2>Why Choose Us? 🤔</h2>
              <p className="about-lead">We are Sri Lanka's most trusted digital tourism platform. We make travel seamless, secure, and incredibly fun!</p>
              
              <ul className="about-checklist">
                <li>
                  <div className="check-icon">🛡️</div>
                  <div>
                    <h4>100% Verified Stays</h4>
                    <p>No surprises. Just premium comfort.</p>
                  </div>
                </li>
                <li>
                  <div className="check-icon">🏄</div>
                  <div>
                    <h4>Local Experts</h4>
                    <p>We know the best spots to chill.</p>
                  </div>
                </li>
                <li>
                  <div className="check-icon">💳</div>
                  <div>
                    <h4>Secure & Fast</h4>
                    <p>Hassle-free payments and instant booking.</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className="about-map-zone" data-aos="fade-left">
              <div className="map-wrapper-3d">
                <DestinationsMapSection />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REVIEWS SECTION */}
      <section className="section-ultra bg-review">
        <div className="container-ultra">
          <div className="section-head-center" data-aos="fade-up">
            <h2>💬 Word on the Street</h2>
            <p>Don't just take our word for it. See what our travelers say!</p>
          </div>
          
          <div className="review-carousel">
            {feedbacks.length > 0 ? feedbacks.map((f, i) => (
              <div key={i} className="review-card-ultra" data-aos="zoom-in" data-aos-delay={i * 100}>
                <div className="review-stars">
                  {[...Array(5)].map((_, idx) => (
                    <span key={idx}>{idx < f.rating ? '⭐' : '☆'}</span>
                  ))}
                </div>
                <p className="review-msg">"{f.comment || 'Amazing experience!'}"</p>
                <div className="review-user">
                  <div className="user-av">{f.user?.name ? f.user.name.charAt(0).toUpperCase() : '👤'}</div>
                  <div className="user-inf">
                    <h4>{f.user?.name || 'Happy Traveler'}</h4>
                  </div>
                </div>
              </div>
            )) : (
              <div className="no-reviews">
                <h2>📭</h2>
                <p>Be the first to share your experience!</p>
              </div>
            )}
          </div>

          <div className="feedback-form-ultra" data-aos="fade-up">
            <h3>Drop a Review ✍️</h3>
            <form onSubmit={handleFeedbackSubmit}>
              <div className="rating-selector-ultra">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewFeedback({ ...newFeedback, rating: star })}
                    className={star <= newFeedback.rating ? 'selected' : ''}
                  >
                    ⭐
                  </button>
                ))}
              </div>
              <textarea
                value={newFeedback.comment}
                onChange={(e) => setNewFeedback({ ...newFeedback, comment: e.target.value })}
                placeholder="How was your trip?..."
                required
              />
              <button type="submit" className="btn-ultra-primary full-w">Submit Feedback 🚀</button>
            </form>
          </div>
        </div>
      </section>

      {/* REELS SECTION */}
      {reels.length > 0 && (
        <section className="section-ultra">
          <div className="container-ultra">
            <div className="section-head-center" data-aos="fade-up">
              <h2>🎬 Travel Reels</h2>
              <p>Catch the vibe before you arrive.</p>
            </div>
            
            <div className="reels-grid-ultra">
              {reels.map((reel, idx) => (
                <div key={reel._id} className="reel-item-ultra" data-aos="fade-up" data-aos-delay={idx * 100}>
                  <div className="video-wrapper">
                    <video src={reel.videoUrl} controls />
                  </div>
                  <div className="reel-info-bottom">
                    <p className="reel-desc-text">
                      <Play size={16} fill="#ec4899" color="#ec4899" style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '6px' }} />
                      {reel.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MEGA FOOTER */}
      <footer className="footer-ultra">
        <div className="container-ultra">
          <div className="footer-grid">
            <div className="foot-brand">
              <h2>Horizon 🌴</h2>
              <p>The ultimate travel companion for your Sri Lankan adventure. Safe, fast, and incredibly beautiful.</p>
            </div>
            <div className="foot-links">
              <h4>Explore</h4>
              <ul>
                <li onClick={() => navigate('/accommodations')}>🏨 Stays</li>
                <li onClick={() => navigate('/vehicles')}>🚘 Vehicles</li>
                <li onClick={() => navigate('/tourguides')}>🗺️ Guides</li>
              </ul>
            </div>
            <div className="foot-links">
              <h4>Connect</h4>
              <ul>
                <li>📱 Contact</li>
                <li>❓ FAQ</li>
                <li>🛡️ Privacy</li>
              </ul>
            </div>
          </div>
          <div className="foot-bottom">
            <p>Built with ❤️ in Sri Lanka. &copy; {new Date().getFullYear()} Horizon Tourism. Designed & developed by Nadun Udayanga.</p>
          </div>
        </div>
      </footer>

      {/* ULTRA STYLES */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

        :root {
          --primary: #4f46e5;
          --primary-hover: #4338ca;
          --secondary: #ec4899;
          --accent: #10b981;
          --dark: #0f172a;
          --light: #ffffff;
          --bg-soft: #f8fafc;
          --bg-blue: #f0f9ff;
          --bg-gray: #f1f5f9;
          --text-main: #1e293b;
          --text-mut: #64748b;
          
          --shadow-soft: 0 10px 40px -10px rgba(0,0,0,0.08);
          --shadow-hover: 0 20px 50px -10px rgba(79, 70, 229, 0.2);
          --radius-xl: 32px;
          --radius-lg: 24px;
          --radius-md: 16px;
        }

        .landing-layout {
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: var(--text-main);
          background: var(--light);
          overflow-x: hidden;
          position: relative;
        }

        /* Ambient Background Blobs */
        .blob {
          position: absolute;
          filter: blur(100px);
          z-index: 0;
          opacity: 0.4;
          border-radius: 50%;
          animation: float 10s infinite alternate ease-in-out;
        }
        .blob-1 {
          top: -10%;
          left: -10%;
          width: 500px;
          height: 500px;
          background: #e0e7ff;
        }
        .blob-2 {
          top: 20%;
          right: -10%;
          width: 400px;
          height: 400px;
          background: #fce7f3;
          animation-delay: 2s;
        }

        @keyframes float {
          0% { transform: translateY(0) scale(1); }
          100% { transform: translateY(50px) scale(1.1); }
        }

        .container-ultra {
          max-width: 1300px;
          margin: 0 auto;
          padding: 0 24px;
          position: relative;
          z-index: 1;
        }

        .section-ultra {
          padding: 120px 0;
        }
        
        .bg-soft-blue { background: var(--bg-blue); }
        .bg-light-gray { background: var(--bg-gray); }
        .bg-review { background: #faf5ff; }

        .text-gradient-vibrant {
          background: linear-gradient(135deg, var(--primary), var(--secondary), #f59e0b);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: inline-block;
        }

        /* --- HERO ULTRA --- */
        .hero-ultra {
          position: relative;
          min-height: 90vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-top: 80px;
        }

        .hero-ultra-bg {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, rgba(15, 23, 42, 0.4) 0%, rgba(15, 23, 42, 0.75) 75%, var(--bg-blue) 100%), url('/sri_lanka_hero.png') center/cover;
          z-index: 0;
        }

        .hero-ultra-content {
          text-align: center;
          max-width: 900px;
          position: relative;
          z-index: 10;
        }

        .hero-badge {
          display: inline-block;
          padding: 10px 24px;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(12px);
          color: #fff;
          font-weight: 700;
          border-radius: 100px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          margin-bottom: 30px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          font-size: 0.95rem;
        }

        .hero-title {
          font-size: clamp(3.5rem, 7vw, 6.5rem);
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: 24px;
          letter-spacing: -0.04em;
          color: #ffffff;
          text-shadow: 0 10px 30px rgba(0,0,0,0.5);
        }

        .hero-subtitle {
          font-size: clamp(1.2rem, 2.5vw, 1.5rem);
          color: #e2e8f0;
          max-width: 700px;
          margin: 0 auto 40px;
          line-height: 1.6;
          font-weight: 500;
          text-shadow: 0 4px 10px rgba(0,0,0,0.5);
        }

        .hero-actions {
          display: flex;
          gap: 20px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .btn-ultra-primary {
          background: linear-gradient(135deg, var(--primary), #8b5cf6);
          color: #fff;
          padding: 18px 40px;
          border-radius: 100px;
          font-size: 1.1rem;
          font-weight: 700;
          border: none;
          cursor: pointer;
          box-shadow: 0 10px 30px rgba(79, 70, 229, 0.4);
          transition: 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .btn-ultra-primary:hover {
          transform: translateY(-5px) scale(1.05);
          box-shadow: 0 20px 40px rgba(79, 70, 229, 0.6);
        }

        .btn-ultra-secondary {
          background: #fff;
          color: var(--dark);
          padding: 18px 40px;
          border-radius: 100px;
          font-size: 1.1rem;
          font-weight: 700;
          border: 2px solid #e2e8f0;
          cursor: pointer;
          transition: 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          box-shadow: 0 10px 30px rgba(0,0,0,0.05);
        }

        .btn-ultra-secondary:hover {
          border-color: var(--primary);
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.1);
        }

        /* --- HEADINGS --- */
        .section-head-center {
          text-align: center;
          margin-bottom: 70px;
        }
        .section-head-center h2 {
          font-size: clamp(2.5rem, 4vw, 3.5rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          margin-bottom: 16px;
        }
        .section-head-center p {
          font-size: 1.2rem;
          color: var(--text-mut);
          font-weight: 500;
        }

        .section-head-flex {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 60px;
          flex-wrap: wrap;
          gap: 20px;
        }
        .sh-left h2 {
          font-size: clamp(2.5rem, 4vw, 3.5rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          margin-bottom: 8px;
        }
        .sh-left p {
          font-size: 1.2rem;
          color: var(--text-mut);
          font-weight: 500;
        }
        .btn-ultra-outline {
          background: #fff;
          border: 2px solid var(--primary);
          color: var(--primary);
          padding: 14px 32px;
          border-radius: 100px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: 0.3s;
        }
        .btn-ultra-outline:hover {
          background: var(--primary);
          color: #fff;
          box-shadow: 0 10px 20px rgba(79, 70, 229, 0.3);
          transform: translateY(-3px);
        }

        /* --- DESTINATIONS MODERN --- */
        .destinations-grid-modern {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 30px;
        }

        .dest-card-new {
          position: relative;
          height: 400px;
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-soft);
        }

        .dest-card-new img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .dest-card-new:hover img {
          transform: scale(1.1);
        }

        .dest-card-new-info {
          position: absolute;
          bottom: 20px;
          left: 20px;
          right: 20px;
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          padding: 24px;
          border-radius: var(--radius-lg);
          transition: 0.4s;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .dest-card-new:hover .dest-card-new-info {
          background: rgba(15, 23, 42, 0.6);
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        }

        .dest-card-new-info h3 {
          font-size: 1.5rem;
          font-weight: 800;
          margin-bottom: 4px;
          color: #ffffff;
        }

        .dest-card-new-info p {
          color: rgba(255, 255, 255, 0.85);
          font-size: 0.95rem;
          margin-bottom: 16px;
        }

        .dest-card-new-info button {
          background: #ffffff;
          color: var(--dark);
          border: none;
          padding: 10px 20px;
          border-radius: 100px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          width: 100%;
          justify-content: center;
          transition: 0.3s;
        }

        .dest-card-new-info button:hover {
          background: var(--primary);
          color: #ffffff;
        }

        /* --- BENTO SERVICES --- */
        .services-bento-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 30px;
        }

        .bento-box {
          padding: 40px 30px;
          border-radius: var(--radius-xl);
          color: #fff;
          cursor: pointer;
          transition: 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          position: relative;
          overflow: hidden;
        }

        .bento-box::before {
          content: '';
          position: absolute;
          top: 0; right: 0; bottom: 0; left: 0;
          background: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+');
          opacity: 0.5;
        }

        .bento-box:hover {
          transform: translateY(-10px) scale(1.02);
        }

        .bg-gradient-1 { background: linear-gradient(135deg, #4f46e5, #3b82f6); box-shadow: 0 20px 40px rgba(59, 130, 246, 0.3); }
        .bg-gradient-2 { background: linear-gradient(135deg, #ec4899, #f43f5e); box-shadow: 0 20px 40px rgba(236, 72, 153, 0.3); }
        .bg-gradient-3 { background: linear-gradient(135deg, #10b981, #14b8a6); box-shadow: 0 20px 40px rgba(16, 185, 129, 0.3); }
        .bg-gradient-4 { background: linear-gradient(135deg, #f59e0b, #ea580c); box-shadow: 0 20px 40px rgba(245, 158, 11, 0.3); }

        .bento-icon {
          font-size: 3.5rem;
          margin-bottom: 24px;
          display: inline-block;
          filter: drop-shadow(0 10px 10px rgba(0,0,0,0.2));
        }

        .bento-box h3 {
          font-size: 1.6rem;
          font-weight: 800;
          margin-bottom: 12px;
          position: relative;
        }

        .bento-box p {
          font-size: 1.05rem;
          opacity: 0.9;
          position: relative;
          line-height: 1.5;
        }

        /* --- ACCOMMODATIONS ULTRA --- */
        .accom-grid-ultra {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
          gap: 30px;
        }

        .accom-card-ultra {
          background: #fff;
          border-radius: var(--radius-xl);
          padding: 12px;
          box-shadow: var(--shadow-soft);
          transition: 0.4s;
          border: 1px solid #e2e8f0;
        }

        .accom-card-ultra:hover {
          box-shadow: var(--shadow-hover);
          transform: translateY(-8px);
          border-color: #c7d2fe;
        }

        .accom-image-box {
          position: relative;
          height: 250px;
          border-radius: var(--radius-lg);
          overflow: hidden;
        }

        .accom-image-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .accom-price-chip {
          position: absolute;
          bottom: 12px;
          left: 12px;
          background: rgba(255,255,255,0.95);
          backdrop-filter: blur(8px);
          padding: 10px 16px;
          border-radius: 100px;
          font-weight: 800;
          font-size: 1.2rem;
          color: var(--dark);
          box-shadow: 0 10px 20px rgba(0,0,0,0.1);
        }
        .accom-price-chip .currency { color: var(--primary); font-size: 0.9rem; }
        .accom-price-chip .night { color: var(--text-mut); font-size: 0.8rem; font-weight: 500; }

        .accom-status {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 8px 16px;
          border-radius: 100px;
          font-weight: 700;
          font-size: 0.85rem;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        }

        .is-avail { background: var(--light); color: var(--accent); }
        .is-booked { background: var(--dark); color: #fff; }

        .accom-content-box {
          padding: 24px 12px 12px;
        }

        .accom-top-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          font-weight: 700;
          font-size: 0.9rem;
        }

        .accom-loc { color: var(--primary); display: flex; align-items: center; gap: 4px; }
        .accom-rating { display: flex; align-items: center; gap: 4px; background: #fef3c7; padding: 4px 12px; border-radius: 100px; color: #b45309; }

        .accom-content-box h3 {
          font-size: 1.5rem;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .accom-desc-text {
          color: var(--text-mut);
          font-size: 1rem;
          line-height: 1.5;
          margin-bottom: 24px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .accom-buttons {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 12px;
        }

        .btn-book-ultra {
          background: var(--dark);
          color: #fff;
          border: none;
          padding: 14px;
          border-radius: var(--radius-md);
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: 0.3s;
        }

        .btn-book-ultra:hover:not(.disabled) {
          background: var(--primary);
          box-shadow: 0 10px 20px rgba(79, 70, 229, 0.3);
          transform: translateY(-2px);
        }

        .btn-book-ultra.disabled {
          background: #e2e8f0;
          color: #94a3b8;
          cursor: not-allowed;
        }

        .btn-details-ultra {
          background: #f1f5f9;
          color: var(--dark);
          border: none;
          padding: 14px;
          border-radius: var(--radius-md);
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: 0.3s;
        }

        .btn-details-ultra:hover {
          background: #e2e8f0;
        }

        /* --- ABOUT US ULTRA --- */
        .about-ultra-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: center;
        }

        .about-text-zone h2 {
          font-size: clamp(2.5rem, 4vw, 3.5rem);
          font-weight: 900;
          margin-bottom: 20px;
          line-height: 1.1;
        }

        .about-lead {
          font-size: 1.25rem;
          color: var(--text-mut);
          line-height: 1.7;
          margin-bottom: 40px;
        }

        .about-checklist {
          list-style: none;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .about-checklist li {
          display: flex;
          gap: 20px;
          align-items: flex-start;
        }

        .check-icon {
          font-size: 2.5rem;
          background: #fff;
          width: 70px;
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.05);
          flex-shrink: 0;
        }

        .about-checklist h4 {
          font-size: 1.3rem;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .about-checklist p {
          color: var(--text-mut);
          font-size: 1.05rem;
          line-height: 1.5;
        }

        .map-wrapper-3d {
          background: #fff;
          padding: 20px;
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-soft);
          transform: perspective(1000px) rotateY(-5deg);
          transition: 0.5s;
          border: 1px solid #e2e8f0;
        }
        
        .map-wrapper-3d:hover {
          transform: perspective(1000px) rotateY(0deg) scale(1.02);
          box-shadow: var(--shadow-hover);
        }

        @media (max-width: 992px) {
          .about-ultra-grid { grid-template-columns: 1fr; }
          .map-wrapper-3d { transform: none; }
        }

        /* --- REVIEWS ULTRA --- */
        .review-carousel {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 30px;
          margin-bottom: 80px;
        }

        .review-card-ultra {
          background: #fff;
          padding: 40px 30px;
          border-radius: var(--radius-xl);
          box-shadow: 0 20px 40px rgba(0,0,0,0.03);
          border: 1px solid rgba(0,0,0,0.02);
          transition: 0.3s;
        }

        .review-card-ultra:hover {
          transform: translateY(-10px);
          box-shadow: 0 30px 60px rgba(0,0,0,0.06);
        }

        .review-stars {
          font-size: 1.2rem;
          margin-bottom: 20px;
          letter-spacing: 2px;
        }

        .review-msg {
          font-size: 1.15rem;
          font-weight: 600;
          line-height: 1.6;
          color: var(--dark);
          margin-bottom: 30px;
        }

        .review-user {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .user-av {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #fbcfe8, #f472b6);
          color: #831843;
          font-weight: 800;
          font-size: 1.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }

        .user-inf h4 {
          font-size: 1.1rem;
          font-weight: 800;
          margin: 0 0 4px;
        }

        .user-inf span {
          font-size: 0.9rem;
          color: var(--text-mut);
          font-weight: 500;
        }

        .no-reviews {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px;
          background: #fff;
          border-radius: var(--radius-xl);
        }
        .no-reviews h2 { font-size: 4rem; margin-bottom: 16px; }

        .feedback-form-ultra {
          max-width: 600px;
          margin: 0 auto;
          background: #fff;
          padding: 50px;
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-soft);
          text-align: center;
        }

        .feedback-form-ultra h3 {
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 30px;
        }

        .rating-selector-ultra {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-bottom: 30px;
        }

        .rating-selector-ultra button {
          font-size: 3rem;
          background: none;
          border: none;
          cursor: pointer;
          transition: 0.2s;
          filter: grayscale(1);
          opacity: 0.3;
        }
        
        .rating-selector-ultra button.selected,
        .rating-selector-ultra button:hover {
          filter: grayscale(0);
          opacity: 1;
          transform: scale(1.1);
        }

        .feedback-form-ultra textarea {
          width: 100%;
          min-height: 150px;
          padding: 20px;
          border-radius: var(--radius-lg);
          border: 2px solid #e2e8f0;
          font-family: inherit;
          font-size: 1.1rem;
          margin-bottom: 30px;
          resize: none;
          transition: 0.3s;
          background: #f8fafc;
        }

        .feedback-form-ultra textarea:focus {
          outline: none;
          border-color: var(--primary);
          background: #fff;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
        }

        .full-w { width: 100%; }

        /* --- REELS ULTRA --- */
        .reels-grid-ultra {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 30px;
        }

        .reel-item-ultra {
          background: #fff;
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-soft);
          display: flex;
          flex-direction: column;
          border: 1px solid #e2e8f0;
          transition: 0.3s;
        }

        .reel-item-ultra:hover {
          transform: translateY(-5px);
          box-shadow: var(--shadow-hover);
        }

        .video-wrapper {
          width: 100%;
          aspect-ratio: 9/16;
          background: #000;
        }

        .video-wrapper video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .reel-info-bottom {
          padding: 20px;
          background: #fff;
        }

        .reel-desc-text {
          font-size: 0.95rem;
          color: var(--text-main);
          font-weight: 600;
          line-height: 1.5;
          margin: 0;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
          word-break: break-word;
        }

        /* --- FOOTER ULTRA --- */
        .footer-ultra {
          background: var(--dark);
          color: #fff;
          padding: 100px 0 0;
          border-top-left-radius: 40px;
          border-top-right-radius: 40px;
          margin-top: 40px;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 60px;
          margin-bottom: 80px;
        }

        .foot-brand h2 {
          font-size: 2.5rem;
          font-weight: 900;
          margin-bottom: 20px;
        }

        .foot-brand p {
          color: #94a3b8;
          font-size: 1.1rem;
          line-height: 1.7;
          max-width: 400px;
        }

        .foot-links h4 {
          font-size: 1.3rem;
          font-weight: 800;
          margin-bottom: 24px;
        }

        .foot-links ul { list-style: none; padding: 0; }
        
        .foot-links li {
          color: #94a3b8;
          font-size: 1.1rem;
          margin-bottom: 16px;
          cursor: pointer;
          transition: 0.2s;
          font-weight: 500;
        }

        .foot-links li:hover {
          color: #fff;
          transform: translateX(5px);
        }

        .foot-bottom {
          padding: 30px 0;
          text-align: center;
          border-top: 1px solid rgba(255,255,255,0.1);
          color: #64748b;
          font-size: 1rem;
          font-weight: 500;
        }

        @media (max-width: 768px) {
          .footer-grid { grid-template-columns: 1fr; gap: 40px; }
          .footer-ultra { border-radius: 0; margin-top: 0; }
        }
      `}}/>
    </div>
  );
};

export default LandingPage;
