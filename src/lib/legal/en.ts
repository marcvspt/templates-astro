export default {
  title: 'Legal information',
  summary: 'Browsing terms, privacy and device use.',
  draft: 'Unapproved draft',
  date: 'Last editorial review',
  operator: 'Operator',
  controller: 'Data controller',
  reserved: 'All rights reserved',
  scroll: 'Astro may store scroll positions in browser history and in sessionStorage for the tab session to restore them when you return.',
  theme: 'The theme follows your system without saving a choice.',
  limit: 'On demand, each instance counts requests per IP in memory and temporarily rejects excess requests (HTTP 429). Window in seconds',
  terms: {
    title: 'Terms and conditions',
    parts: [
      ['Purpose and scope', 'Public access to this website’s pages.'],
      ['Conditions of use', 'Respect third-party rights and avoid disrupting the service.'],
      ['Content and intellectual property', 'Any code licence does not in itself grant rights over content or trademarks or govern service access.'],
      ['Availability and liability', 'Interruptions may occur. Mandatory statutory rights remain unaffected.'],
      ['Changes and contact', 'Check the review date and direct questions to the operator above.'],
    ],
  },
  privacy: {
    title: 'Privacy notice',
    parts: [
      ['Controller and contact', 'Use the controller’s contact details above to exercise your rights.'],
      ['Data, purposes and legal bases', 'Your browser sends the server your IP and the requested path to deliver the page. Without this request the page cannot be displayed.'],
      ['Recipients and transfers', 'The host receives the request. External services receive a separate request when you follow their links.'],
      ['Retention', 'Transmission lasts for the response. Server logs require a separate assessment.'],
      ['Rights and complaints', 'Specify your request and details to locate your data. Under the GDPR you can request access, correction, erasure, restriction and, where applicable, objection, portability or withdrawal of consent without retroactive effect. A response is due within one month, extendable by two with reasons given in the first month. You may complain to the authority where you live, work or where the infringement occurred in the EU.'],
      ['Automated decisions', 'The application does not profile visitors or make automated decisions with legal or similarly significant effects.'],
    ],
  },
  cookies: {
    title: 'Cookies and local storage',
    parts: [
      ['What we use', 'Browsing does not require storing preferences in your browser.'],
      ['Inventory', 'The code review found no HTTP cookies or use of localStorage. Infrastructure requires separate review.'],
      ['How to manage your preferences', 'Block or clear site data in your browser. This does not delete server logs.'],
    ],
  },
} as const;
