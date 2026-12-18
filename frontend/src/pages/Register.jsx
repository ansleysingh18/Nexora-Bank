
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Register.css";

function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = (e) => {
    e.preventDefault();

    if (Object.values(form).some(value => !value.trim())) {
      alert("Please fill all fields.");
      return;
    }

    if (form.password.length < 8) {
      alert("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    alert("Registration UI working! Backend connection is next.");
  };

  return (
    <div className="register-page">
      <div className="register-brand">
        <h1>NEXORA<span>.</span></h1>
        <p className="brand-tag">BANKING REDEFINED</p>
        <h2>Begin your<br /><span>next chapter.</span></h2>
        <p className="brand-description">
          Open the door to smarter banking.
          Create your Nexora account today.
        </p>
      </div>

      <div className="register-card">
        <p className="register-eyebrow">JOIN NEXORA BANK</p>
        <h2>Create Account</h2>
        <p className="register-subtitle">
          Enter your details to get started.
        </p>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input name="fullName" placeholder="Enter your full name"
            value={form.fullName} onChange={handleChange} />

          <label>Email Address</label>
          <input type="email" name="email" placeholder="Enter your email"
            value={form.email} onChange={handleChange} />

          <label>Phone Number</label>
          <input type="tel" name="phone" placeholder="Enter your phone number"
            value={form.phone} onChange={handleChange} />

          <label>Password</label>
          <input type={showPassword ? "text" : "password"}
            name="password" placeholder="Create a password"
            value={form.password} onChange={handleChange} />

          <label>Confirm Password</label>
          <div className="register-password">
            <input type={showPassword ? "text" : "password"}
              name="confirmPassword" placeholder="Confirm your password"
              value={form.confirmPassword} onChange={handleChange} />
            <button type="button"
              onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button className="register-submit" type="submit">
            CREATE ACCOUNT →
          </button>
        </form>

        <p className="login-link">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
