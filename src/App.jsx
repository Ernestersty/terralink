import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Auth from './pages/Auth';
import BuyerDashboard from './pages/BuyerDashboard';
import SellerDashboard from './pages/SellerDashboard';
import LegalPages from './pages/LegalPages';

export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [legalPage, setLegalPage] = useState(null);
  const [cookieChoice, setCookieChoice] = useState(() => {
    try { return localStorage.getItem('terralink-third-party-choice'); }
    catch { return null; }
  });

  useEffect(() => {
    let active = true;
    const checkUserSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (active && session?.user) {
          setUser(session.user);
          await fetchUserRole(session.user.id, session.user);
        }
      } catch (error) {
        console.error('Could not restore the sign-in session:', error);
      } finally {
        if (active) setInitializing(false);
      }
    };
    checkUserSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser(session.user);
        await fetchUserRole(session.user.id, session.user);
      } else {
        setUser(null);
        setRole(null);
      }
      if (active) setInitializing(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchUserRole = async (userId, userObject) => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();
      setRole(data?.role || userObject.user_metadata?.role || 'buyer');
    } catch {
      setRole(userObject.user_metadata?.role || 'buyer');
    }
  };

  const saveCookieChoice = (choice) => {
    try { localStorage.setItem('terralink-third-party-choice', choice); }
    catch { /* The choice remains active for this page view if storage is unavailable. */ }
    setCookieChoice(choice);
    if (choice === 'rejected') window.location.reload();
  };

  const footer = (
    <footer className="terralink-legal-footer">
      <nav aria-label="Legal information">
        <button type="button" onClick={() => setLegalPage('privacy')}>Privacy</button>
        <button type="button" onClick={() => setLegalPage('terms')}>Terms</button>
        <button type="button" onClick={() => setLegalPage('cookies')}>Cookie Notice</button>
        <button type="button" onClick={() => setLegalPage('dmca')}>Copyright / DMCA</button>
        <button type="button" onClick={() => { try { localStorage.removeItem('terralink-third-party-choice'); } catch {} window.location.reload(); }}>Cookie Preferences</button>
      </nav>
      <span>© {new Date().getFullYear()} [COMPANY LEGAL NAME]</span>
    </footer>
  );

  if (initializing) {
    return <div style={{ background: '#0A0F1E', color: '#E8DFC8', minHeight: '100vh', display: 'grid', placeItems: 'center' }}>Loading TerraLink...</div>;
  }

  let content;
  if (legalPage) {
    content = <LegalPages page={legalPage} onBack={() => setLegalPage(null)} />;
  } else if (!user) {
    content = <Auth onNavigate={setLegalPage} onAuthSuccess={(authenticatedUser, authenticatedRole) => {
      setUser(authenticatedUser);
      setRole(authenticatedRole);
    }} />;
  } else {
    content = role === 'seller' ? <SellerDashboard allowThirdParty={cookieChoice === 'accepted'} /> : <BuyerDashboard allowThirdParty={cookieChoice === 'accepted'} />;
  }

  return (
    <>
      {content}
      {footer}
      {!cookieChoice && !legalPage && (
        <aside className="third-party-consent" role="dialog" aria-label="Privacy choices">
          <div>
            <strong>Privacy choices</strong>
            <p>No analytics, advertising or session-replay tools were found in the inspected code. This choice is saved in your browser for future optional tools. Google Maps is separate and only loads after you click a map-specific button.</p>
          </div>
          <div className="third-party-consent-actions">
            <button type="button" onClick={() => saveCookieChoice('accepted')}>Accept</button>
            <button type="button" onClick={() => saveCookieChoice('rejected')}>Reject</button>
          </div>
        </aside>
      )}
    </>
  );
}
