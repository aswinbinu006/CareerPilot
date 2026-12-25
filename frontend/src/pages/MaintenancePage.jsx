import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function MaintenancePage() {
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  async function check() {
    setMessage('Checking connection...');
    const result = await api.checkHealth();
    if (result.status === 'healthy') navigate('/', { replace: true });
    else setMessage('The server is unavailable. Please try again later.');
  }
  return <main className="mx-auto max-w-md space-y-6 px-6 py-24">
    <h1 className="font-serif text-4xl">Service availability</h1>
    <p>Check whether the server is ready before continuing your assessment.</p>
    <button className="bg-accent text-white rounded-full px-5 py-3" onClick={check}>Check and return home</button>
    <p role="status">{message}</p>
  </main>;
}
