import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './i18n/config'
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { ErrorBoundary } from "./ErrorBoundary.jsx";

import { LanguageProvider } from "./lib/LanguageContext.jsx";

const convexUrl = import.meta.env.VITE_CONVEX_URL;

if (!convexUrl) {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto', marginTop: '50px' }}>
      <h1 style={{ color: '#d93025' }}>Configuration Error</h1>
      <p>The application failed to start because the Convex URL is missing.</p>
      <p><strong>Fix for Vercel:</strong> Go to your Vercel Project Dashboard &rarr; Settings &rarr; Environment Variables, and add:</p>
      <pre style={{ background: '#f1f3f4', padding: '1rem', borderRadius: '8px', overflowX: 'auto' }}>
VITE_CONVEX_URL=https://your-convex-url.convex.cloud
      </pre>
      <p>Then redeploy your application.</p>
    </div>
  );
} else {
  const convex = new ConvexReactClient(convexUrl);

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <ConvexAuthProvider client={convex}>
        <LanguageProvider>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </LanguageProvider>
      </ConvexAuthProvider>
    </React.StrictMode>,
  )
}
