import type { APIRoute } from 'astro';
import { lodgeConfig } from '../config/lodge';
import { getProgramsData, getOfficersData } from '../lib/data';

export const GET: APIRoute = () => {
  const { communitiesServed } = getProgramsData();
  const { committees } = getOfficersData();
  const lines = [
    `# ${lodgeConfig.name}`,
    '',
    `> Instituted ${lodgeConfig.instituted}. ${lodgeConfig.address.full}.`,
    '',
    '## Key Pages & Services',
    `- Home: ${lodgeConfig.url}/`,
    `- Upstairs Function Hall Rentals (175 seats, elevator/ADA, weddings, showers, bereavement collations): ${lodgeConfig.url}/hall-rentals/`,
    `- Veterans Services: ${lodgeConfig.url}/veterans/`,
    `- Community Charity, Seniors & Youth: ${lodgeConfig.url}/community/`,
    `- Dream Come True Fund (10 South Shore towns): ${lodgeConfig.url}/dream-come-true/`,
    `- Elks Riders 2232 Association: ${lodgeConfig.url}/elks-riders/`,
    `- Members Lounge & Kitchen: ${lodgeConfig.url}/lounge/`,
    `- Officers, Trustees & Committees: ${lodgeConfig.url}/officers/`,
    `- Join Lodge #2232: ${lodgeConfig.url}/join/`,
    '',
    '## Contacts',
    `- Function Hall Manager (${lodgeConfig.contacts.managerName}): ${lodgeConfig.contacts.managerPhoneDisplay} | ${lodgeConfig.contacts.managerEmail}`,
    `- Lodge Office: ${lodgeConfig.contacts.officePhoneDisplay}`,
    `- Secretary (${lodgeConfig.contacts.secretaryName}): ${lodgeConfig.contacts.secretaryEmail}`,
    `- Elks Riders: ${lodgeConfig.contacts.ridersEmail}`,
    `- Dream Come True Fund: ${lodgeConfig.contacts.dctEmail} | ${lodgeConfig.externalLinks.dctSite}`,
    '',
    `## Communities Served: ${communitiesServed.join(', ')}`,
    '',
    '## Active Lodge Committees',
    ...committees.map((c) => `- ${c.committee} (${c.schedule})`),
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
