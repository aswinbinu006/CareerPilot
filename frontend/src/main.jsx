import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/bodoni-moda/wght.css';
import '@fontsource-variable/bodoni-moda/wght-italic.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import App from './App.jsx';
import { api } from './services/api';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: '#F5F3ED',
            color: '#171717',
            fontFamily: 'Geist, system-ui, -apple-system, sans-serif',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              maxWidth: '520px',
              background: '#FFFFFF',
              padding: '36px',
              border: '2px solid #171717',
              boxShadow: '5px 5px 0 #171717',
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                background: '#2448D8',
                color: '#F4C430',
                border: '1.5px solid #171717',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                fontSize: '20px',
                fontWeight: 700,
              }}
            >
              ✦
            </div>
            <h1 style={{ fontSize: '26px', marginBottom: '8px', color: '#171717', fontWeight: 700 }}>
              CareerPilot Editorial System
            </h1>
            <p style={{ fontSize: '14px', color: '#555555', lineHeight: 1.6, marginBottom: '20px' }}>
              An unexpected display error occurred. Click below to restart your session.
            </p>
            <button
              onClick={() => {
                api.logout();
                window.location.href = '/';
              }}
              style={{
                padding: '12px 28px',
                background: '#2448D8',
                color: '#FFFFFF',
                border: '1.5px solid #171717',
                boxShadow: '3px 3px 0 #171717',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Restart Session
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Resolve the tab identity before rendering private routes or restoring drafts.
api.restoreSession().then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  );
});
