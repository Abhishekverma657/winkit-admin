import React from 'react';
import { ArrowLeft, ShieldCheck, Lock, MapPin, CreditCard, Bell, Mail, Trash2 } from 'lucide-react';

export default function PrivacyPolicyPage({ onBackToHome, onOpenDeleteAccount }) {
  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a', display: 'flex', flexDirection: 'column' }}>
      {/* Top Bar */}
      <header style={{ background: '#0f172a', borderBottom: '1px solid #1e293b', padding: '14px 0', position: 'sticky', top: 0, zIndex: 30 }}>
        <div className="lp-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onBackToHome}
            style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <img src="/winkit_bag_loader.png" alt="Winkit" style={{ height: 36, width: 36, objectFit: 'contain', background: '#fff', borderRadius: 8, padding: 3 }} />
            <div>
              <div style={{ fontWeight: 900, fontSize: 16, color: '#fff', lineHeight: 1.1 }}>Winkit</div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#FDE047' }}>A Unit of ABCONE INTERNATIONAL PRIVATE LIMITED</div>
            </div>
          </button>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button type="button" className="auth-ghost-btn" onClick={onOpenDeleteAccount}>
              <Trash2 size={14} /> Account Deletion
            </button>
            <button type="button" className="auth-ghost-btn" onClick={onBackToHome}>
              <ArrowLeft size={14} /> Back to Home
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="lp-container" style={{ padding: '36px 20px 64px', maxWidth: 920, flex: 1 }}>
        <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #e2e8f0', padding: '32px 28px', boxShadow: '0 8px 30px rgba(15, 23, 42, 0.05)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#f0fdf4', color: '#15803d', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800, marginBottom: 14 }}>
            <ShieldCheck size={15} /> PRIVACY POLICY • WINKIT (com.winkit.online)
          </div>
          <h1 style={{ fontSize: 30, fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>Privacy Policy</h1>
          <p style={{ color: '#64748b', fontSize: 13.5, marginBottom: 24 }}>
            Effective Date: December 27, 2026 &nbsp;•&nbsp; Operated by <strong>ABCONE INTERNATIONAL PRIVATE LIMITED</strong> (winkitmart.com)
          </p>

          <p style={{ fontSize: 14.5, lineHeight: 1.75, color: '#334155', marginBottom: 24 }}>
            ABCONE INTERNATIONAL PRIVATE LIMITED (&ldquo;Winkit&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) operates the Winkit mobile applications (including <strong>Winkit Customer App</strong>, package <code>com.winkit.online</code>, and Delivery Partner App) and the web portal at <strong>https://winkitmart.com</strong>. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our services.
          </p>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lock size={18} color="#e23744" /> 1. Information We Collect
            </h2>
            <ul style={{ paddingLeft: 20, color: '#334155', fontSize: 14, lineHeight: 1.8 }}>
              <li><strong>Account &amp; Contact Information:</strong> Name, mobile phone number, email address, and delivery addresses provided during registration or checkout.</li>
              <li><strong>Location Data:</strong> Approximate and precise GPS location (with your permission) to detect serviceable stores, auto-fill delivery addresses, calculate accurate ETAs, and enable live rider tracking.</li>
              <li><strong>Order &amp; Transaction Details:</strong> Items ordered across Mart, Food, and Print verticals, order history, and payment status. Online payments are processed securely through Razorpay; we do not store your raw credit/debit card numbers, CVV, or UPI PINs.</li>
              <li><strong>Uploaded Print Files:</strong> Documents or images you upload specifically for Print Hub orders, used solely to fulfill your print job.</li>
              <li><strong>Device &amp; Notification Tokens:</strong> Firebase Cloud Messaging (FCM) device tokens and basic device/app diagnostic logs to send real-time order updates and improve reliability.</li>
            </ul>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={18} color="#15803d" /> 2. How We Use Your Information
            </h2>
            <ul style={{ paddingLeft: 20, color: '#334155', fontSize: 14, lineHeight: 1.8 }}>
              <li>To create and authenticate your account using OTP or password-based login.</li>
              <li>To process, pack, print, and deliver your orders accurately to your chosen location.</li>
              <li>To share live delivery status, rider location updates, and transactional alerts via push notifications.</li>
              <li>To verify payments, process refunds, prevent fraud, and comply with applicable Indian tax and regulatory obligations.</li>
              <li>To provide customer support and improve app performance.</li>
            </ul>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CreditCard size={18} color="#2563eb" /> 3. Sharing &amp; Third-Party Services
            </h2>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: '#334155', marginBottom: 8 }}>
              We do not sell your personal data. We share information only as necessary to operate the service:
            </p>
            <ul style={{ paddingLeft: 20, color: '#334155', fontSize: 14, lineHeight: 1.8 }}>
              <li><strong>Store, Restaurant &amp; Delivery Partners:</strong> Your name, delivery address, phone number, and order details are shared with fulfilling stores and assigned riders to complete delivery.</li>
              <li><strong>Payment Gateways (Razorpay):</strong> Used to securely process UPI, card, and wallet payments.</li>
              <li><strong>Google Maps &amp; Routes API:</strong> Used for address geocoding, place autocomplete, and delivery route calculation.</li>
              <li><strong>Firebase (Google LLC):</strong> Used for push notifications (FCM) and app reliability.</li>
            </ul>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={18} color="#ea580c" /> 4. Data Retention, Security &amp; Your Rights
            </h2>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: '#334155', marginBottom: 10 }}>
              We use encrypted HTTPS/TLS connections and access-controlled cloud databases to protect your data. We retain your account data while your account is active. You may request access, correction, or permanent deletion of your account and personal data at any time.
            </p>
            <button
              type="button"
              onClick={onOpenDeleteAccount}
              style={{
                background: '#fef2f2',
                color: '#b91c1c',
                border: '1px solid #fecaca',
                borderRadius: 10,
                padding: '10px 16px',
                fontWeight: 800,
                fontSize: 13.5,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Trash2 size={15} /> Go to Account &amp; Data Deletion Page
            </button>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginBottom: 10 }}>5. Children&apos;s Privacy</h2>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: '#334155' }}>
              Our services are not directed to individuals under the age of 13. We do not knowingly collect personal information from children under 13.
            </p>
          </section>

          <section style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: 18 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: '#0f172a', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Mail size={17} color="#0f172a" /> 6. Contact Us
            </h2>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: '#334155' }}>
              For any privacy questions, grievance redressal, or data requests, contact:<br />
              <strong>ABCONE INTERNATIONAL PRIVATE LIMITED</strong><br />
              NIMS University Rajasthan, Jaipur, India<br />
              Email: <a href="mailto:support@winkitmart.com" style={{ color: '#e23744', fontWeight: 700 }}>support@winkitmart.com</a> &nbsp;|&nbsp; Website: <a href="https://winkitmart.com" style={{ color: '#e23744', fontWeight: 700 }}>https://winkitmart.com</a>
            </p>
          </section>
        </div>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div style={{ fontSize: 13, color: '#cbd5e1', fontWeight: 700 }}>
            Winkit • A Unit of ABCONE INTERNATIONAL PRIVATE LIMITED
          </div>
          <div style={{ fontSize: 12, color: '#94A3B8' }}>
            © {new Date().getFullYear()} ABCONE INTERNATIONAL PRIVATE LIMITED. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
