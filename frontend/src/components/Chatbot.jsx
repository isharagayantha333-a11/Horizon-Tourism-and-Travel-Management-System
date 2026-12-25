import React, { useState, useEffect, useRef } from 'react';

const API_URL      = 'http://localhost:5000/api/chat';
const LISTINGS_URL = 'http://localhost:5000/api/chat/listings';

const FLOW = {
  welcome: {
    type: 'rule',
    text: "Welcome to **Horizon Tours**!\n\nI'm Seyla, your personal travel assistant. How can I help you today?",
    options: [
      { label: "✈️  I'm a Tourist",      next: 'tourist_start'  },
      { label: "🏨  Service Provider",    next: 'provider_start' },
      { label: "🔐  Management / Admin",  next: 'admin_start'    },
    ]
  },
  tourist_start: {
    type: 'rule',
    text: "Let's plan your Sri Lanka adventure!\n\nAre you visiting for the first time, or a returning traveller?",
    options: [
      { label: "🌟  First-time visitor",   next: 'tourist_new'       },
      { label: "🔄  Returning traveller",  next: 'tourist_returning' },
    ]
  },
  tourist_new: {
    type: 'rule',
    text: "Welcome! You'll need a free account first to save your bookings.\n\nLet me take you to the registration page!",
    options: [
      { label: "📝  Create my account", next: '__redirect__', url: '/register?from=chatbot' },
    ]
  },
  tourist_registered: {
    type: 'rule',
    text: "Now that you're registered, let's plan your trip!\n\nHow many days will you be staying?",
    options: [
      { label: "1 – 3 days",   next: 'package_short'    },
      { label: "4 – 7 days",   next: 'package_medium'   },
      { label: "8 – 14 days",  next: 'package_long'     },
      { label: "2 weeks+",     next: 'package_extended' },
    ]
  },
  tourist_returning: {
    type: 'rule',
    text: "Welcome back! What would you like to do today?",
    options: [
      { label: "📝  Leave a review",       next: 'reviews'            },
      { label: "📅  Book another trip",    next: 'tourist_registered' },
      { label: "🖼️  Upload travel photos", next: 'upload_content'     },
    ]
  },
  package_short: {
    type: 'rule',
    text: "Here's your suggested **1–3 day itinerary**:",
    card: "📍 Day 1: Colombo city tour\n📍 Day 2: Galle Fort & Southern Coast\n📍 Day 3: Negombo beach",
    options: [
      { label: "🏨  Book a hotel",      next: 'book_hotel'   },
      { label: "🚗  Rent a vehicle",    next: 'book_vehicle' },
      { label: "🧭  Hire a tour guide", next: 'book_guide'   },
    ]
  },
  package_medium: {
    type: 'rule',
    text: "Your **4–7 day suggested itinerary**:",
    card: "📍 Days 1–2: Colombo & Galle\n📍 Day 3: Mirissa whale watching\n📍 Days 4–5: Ella & Nine Arch Bridge\n📍 Day 6: Sigiriya Rock\n📍 Day 7: Kandy Temple",
    options: [
      { label: "🏨  Book a hotel",      next: 'book_hotel'   },
      { label: "🚗  Rent a vehicle",    next: 'book_vehicle' },
      { label: "🧭  Hire a tour guide", next: 'book_guide'   },
    ]
  },
  package_long: {
    type: 'rule',
    text: "Your **8–14 day comprehensive tour**:",
    card: "📍 Week 1: Colombo → Bentota → Galle → Mirissa → Yala\n📍 Week 2: Ella → Nuwara Eliya → Kandy → Sigiriya → Trincomalee",
    options: [
      { label: "🏨  Book a hotel",      next: 'book_hotel'   },
      { label: "🚗  Rent a vehicle",    next: 'book_vehicle' },
      { label: "🧭  Hire a tour guide", next: 'book_guide'   },
    ]
  },
  package_extended: {
    type: 'rule',
    text: "2+ weeks — you'll discover Sri Lanka's hidden gems! Let's start booking:",
    options: [
      { label: "🏨  Book a hotel",      next: 'book_hotel'   },
      { label: "🚗  Rent a vehicle",    next: 'book_vehicle' },
      { label: "🧭  Hire a tour guide", next: 'book_guide'   },
    ]
  },
  book_hotel: {
    type: 'rule',
    text: "What type of accommodation do you prefer?",
    options: [
      { label: "💎  Luxury resort",   next: '__redirect__', url: '/accommodations' },
      { label: "🌿  Eco / Boutique",  next: '__redirect__', url: '/accommodations' },
      { label: "💼  Budget-friendly", next: '__redirect__', url: '/accommodations' },
    ]
  },
  book_vehicle: {
    type: 'rule',
    text: "What vehicle type suits your trip?",
    options: [
      { label: "🛺  Tuk-tuk",           next: '__redirect__', url: '/vehicles' },
      { label: "🚗  Car (with driver)", next: '__redirect__', url: '/vehicles' },
      { label: "🚐  Van / Minibus",     next: '__redirect__', url: '/vehicles' },
    ]
  },
  book_guide: {
    type: 'rule',
    text: "What type of guided experience are you looking for?",
    options: [
      { label: "🦁  Wildlife & Nature",  next: '__redirect__', url: '/tourguides' },
      { label: "🏛️  History & Culture", next: '__redirect__', url: '/tourguides' },
      { label: "🏄  Adventure Sports",   next: '__redirect__', url: '/tourguides' },
    ]
  },
  provider_start: {
    type: 'rule',
    text: "Welcome, service provider! What type of service do you offer?",
    options: [
      { label: "🏨  Hotel / B&B",    next: 'provider_form' },
      { label: "🚗  Vehicle Rental", next: 'provider_form' },
      { label: "🧭  Tour Guide",     next: 'provider_form' },
    ]
  },
  provider_form: {
    type: 'rule',
    text: "I'll open the registration form for you. You'll need:\n\n• Business name & location\n• Contact details\n• Pricing & availability\n• Photos",
    options: [
      { label: "✅  Open registration form",  next: 'provider_done' },
      { label: "❓  I have a question first", next: '__ai__'         },
    ]
  },
  provider_done: {
    type: 'rule',
    text: "Registration form opened! Our team will verify and activate your listing within 24 hours.",
    options: [
      { label: "❓  Ask a question", next: '__ai__'  },
      { label: "⬅️  Back to start", next: 'welcome' },
    ]
  },
  admin_start: {
  type: 'rule',
  text: "Welcome to the Management Portal. Please authenticate with your admin credentials to continue.",
  options: [
    { label: "🔐  Admin Login", next: '__redirect__', url: 'http://localhost:3001/login' },
  ]
},
  admin_done: {
    type: 'rule',
    text: "Admin login page loading. Manage users, services, and bookings from the dashboard.",
    options: [
      { label: "⬅️  Back to start", next: 'welcome' },
    ]
  },
  reviews: {
    type: 'rule',
    text: "Which would you like to review?",
    options: [
      { label: "🏨  Hotel stay",     next: 'review_done' },
      { label: "🧭  Tour guide",     next: 'review_done' },
      { label: "🚗  Vehicle rental", next: 'review_done' },
      { label: "🌍  Overall trip",   next: 'review_done' },
    ]
  },
  review_done: {
    type: 'rule',
    text: "Thank you! Your review has been submitted and will help future travellers.",
    options: [
      { label: "⬅️  Main menu", next: 'welcome' },
    ]
  },
  upload_content: {
    type: 'rule',
    text: "Upload your travel photos and videos to share with the community!",
    options: [
      { label: "📷  Upload now",  next: 'welcome' },
      { label: "⬅️  Main menu",  next: 'welcome' },
    ]
  }
};

const QUICK = {
  'best places': "Top Sri Lanka spots: Sigiriya Rock, Ella's Nine Arch Bridge, Mirissa & Unawatuna beaches, Anuradhapura ancient city, and Yala National Park for leopards!",
  'visa':        "Most nationalities need an ETA online (~$20–35 USD, 30 days). Apply at eta.gov.lk. Some countries get free visas on arrival.",
  'weather':     "Sri Lanka is tropical year-round! West & South coasts: Dec–Apr. East coast: May–Sep. Hill country like Ella is cool all year.",
  '3 days':      "3-day plan: Day 1 — Colombo & Galle Fort. Day 2 — Mirissa whale watching. Day 3 — Sigiriya Rock or Kandy tea plantation.",
  'budget':      "Very affordable! Budget: $25–40/day. Mid-range: $60–100/day. Guesthouses: $15–30/night. Local meals: $2–5.",
  'food':        "Must-try: rice & curry, hoppers, kottu roti, fresh seafood, and Ceylon tea. Vegetarian options widely available!",
  'currency':    "Sri Lankan Rupee (LKR). ~300 LKR = 1 USD. ATMs in cities. Carry cash for small local eateries.",
  'help':        "I can help with: trip planning, hotel/vehicle/guide bookings, visa info, food, weather, and service provider registration!",
};

export default function Chatbot() {
  const [open, setOpen]       = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput]     = useState('');
  const [typing, setTyping]   = useState(false);
  const [history, setHistory] = useState([]);
  const bodyRef               = useRef(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, typing]);

  useEffect(() => {
    if (open && messages.length === 0) {
      setTimeout(() => botSay('welcome'), 400);
    }
  }, [open]);

  function addMsg(role, text, badge, card, options, noData) {
    setMessages(prev => [...prev, { role, text, badge, card, options, noData, id: Date.now() + Math.random() }]);
  }

  function botSay(stepKey, delay = 500) {
    setTyping(true);
    setTimeout(() => {
      const s = FLOW[stepKey];
      if (s) {
        setTyping(false);
        addMsg('bot', s.text, 'rule', s.card || null, s.options || null);
      }
    }, delay);
  }

  async function fetchListings() {
    try {
      const res  = await fetch(LISTINGS_URL);
      const data = await res.json();
      if (data.success) return data;
    } catch (e) { console.error(e); }
    return null;
  }

  function formatHotels(h)   { return h?.length ? h.map(x => `🏨 ${x.name} (${x.type})\n   📍 ${x.location} · $${x.pricePerNight}/night`).join('\n\n') : null; }
  function formatVehicles(v) { return v?.length ? v.map(x => `🚗 ${x.type} — ${x.model}\n   📍 ${x.location} · $${x.pricePerDay}/day`).join('\n\n') : null; }
  function formatGuides(g)   { return g?.length ? g.map(x => `🧭 ${x.name} · ${x.experience} yrs\n   🗣️ ${x.languages?.join(', ')} · $${x.pricePerDay}/day`).join('\n\n') : null; }

  async function handleOption(opt) {
    addMsg('user', opt.label);
    setHistory(prev => [...prev, { role: 'user', content: opt.label }]);

    if (opt.next === '__redirect__') {
      setTyping(true);
      const isRegister = opt.url.includes('register');
      const isHotel    = opt.url.includes('accommodations');
      const isVehicle  = opt.url.includes('vehicles');
      const isGuide    = opt.url.includes('tourguides');

      let card   = null;
      let noData = false;

      if (isHotel || isVehicle || isGuide) {
        const data = await fetchListings();
        if (data) {
          if (isHotel)   card = formatHotels(data.hotels);
          if (isVehicle) card = formatVehicles(data.vehicles);
          if (isGuide)   card = formatGuides(data.guides);
        }
        if (!card) {
          noData = true;
          card   = isHotel ? "No hotels available right now."
                 : isVehicle ? "No vehicles available right now."
                 : "No tour guides available right now.";
        }
      }

      setTimeout(() => {
        setTyping(false);
        const msg = isRegister
          ? "Opening the registration page now! Come back and click below once you're done. 👇"
          : isHotel   ? "Here are our available hotels! Opening the full listings page. 🏨"
          : isVehicle ? "Here are our available vehicles! Opening the full listings page. 🚗"
          : isGuide   ? "Here are our available tour guides! Opening the full listings page. 🧭"
          : "Opening the page for you! 🚀";

        const opts = isRegister
          ? [{ label: "✅  I've registered, continue!", next: 'tourist_registered' }]
          : null;

        addMsg('bot', msg, 'rule', card, opts, noData);
        setTimeout(() => window.open(opt.url, '_blank'), 600);
      }, 500);
      return;
    }

    if (opt.next === '__ai__') {
      askAI('Tell me about travelling in Sri Lanka — tips and must-sees.');
      return;
    }

    botSay(opt.next);
  }

  async function askAI(text) {
    setTyping(true);
    const newHistory = [...history, { role: 'user', content: text }];
    setHistory(newHistory);

    const systemPrompt = `You are Seyla, a friendly travel assistant for Horizon Tours — a Sri Lanka tourism platform. Help tourists plan trips, answer questions about hotels, transport, visa, weather, food, and culture. Keep answers concise (2–3 sentences), warm, and actionable. Today: ${new Date().toLocaleDateString()}.`;

    try {
      const res  = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newHistory.slice(-10), system: systemPrompt })
      });
      const data = await res.json();
      const reply = data.content?.map(i => i.text || '').join('\n') || "Sorry, I couldn't process that!";
      setHistory(prev => [...prev, { role: 'assistant', content: reply }]);
      setTyping(false);
      addMsg('bot', reply, 'ai', null, [
        { label: "📅  Plan my trip",      next: 'tourist_start' },
        { label: "⬅️  Main menu",         next: 'welcome'       },
      ]);
    } catch {
      setTyping(false);
      addMsg('bot', "Trouble connecting. Please try again!", 'ai', null,
        [{ label: "⬅️  Back to menu", next: 'welcome' }]
      );
    }
  }

  function handleSend() {
    const text = input.trim();
    if (!text || typing) return;
    setInput('');
    addMsg('user', text);

    const lower = text.toLowerCase();
    for (const [key, resp] of Object.entries(QUICK)) {
      if (lower.includes(key)) {
        setTyping(true);
        setTimeout(() => {
          setTyping(false);
          addMsg('bot', resp, 'ai', null, [
            { label: "📅  Plan my trip",        next: 'tourist_start' },
            { label: "❓  Ask another question", next: '__ai__'        },
            { label: "⬅️  Main menu",            next: 'welcome'       },
          ]);
        }, 500);
        return;
      }
    }
    askAI(text);
  }

  const s = {
    // Floating button
    fab: {
      position: 'fixed', bottom: '28px', right: '28px', zIndex: 9999,
      width: '58px', height: '58px', borderRadius: '50%',
      background: 'linear-gradient(135deg, #0F6E56, #1D9E75)',
      border: 'none', cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 4px 20px rgba(15,110,86,0.4)',
      transition: 'transform 0.2s, box-shadow 0.2s',
    },
    // Chat window
    window: {
      position: 'fixed', bottom: '100px', right: '28px', zIndex: 9998,
      width: '360px', height: '560px',
      borderRadius: '20px', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
      boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
      background: '#ffffff',
      animation: 'slideUp 0.25s ease',
    },
    header: {
      background: '#0F6E56', padding: '14px 16px',
      display: 'flex', alignItems: 'center', gap: '10px',
      flexShrink: 0,
    },
    headerAvatar: {
      width: '36px', height: '36px', borderRadius: '50%',
      background: 'rgba(255,255,255,0.15)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: '1.5px solid rgba(255,255,255,0.25)', flexShrink: 0,
    },
    headerName: {
      fontFamily: 'Georgia, serif', fontSize: '14px',
      fontWeight: '600', color: '#fff', margin: 0,
    },
    headerStatus: {
      fontSize: '11px', color: 'rgba(255,255,255,0.7)',
      display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px',
    },
    dot: {
      width: '6px', height: '6px', borderRadius: '50%',
      background: '#7ee8b8',
    },
    body: {
      flex: 1, overflowY: 'auto', padding: '14px 12px',
      background: '#f7f5f0', display: 'flex',
      flexDirection: 'column', gap: '12px',
    },
    msgRow: (role) => ({
      display: 'flex', alignItems: 'flex-end', gap: '7px',
      flexDirection: role === 'user' ? 'row-reverse' : 'row',
    }),
    avatar: (role) => ({
      width: '26px', height: '26px', borderRadius: '50%', flexShrink: 0,
      background: role === 'user' ? '#888780' : '#0F6E56',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '10px', color: '#fff', fontWeight: '500',
    }),
    bubble: (role) => ({
      maxWidth: '78%', padding: '9px 12px',
      fontSize: '13px', lineHeight: '1.55',
      background: role === 'user' ? '#0F6E56' : '#ffffff',
      color: role === 'user' ? '#fff' : '#1a1a18',
      borderRadius: role === 'user'
        ? '14px 14px 3px 14px'
        : '14px 14px 14px 3px',
      border: role === 'user' ? 'none' : '0.5px solid rgba(0,0,0,0.08)',
      boxShadow: role === 'user' ? 'none' : '0 1px 3px rgba(0,0,0,0.05)',
    }),
    badge: (type) => ({
      display: 'inline-block', fontSize: '8px', fontWeight: '600',
      padding: '2px 6px', borderRadius: '20px', marginBottom: '5px',
      letterSpacing: '0.5px', textTransform: 'uppercase',
      background: type === 'ai' ? '#E1F5EE' : '#FAEEDA',
      color: type === 'ai' ? '#0F6E56' : '#BA7517',
      border: `0.5px solid ${type === 'ai' ? '#9FE1CB' : '#FAC775'}`,
    }),
    infoCard: (noData) => ({
      background: noData ? '#FAEEDA' : '#E1F5EE',
      border: `0.5px solid ${noData ? '#FAC775' : '#9FE1CB'}`,
      borderRadius: '8px', padding: '8px 10px',
      fontSize: '11.5px', color: noData ? '#BA7517' : '#085041',
      marginTop: '7px', lineHeight: '1.7', whiteSpace: 'pre-line',
    }),
    btnWrap: { display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '8px' },
    qbtn: {
      padding: '5px 11px', border: '0.5px solid #1D9E75',
      borderRadius: '20px', background: 'transparent',
      color: '#0F6E56', fontSize: '11px', cursor: 'pointer',
      fontFamily: 'inherit', transition: 'all 0.15s',
    },
    typingWrap: {
      display: 'flex', alignItems: 'flex-end', gap: '7px',
    },
    typingBubble: {
      background: '#ffffff', border: '0.5px solid rgba(0,0,0,0.08)',
      borderRadius: '14px 14px 14px 3px', padding: '10px 14px',
      display: 'flex', alignItems: 'center', gap: '4px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    },
    inputRow: {
      display: 'flex', gap: '7px', padding: '10px 12px',
      background: '#ffffff', borderTop: '0.5px solid rgba(0,0,0,0.08)',
      flexShrink: 0,
    },
    input: {
      flex: 1, border: '0.5px solid #D3D1C7',
      borderRadius: '20px', padding: '8px 14px',
      fontSize: '13px', fontFamily: 'inherit',
      background: '#f7f5f0', color: '#1a1a18', outline: 'none',
    },
    sendBtn: {
      width: '34px', height: '34px', borderRadius: '50%',
      border: 'none', background: '#0F6E56', color: '#fff',
      cursor: 'pointer', display: 'flex',
      alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    },
  };

  function renderText(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  }

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%,60%,100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }
        .seyla-dot { width:7px; height:7px; border-radius:50%; background:#B4B2A9; animation: bounce 1.2s infinite; }
        .seyla-dot:nth-child(2) { animation-delay: 0.2s; }
        .seyla-dot:nth-child(3) { animation-delay: 0.4s; }
        .seyla-qbtn:hover { background: #1D9E75 !important; color: #fff !important; }
        .seyla-fab:hover { transform: scale(1.08); box-shadow: 0 6px 24px rgba(15,110,86,0.5) !important; }
      `}</style>

      {/* Floating button */}
      <button className="seyla-fab" style={s.fab} onClick={() => setOpen(o => !o)}>
        {open ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
          </svg>
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div style={s.window}>

          {/* Header */}
          <div style={s.header}>
            <div style={s.headerAvatar}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5" opacity="0.6"/>
                <circle cx="9.5" cy="10.5" r="1.5" fill="white"/>
                <circle cx="14.5" cy="10.5" r="1.5" fill="white"/>
                <path d="M9 15c.8 1 1.6 1.5 3 1.5s2.2-.5 3-1.5" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <p style={s.headerName}>Seyla — Travel Assistant</p>
              <div style={s.headerStatus}>
                <span style={s.dot}></span>
                Online · Horizon Tours
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontSize: '18px', lineHeight: 1 }}>×</button>
          </div>

          {/* Messages */}
          <div style={s.body} ref={bodyRef}>
            {messages.map(msg => (
              <div key={msg.id} style={s.msgRow(msg.role)}>
                <div style={s.avatar(msg.role)}>
                  {msg.role === 'user' ? 'U' : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                      <circle cx="9.5" cy="10" r="1.5" fill="white"/>
                      <circle cx="14.5" cy="10" r="1.5" fill="white"/>
                      <path d="M9 15c.8 1 1.6 1.5 3 1.5s2.2-.5 3-1.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
                      <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.2" fill="none" opacity="0.5"/>
                    </svg>
                  )}
                </div>
                <div style={s.bubble(msg.role)}>
                  {msg.role === 'bot' && msg.badge && (
                    <><span style={s.badge(msg.badge)}>{msg.badge === 'ai' ? 'AI' : 'Guided'}</span><br/></>
                  )}
                  <span dangerouslySetInnerHTML={{ __html: renderText(msg.text) }}/>
                  {msg.card && (
                    <div style={s.infoCard(msg.noData)}>{msg.card}</div>
                  )}
                  {msg.options && (
                    <div style={s.btnWrap}>
                      {msg.options.map((opt, i) => (
                        <button key={i} className="seyla-qbtn" style={s.qbtn}
                          onClick={() => handleOption(opt)}>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div style={s.typingWrap}>
                <div style={s.avatar('bot')}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                    <circle cx="9.5" cy="10" r="1.5" fill="white"/>
                    <circle cx="14.5" cy="10" r="1.5" fill="white"/>
                    <path d="M9 15c.8 1 1.6 1.5 3 1.5s2.2-.5 3-1.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
                  </svg>
                </div>
                <div style={s.typingBubble}>
                  <span className="seyla-dot"/>
                  <span className="seyla-dot"/>
                  <span className="seyla-dot"/>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div style={s.inputRow}>
            <input
              style={s.input}
              placeholder="Ask me anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button style={s.sendBtn} onClick={handleSend}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}