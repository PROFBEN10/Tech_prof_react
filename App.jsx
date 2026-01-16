const { useState, useEffect } = React;
const { motion, AnimatePresence } = window.Motion;

// Icons (Simple SVG implementation since we don't have Lucide via npm)
const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
);
const ChevronDown = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
);

const App = () => {
  const [issubmitted, setIsSubmitted] = useState(false);

  return (
    <div className="app-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="main-card-wrapper"
      >
        <AnimatePresence mode="wait">
          {!issubmitted ? (
            <RegistrationForm key="form" onSuccess={() => setIsSubmitted(true)} />
          ) : (
            <SuccessCard key="success" />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const RegistrationForm = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    whatsapp: '',
    education: '',
    path: '',
    other_interest: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const finalInterest = formData.path === 'Other' ? formData.other_interest : formData.path;
    const payload = {
        timestamp: new Date().toISOString(),
        name: formData.fullname,
        email: formData.email,
        whatsapp: formData.whatsapp,
        education: formData.education,
        interest: finalInterest
    };

    const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyUcyuHQUwqN_rVFyAFGV17HBKOSs3bWPiClsmx4O7qI3uzt7NLvQgvu-maUpE5PsGT9w/exec";

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        // Wait a bit to show the loading state (premium feel)
        setTimeout(() => {
            setLoading(false);
            onSuccess();
        }, 1500);
    } catch (error) {
        console.error("Error", error);
        alert("Something went wrong. Please try again.");
        setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      className="glass-card"
    >
      <div className="card-header">
        <div className="logo">Tech Prof</div>
        <h1>Launch Your Tech Career</h1>
        <p className="subtitle">Master Data Analysis & Data Science with expert mentorship.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
            <InputField 
                label="Full Name" 
                name="fullname" 
                type="text" 
                value={formData.fullname} 
                onChange={handleChange} 
                required 
            />
        </div>
        
        <div className="grid-2">
            <InputField 
                label="Email Address" 
                name="email" 
                type="email" 
                value={formData.email} 
                onChange={handleChange} 
                required 
            />
            <InputField 
                label="WhatsApp Number" 
                name="whatsapp" 
                type="tel" 
                placeholder="+234..."
                value={formData.whatsapp} 
                onChange={handleChange} 
                required 
            />
        </div>

        <div className="input-group">
            <SelectField
                label="Educational Background"
                name="education"
                value={formData.education}
                onChange={handleChange}
                options={["Undergraduate", "Graduate", "Employed", "NYSC", "Other"]}
                required
            />
        </div>

        <div className="input-group">
            <SelectField
                label="Select Your Path"
                name="path"
                value={formData.path}
                onChange={handleChange}
                options={[
                    { value: "Data Analysis", label: "Data Analysis" },
                    { value: "Data Science / Machine Learning", label: "Data Science / Machine Learning" },
                    { value: "Other", label: "Other" }
                ]}
                required
            />
        </div>

        <AnimatePresence>
            {formData.path === 'Other' && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                >
                    <InputField 
                        label="Specify your interest" 
                        name="other_interest" 
                        type="text" 
                        value={formData.other_interest} 
                        onChange={handleChange}
                        required 
                    />
                </motion.div>
            )}
        </AnimatePresence>

        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`submit-btn ${loading ? 'loading' : ''}`}
            disabled={loading}
        >
            {loading ? <span className="spinner"></span> : "Secure Your Slot"}
        </motion.button>
      </form>
    </motion.div>
  );
};

const SuccessCard = () => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card success-card"
        >
            <div className="success-icon-wrapper">
                <CheckIcon />
            </div>
            <h2>Registration Complete</h2>
            <p>Welcome to Tech Prof. You are one step closer to becoming a professional.</p>
            
            <div className="cta-section">
                <p className="cta-text">Join the community to get started:</p>
                <motion.a 
                    href="https://chat.whatsapp.com/Bb7YPXGao8wEa7WTbiaHKZ" 
                    target="_blank" 
                    className="whatsapp-btn"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    Join WhatsApp Group
                </motion.a>
            </div>
        </motion.div>
    );
};

// UI Components
const InputField = ({ label, ...props }) => (
    <div className="form-field">
        <label>{label}</label>
        <input {...props} />
    </div>
);

const SelectField = ({ label, options, ...props }) => (
    <div className="form-field">
        <label>{label}</label>
        <div className="select-wrapper">
            <select {...props}>
                <option value="" disabled>Select an option</option>
                {options.map(opt => {
                    const val = typeof opt === 'object' ? opt.value : opt;
                    const lbl = typeof opt === 'object' ? opt.label : opt;
                    return <option key={val} value={val}>{lbl}</option>;
                })}
            </select>
            <div className="select-icon"><ChevronDown /></div>
        </div>
    </div>
);

// Styles injected via JS for simplicity with Babel logic
const style = document.createElement('style');
style.innerHTML = `
    .app-container {
        width: 100%;
        display: flex;
        justify-content: center;
    }
    
    .glass-card {
        background: rgba(255, 255, 255, 0.85);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.9);
        padding: 3rem;
        border-radius: 20px;
        box-shadow: 
            0 20px 40px rgba(0,0,0,0.05),
            0 1px 3px rgba(0,0,0,0.1);
        width: 100%;
        max-width: 550px;
        position: relative;
        overflow: hidden;
    }

    .card-header {
        text-align: center;
        margin-bottom: 2.5rem;
    }

    .logo {
        font-family: 'Playfair Display', serif;
        font-weight: 700;
        font-size: 1.5rem;
        color: var(--primary-brown);
        margin-bottom: 1rem;
        display: inline-block;
        border-bottom: 2px solid var(--accent-sand);
        padding-bottom: 0.25rem;
    }

    .card-header h1 {
        font-size: 2rem;
        font-weight: 700;
        color: var(--text-dark);
        margin-bottom: 0.5rem;
        line-height: 1.2;
    }
    
    .subtitle {
        color: var(--text-light);
        font-size: 0.95rem;
    }

    .form-field {
        margin-bottom: 1.25rem;
    }

    .form-field label {
        display: block;
        margin-bottom: 0.5rem;
        font-size: 0.85rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: #666;
    }

    .form-field input, .form-field select {
        width: 100%;
        padding: 14px 16px;
        border-radius: 10px;
        border: 1px solid #e0e0e0;
        background: rgba(255, 255, 255, 0.8);
        font-family: 'Montserrat', sans-serif;
        font-size: 1rem;
        transition: all 0.3s ease;
        appearance: none;
    }

    .form-field input:focus, .form-field select:focus {
        outline: none;
        border-color: var(--accent-sand);
        background: #fff;
        box-shadow: 0 0 0 4px rgba(210, 180, 140, 0.15);
    }
    
    .select-wrapper {
        position: relative;
    }
    
    .select-icon {
        position: absolute;
        right: 15px;
        top: 50%;
        transform: translateY(-50%);
        pointer-events: none;
        color: #999;
    }

    .grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 15px;
    }

    .submit-btn {
        width: 100%;
        margin-top: 1.5rem;
        padding: 16px;
        background: linear-gradient(135deg, #8B4513, #5D4037);
        color: white;
        border: none;
        border-radius: 10px;
        font-size: 1.1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 10px 20px rgba(93, 64, 55, 0.2);
    }

    .submit-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }

    /* Success Card */
    .success-card {
        text-align: center;
        padding: 4rem 2rem;
    }

    .success-icon-wrapper {
        width: 80px;
        height: 80px;
        background: #E8F5E9;
        color: #2E7D32;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 2rem;
    }

    .success-icon-wrapper svg {
        width: 40px;
        height: 40px;
    }

    .success-card h2 {
        font-size: 2rem;
        margin-bottom: 1rem;
    }

    .success-card p {
        color: #666;
        margin-bottom: 2rem;
    }

    .whatsapp-btn {
        display: inline-flex;
        align-items: center;
        background-color: #25D366;
        color: white;
        text-decoration: none;
        padding: 16px 32px;
        border-radius: 50px;
        font-weight: 600;
        font-size: 1.1rem;
        box-shadow: 0 10px 20px rgba(37, 211, 102, 0.3);
    }

    /* Spinner */
    .spinner {
        display: inline-block;
        width: 20px;
        height: 20px;
        border: 2px solid rgba(255,255,255,0.3);
        border-radius: 50%;
        border-top-color: #fff;
        animation: spin 1s ease-in-out infinite;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }
    
    .overflow-hidden {
        overflow: hidden;
    }
    
    @media (max-width: 600px) {
        .grid-2 {
            grid-template-columns: 1fr;
        }
        .glass-card {
            padding: 2rem;
        }
    }
`;
document.head.appendChild(style);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
