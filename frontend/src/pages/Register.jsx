import { useState } from 'react';
import API from '../api';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '', participantType: 'IIIT'
  });
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/register', formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      alert('Registration Successful');
      if (data.role === 'Participant') {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Registration Failed');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h2 className="text-2xl mb-4">Register as Participant</h2>
      <form onSubmit={handleRegister} className="flex flex-col gap-3 w-80">
        <input name="firstName" placeholder="First Name" onChange={handleChange} required className="p-2 border rounded"/>
        <input name="lastName" placeholder="Last Name" onChange={handleChange} required className="p-2 border rounded"/>
        <div className="flex gap-4 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="participantType" value="IIIT" checked={formData.participantType === 'IIIT'} onChange={handleChange} className="accent-blue-500" />
              <span className="text-gray-300 text-sm">IIIT Student</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="participantType" value="Non-IIIT" checked={formData.participantType === 'Non-IIIT'} onChange={handleChange} className="accent-blue-500" />
              <span className="text-gray-300 text-sm">Non-IIIT Participant</span>
            </label>
          </div>
        <input name="email" type="email" placeholder="Email" onChange={handleChange} required className="p-2 border rounded"/>
        <input name="password" type="password" placeholder="Password" onChange={handleChange} required className="p-2 border rounded"/>
        
        
        <button type="submit" className="bg-green-500 text-white p-2 rounded">Register</button>
      </form>
      <p className="mt-4">
        Already have an account? <Link to="/login" className="text-blue-500">Login here</Link>
      </p>
    </div>
  );
};

export default Register;