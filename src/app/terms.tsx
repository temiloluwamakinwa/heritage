import React from 'react';

import { LegalDoc } from '../components/LegalDoc';
import { legalUpdated, termsContent } from '../content/legal';

export default function Terms() {
  return <LegalDoc title="Terms and Conditions" updated={legalUpdated} blocks={termsContent} />;
}
