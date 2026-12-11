import React from 'react';

const pageContent = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      ['Status and organisation', 'DRAFT — NOT LEGAL ADVICE. This page is not ready for publication. Replace every bracketed placeholder and have qualified counsel review it before launch. Controller/operator: [COMPANY LEGAL NAME]. Privacy contact: [PRIVACY CONTACT EMAIL].'],
      ['Information visible in the current application code', 'The application currently uses Supabase authentication for account email and password; a profiles record for account ID, role and email; seller property records including title, location, price, description, coordinates and image URL; seller payout details; and payment-attempt records including amount, selected method, optional mobile-wallet number, status and transaction reference. Confirm the actual database schema and retention before publication.'],
      ['Service providers and external connections', 'The application uses Supabase at https://dbbctrmjnbqvshdlkjld.supabase.co for authentication, database and storage services. Google Maps JavaScript API is requested only after a user actively chooses to load a map; Google may receive connection and device data when that happens. Current source code contains no identified analytics or session-replay SDK.'],
      ['First page load', 'When logged out, the initial page reads the local sign-in session and the inspected code does not request a third-party analytics or advertising service. When a saved session exists, the app requests the user profile from dbbctrmjnbqvshdlkjld.supabase.co. Sign-in, registration, database and storage actions also use this Supabase project. Google Fonts imports have been removed. Google Maps is not loaded automatically; the user must choose to load it. Confirm production network traffic with a browser network audit before publishing this statement.'],
      ['Children', 'TerraLink is a real-estate marketplace and is not intended for children under 13. Users under 13 are blocked from creating an account. A parent or guardian may contact [PARENT/PRIVACY CONTACT EMAIL] to request review or deletion of information. Do not publish until the contact is configured and backend age controls are reviewed.'],
      ['Cookies and local storage', 'The application stores the optional third-party preference in browser local storage. Supabase authentication may use browser storage to maintain a signed-in session. Confirm exact cookie and storage behavior in production and update this notice accordingly.'],
      ['Retention, rights, international transfers and complaints', '[COMPANY LEGAL NAME] must specify applicable retention periods, legal bases, user rights, complaint authority, transfer safeguards, recipients and the countries in which the service is offered. Do not publish without legal review.'],
      ['Account and data deletion', 'To request account or personal-data deletion, contact [PRIVACY CONTACT EMAIL] from the email address associated with the account. The operator must verify the request, identify associated records, process eligible deletion requests and explain any legally required retention. The current application does not yet provide automated deletion.']
    ]
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      ['Status', 'DRAFT — NOT LEGAL ADVICE. Replace all placeholders and obtain legal review before publication. Contracting entity: [COMPANY LEGAL NAME]. Registered address: [COMPANY POSTAL ADDRESS]. Contact: [LEGAL CONTACT EMAIL]. Governing law and dispute forum: [GOVERNING LAW AND VENUE — LAWYER TO COMPLETE].'],
      ['Eligibility', 'TerraLink is a real-estate marketplace and is not intended for children under 13. Users under 13 may not create accounts.'],
      ['Listings and user content', 'Users are responsible for ensuring they have the rights and authority to submit property descriptions, images and other content. Report suspected infringement through the Copyright / DMCA page.'],
      ['Payments and offers', 'The current application records an offer/payment attempt as pending. The code states that no payment provider is connected and no funds move through this flow. Do not represent a pending record as a completed payment or escrow service. Actual payment, escrow, brokerage, agency, commission, consumer and property transaction terms require lawyer review and must be updated when a provider is integrated.'],
      ['Account closure and deletion', 'Account/data deletion requests: [PRIVACY CONTACT EMAIL]. The operator must complete the deletion workflow and confirm applicable record-retention exceptions before this page is published.'],
      ['Copyright notices', 'Copyright complaints and counter-notices: [DMCA AGENT EMAIL AND POSTAL ADDRESS]. Repeat-infringer policy and notice handling must be operational before claiming DMCA safe-harbor compliance.']
    ]
  },
  cookies: {
    title: 'Cookie and Storage Notice',
    sections: [
      ['Status', 'DRAFT — verify production behavior before publication. Contact: [PRIVACY CONTACT EMAIL].'],
      ['Current application storage', 'The current code uses Supabase authentication session storage and local browser storage for the optional third-party preference. No analytics or session-replay SDK was identified in the inspected repository.'],
      ['Optional third-party maps', 'Google Maps is not loaded automatically. A user must choose to load a map. When loaded, Google Maps may make requests to Google-controlled domains and process connection/device data under Google terms and policies.'],
      ['Your choice', 'Use the Cookie Preferences link in the footer to change the optional third-party preference. This setting does not sign you out or disable essential authentication.']
    ]
  },
  dmca: {
    title: 'Copyright and DMCA',
    sections: [
      ['Status', 'DRAFT — the operational notice, removal, logging, counter-notice and repeat-infringer workflow is not yet connected to an administrator case-management system. Do not claim DMCA safe-harbor qualification until counsel verifies eligibility and the workflow is live.'],
      ['Designated agent', 'DMCA agent: [DMCA AGENT FULL NAME]. Organisation: [COMPANY LEGAL NAME]. Address: [DMCA AGENT POSTAL ADDRESS]. Telephone: [DMCA AGENT PHONE]. Email: [DMCA AGENT EMAIL]. These details must match the Copyright Office designation.'],
      ['Takedown notices', 'Send a notice to [DMCA AGENT EMAIL] with the copyrighted work identified, the allegedly infringing material and its location, your contact details, the required good-faith statement, the required accuracy/authority statement and your physical or electronic signature. A lawyer must review this notice procedure and the statutory requirements before publication.'],
      ['Counter-notices', 'A counter-notice must be sent to [DMCA AGENT EMAIL] and include the information and statements required by applicable law. The operator must follow the statutory forwarding, restoration and timing process after legal review.'],
      ['Repeat infringement', '[COMPANY LEGAL NAME] must adopt, publish and reasonably implement a repeat-infringer policy, keep reliable notice records and apply it consistently. The policy and decision process require legal review.'],
      ['Report form', 'A public report form and administrator removal/notice log are not yet connected. Until implemented, reports must be sent to [DMCA AGENT EMAIL].']
    ]
  }
};

export default function LegalPages({ page = 'privacy', onBack }) {
  const content = pageContent[page] || pageContent.privacy;
  return (
    <main className="legal-page" aria-labelledby="legal-page-title">
      <button type="button" className="legal-back" onClick={onBack}>← Back to TerraLink</button>
      <p className="legal-draft-warning">DRAFT — REQUIRES BUSINESS DETAILS AND LAWYER REVIEW</p>
      <h1 id="legal-page-title">{content.title}</h1>
      <p className="legal-updated">Draft prepared 12 December 2026 · Not approved for publication</p>
      {content.sections.map(([heading, body]) => (
        <section className="legal-section" key={heading}>
          <h2>{heading}</h2>
          <p>{body}</p>
        </section>
      ))}
      {page === 'dmca' && (
        <section className="legal-section">
          <h2>Submit a copyright report</h2>
          <p>Use this form to prepare a report email. It does not automatically remove content or create an administrator case until the DMCA intake system is connected.</p>
          <form onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const subject = encodeURIComponent('Copyright report for TerraLink');
            const body = encodeURIComponent(
              'Reporter: ' + form.get('reporter') + '\nContact: ' + form.get('contact') +
              '\nWork claimed: ' + form.get('work') + '\nContent URL: ' + form.get('url') +
              '\nDetails: ' + form.get('details') +
              '\n\nI understand that this report must contain the legally required statements and signature.'
            );
            window.location.href = 'mailto:[DMCA AGENT EMAIL]?subject=' + subject + '&body=' + body;
          }}>
            <label>Full name<input name="reporter" required /></label>
            <label>Contact email<input name="contact" type="email" required /></label>
            <label>Copyrighted work<input name="work" required /></label>
            <label>Link to the content<input name="url" type="url" required /></label>
            <label>Details<textarea name="details" required rows="4" /></label>
            <button type="submit">Prepare report email</button>
          </form>
        </section>
      )}
      {page === 'privacy' && (
        <section className="legal-section" id="deletion">
          <h2>Request account or data deletion</h2>
          <p>Contact [PRIVACY CONTACT EMAIL] from your account email. Automated deletion is not yet implemented; requests require manual handling and verification.</p>
        </section>
      )}
    </main>
  );
}
