import React from 'react';

import { LegalDoc } from '../components/LegalDoc';
import { legalUpdated, privacyContent } from '../content/legal';

export default function Privacy() {
  return <LegalDoc title="Privacy Policy" updated={legalUpdated} blocks={privacyContent} />;
}
