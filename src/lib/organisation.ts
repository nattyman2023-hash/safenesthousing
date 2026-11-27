/**
 * The organisation's legal identity. UK company law (the Company, LLP and Business (Names and
 * Trading Disclosures) Regulations 2015) requires a company's website to show its registered name,
 * company number, place of registration and registered office. Keep these in one place so every
 * page, the footer and structured data stay consistent.
 */
export const ORGANISATION = {
  tradingName: 'Safe Nest Housing & Support',
  legalName: 'Safe Nest Housing & Support CIC',
  companyType: 'Community interest company',
  companyNumber: '17229839',
  registeredIn: 'England and Wales',
  registeredOffice: ['Suite 4, Das Financials Ltd', 'Unity Business Centre', '26 Roundhay Road', 'Leeds, West Yorkshire', 'LS7 1AB'],
  postalAddress: { streetAddress: 'Suite 4, Das Financials Ltd, Unity Business Centre, 26 Roundhay Road', addressLocality: 'Leeds', addressRegion: 'West Yorkshire', postalCode: 'LS7 1AB', addressCountry: 'GB' },
  email: 'contact@safenesthousing.org.uk',
  phone: '0113 460 1358',
  phoneHref: 'tel:01134601358'
} as const;

export const REGISTERED_OFFICE_ONE_LINE = ORGANISATION.registeredOffice.join(', ');
