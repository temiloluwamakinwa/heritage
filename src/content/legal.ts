// Content for the in-app Terms and Conditions and Privacy Policy screens.
// Kept as structured data (not markdown) so it renders with the app's own
// design system on both mobile and web, with no extra parsing library.
//
// NOTE: the bracketed placeholders below ([Operating entity name], [Registered
// address], [Support email], [Effective date]) must be filled in with real
// values before this is treated as a finished legal document. See the
// "MyRoots — Terms and Conditions" and "MyRoots — Privacy Policy" Claude Docs
// for the drafting notes and disclaimer this content was adapted from.

export type LegalBlock =
  | { type: 'notice'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'note'; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] };

export const legalUpdated = '[Effective date]';

export const termsContent: LegalBlock[] = [
  {
    type: 'notice',
    text:
      'Not legal advice. This draft was prepared with AI assistance to give MyRoots a complete, properly structured starting point. It is not a substitute for advice from a qualified solicitor. Please have a lawyer review this before you publish it or submit it to the App Store / Play Store, especially the governing law, liability and data protection sections, which depend on where your company is registered and where your users live.',
  },
  { type: 'heading', text: '1. Introduction and acceptance' },
  {
    type: 'paragraph',
    text:
      'These Terms and Conditions ("Terms") govern access to and use of the MyRoots mobile and web application (the "App" or "Service"), operated by [Operating entity name] ("MyRoots", "we", "us", "our"). MyRoots lets people record spoken family stories in Yoruba, Igbo, Hausa, Nigerian Pidgin or English, turns those recordings into text and English translations with the help of third-party AI tools, and compiles them into a private family storybook.',
  },
  {
    type: 'paragraph',
    text:
      'By creating an account, joining or creating a family circle, or otherwise using the App, you agree to these Terms and to our Privacy Policy, which is incorporated by reference. If you do not agree, do not use the App.',
  },
  { type: 'paragraph', text: 'These Terms were last updated on [Effective date].' },

  { type: 'heading', text: '2. Eligibility and accounts' },
  {
    type: 'paragraph',
    text:
      'You must be at least 18 years old to create a MyRoots account. MyRoots is built for an adult child, grandchild or other relative to record stories with, and on behalf of, older family members; the storytellers whose voices you record do not need their own account.',
  },
  { type: 'paragraph', text: 'You are responsible for:' },
  {
    type: 'bullets',
    items: [
      'providing accurate information when you register;',
      'keeping your login details confidential, and for all activity under your account;',
      'telling us promptly if you believe your account has been accessed without authorization.',
    ],
  },
  {
    type: 'paragraph',
    text:
      'We may suspend or close an account that breaches these Terms, that we reasonably believe was created fraudulently, or that has been inactive for an extended period, with notice where practical.',
  },

  { type: 'heading', text: "3. Family circles and other people's content" },
  {
    type: 'paragraph',
    text:
      'A "family circle" is a private group you create or join with an invite code, used to share recordings, transcripts, translations and the finished storybook with the people you choose. Anyone you invite into a family circle can view (and, so that transcripts and translations can be corrected together, edit) the stories in that circle, in line with the roles described in our Privacy Policy.',
  },
  {
    type: 'paragraph',
    text:
      "Because MyRoots is designed for recording other people (most often parents or grandparents, who are often not account holders themselves), you confirm that, before you record or upload someone else's voice, name or story:",
  },
  {
    type: 'bullets',
    items: [
      'you have told that person what MyRoots is and how their recording will be used, stored and processed, including by the third-party transcription and translation services described in Section 7; and',
      'you have their permission to do so, or you are their parent, guardian, or otherwise have the lawful authority to consent on their behalf.',
    ],
  },
  {
    type: 'paragraph',
    text:
      "You are responsible for the accuracy of information you add to a story (such as a storyteller's name), and for making sure you have the right to share any recording you upload.",
  },

  { type: 'heading', text: '4. Your content and license to us' },
  {
    type: 'paragraph',
    text:
      '"Your Content" means the audio recordings, transcripts, translations, storyteller names, prompts, titles and any other material you or your family circle add to the App.',
  },
  {
    type: 'paragraph',
    text:
      'You, or the family circle that created it, retain ownership of Your Content. You grant MyRoots a limited, non-exclusive license to host, store, process, reproduce and transmit Your Content solely in order to:',
  },
  {
    type: 'bullets',
    items: [
      "provide the App's features to you and the members of your family circle, such as generating a transcript, a translation, and a PDF storybook;",
      'send audio to the third-party transcription provider and text to the third-party translation provider described in Section 7, so those steps can be carried out;',
      'back up and secure the Service.',
    ],
  },
  {
    type: 'paragraph',
    text:
      'We do not claim ownership of Your Content, and we will not sell it or use it to train AI models without your separate, explicit consent. You may delete a story, leave a family circle, or ask us to delete your account and associated content at any time, as described in our Privacy Policy.',
  },

  { type: 'heading', text: '5. Acceptable use' },
  { type: 'paragraph', text: 'You agree not to use MyRoots to:' },
  {
    type: 'bullets',
    items: [
      "upload or record someone's voice, likeness or personal story without the right to do so (see Section 3);",
      "upload unlawful, defamatory, hateful, or sexually explicit material, or content that infringes someone else's intellectual property or privacy rights;",
      "attempt to access another family circle's data, or probe, scan or interfere with the Service's security;",
      'reverse engineer, resell, sublicense, or use the App to build a competing product;',
      'use the App in a way that breaches any applicable law.',
    ],
  },
  { type: 'paragraph', text: 'We may remove content or suspend access where we reasonably believe this section has been breached.' },

  { type: 'heading', text: '6. AI-generated transcripts and translations' },
  {
    type: 'paragraph',
    text:
      'Transcripts and English translations in MyRoots are first drafted automatically by third-party speech-to-text and AI language tools, and are clearly marked as machine-generated until a family member has reviewed and corrected them ("Checked by family"). Machine drafts can misspell names, mishear words (especially in tonal languages like Yoruba, Igbo and Hausa), mistranslate idioms and proverbs, or omit content.',
  },
  {
    type: 'paragraph',
    text:
      'MyRoots does not guarantee that any transcript, translation or generated storybook is accurate or complete. You are responsible for reviewing and correcting a story before relying on it, sharing it outside your family circle, or having it printed.',
  },

  { type: 'heading', text: '7. Third-party services' },
  { type: 'paragraph', text: 'MyRoots relies on third-party providers to operate, including:' },
  {
    type: 'bullets',
    items: [
      'Supabase: database, authentication, and private file storage, hosted in the EU (eu-west-1);',
      'a speech-to-text provider: used to produce draft transcripts from your audio recordings;',
      "Anthropic's Claude: used to produce draft English translations;",
      'Expo/EAS: used to build and host the web and mobile app;',
      'the Apple App Store and Google Play, where applicable, for distributing the mobile app.',
    ],
  },
  {
    type: 'paragraph',
    text:
      "These providers process data strictly to perform the function described, under their own terms and their privacy commitments to us. We choose providers that we believe handle data responsibly, but we are not responsible for outages or issues caused solely by a third-party provider's service.",
  },

  { type: 'heading', text: '8. Intellectual property in the App' },
  {
    type: 'paragraph',
    text:
      'Other than Your Content, the MyRoots name, logo, app design, source code and all related intellectual property belong to [Operating entity name] or its licensors. You may not copy, modify, or distribute any part of the App itself without our written permission.',
  },

  { type: 'heading', text: '9. Fees' },
  {
    type: 'paragraph',
    text:
      'MyRoots is currently offered free of charge, as a beta. We may introduce paid plans or usage limits in the future; if we do, we will give you reasonable notice and update these Terms to describe pricing, billing and cancellation before any charge applies to you.',
  },

  { type: 'heading', text: '10. Disclaimers and limitation of liability' },
  {
    type: 'paragraph',
    text:
      '"As is" and "as available". To the fullest extent permitted by law, we disclaim all warranties, express or implied, including that the App will be uninterrupted, error-free, or that any transcript, translation or storybook will be accurate.',
  },
  {
    type: 'paragraph',
    text:
      'To the fullest extent permitted by law, MyRoots and its operators will not be liable for indirect, incidental or consequential losses, or for loss of data, arising from your use of the App. Nothing in these Terms limits liability where the law does not allow it to be limited: for example, for death or personal injury caused by negligence, or for fraud.',
  },

  { type: 'heading', text: '11. Termination' },
  {
    type: 'paragraph',
    text:
      'You may stop using MyRoots and delete your account at any time. We may suspend or terminate your access if you materially breach these Terms, or discontinue the Service with reasonable notice. On termination, Sections 4 (ownership), 10 (disclaimers and liability) and 13 (governing law) survive.',
  },

  { type: 'heading', text: '12. Changes to these Terms' },
  {
    type: 'paragraph',
    text:
      'We may update these Terms from time to time: for example, to reflect a new feature, a new third-party provider, or a change in the law. We will post the updated Terms in the App with a new "last updated" date, and where a change is material we will give you reasonable notice before it takes effect. Continuing to use MyRoots after a change takes effect means you accept the updated Terms.',
  },

  { type: 'heading', text: '13. Governing law and disputes' },
  {
    type: 'paragraph',
    text:
      'These Terms are governed by the laws of England and Wales, and any dispute will be subject to the exclusive jurisdiction of the courts of England and Wales, unless your local law gives you additional rights as a consumer that cannot be waived.',
  },
  {
    type: 'note',
    text:
      'Update this section if MyRoots is operated from, or primarily serves users in, a different country; the governing law should usually match where the operating entity is registered.',
  },

  { type: 'heading', text: '14. Contact' },
  { type: 'paragraph', text: 'Questions about these Terms can be sent to [Support email].' },
];

export const privacyContent: LegalBlock[] = [
  {
    type: 'notice',
    text:
      'Not legal advice. This draft was prepared with AI assistance to give MyRoots a complete, properly structured starting point. It is not a substitute for advice from a qualified solicitor or data protection professional. Please have it reviewed before publishing, especially the sections on legal basis, international transfers and your rights, which depend on where your company is registered and where your users are based.',
  },
  { type: 'heading', text: '1. Who we are and scope' },
  {
    type: 'paragraph',
    text:
      'This Privacy Policy explains how [Operating entity name] ("MyRoots", "we", "us", "our") collects, uses, shares and protects personal data when you use the MyRoots mobile and web app (the "App").',
  },
  {
    type: 'paragraph',
    text:
      'MyRoots helps a family member record spoken stories (often from a parent or grandparent) in Yoruba, Igbo, Hausa, Nigerian Pidgin or English, turns them into text and an English translation, and compiles them into a private family storybook shared within a "family circle" of your choosing.',
  },
  {
    type: 'paragraph',
    text:
      'This policy applies to everyone who uses the App, and to the personal data of people whose stories are recorded through it, even where that person is not themselves a registered user (see Section 9).',
  },
  { type: 'paragraph', text: 'This policy was last updated on [Effective date].' },

  { type: 'heading', text: '2. What personal data we collect' },
  {
    type: 'table',
    headers: ['Category', 'Examples', 'Source'],
    rows: [
      ['Account data', 'Email address, password (encrypted), account creation date', 'You, when you sign up'],
      [
        'Family circle data',
        'Family circle name, invite code, who created it, who joined and when, member role',
        'You and your family circle',
      ],
      [
        'Recordings and content',
        "Audio recordings, storyteller's name, language, prompt/question answered, machine-generated transcript, human-corrected transcript, English translation, story title and chapter",
        'You, when you record or upload a story',
      ],
      ['Technical data', 'Device type, app version, crash and error logs', 'Generated automatically by the app'],
      ['Sign-in security data', 'Internet (IP) address, time, and a scrambled form of the email address for unsuccessful sign-in attempts, kept for about a day', 'Generated when a sign-in fails'],
    ],
  },
  {
    type: 'paragraph',
    text: 'We do not knowingly collect payment card details, government ID numbers, or health data through the App.',
  },

  { type: 'heading', text: '3. How we use your data' },
  { type: 'paragraph', text: 'We use personal data to:' },
  {
    type: 'bullets',
    items: [
      'create and manage your account and family circle, and let members join with an invite code;',
      'turn your audio recordings into a draft transcript, using a third-party speech-to-text service;',
      "turn transcripts into a draft English translation, using Anthropic's Claude;",
      'let you and your family circle review, correct and discuss stories together;',
      'generate the PDF family storybook you export;',
      'keep the App secure, diagnose problems, and improve its reliability.',
    ],
  },
  {
    type: 'paragraph',
    text: 'We do not use your recordings, transcripts or translations to train AI models, and we do not sell personal data to third parties.',
  },

  { type: 'heading', text: '4. Our legal bases for processing' },
  { type: 'paragraph', text: 'Where data protection law (such as UK/EU GDPR) applies, we rely on:' },
  {
    type: 'bullets',
    items: [
      "Contract: processing your account, family circle and story data is necessary to provide the App you've signed up to use;",
      "Consent: for recording and processing a storyteller's voice and personal story, which you confirm you have obtained (see Section 9);",
      'Legitimate interests: for keeping the App secure, diagnosing technical problems, and improving the Service, balanced against your rights;',
      'Legal obligation: where we must keep or disclose data to comply with the law.',
    ],
  },
  {
    type: 'note',
    text:
      'If MyRoots is not aimed at UK/EU users, this section can be simplified or removed; a solicitor should confirm which privacy laws actually apply to your users.',
  },

  { type: 'heading', text: '5. Who we share data with' },
  { type: 'paragraph', text: 'We share personal data only with the service providers needed to run MyRoots, each acting on our instructions:' },
  {
    type: 'table',
    headers: ['Provider', 'What they process', 'Why'],
    rows: [
      ['Supabase', 'Account data, family circle data, recordings, transcripts, translations', 'Database, authentication and private file storage'],
      ['Our speech-to-text provider', 'Audio recordings', 'To produce a draft transcript'],
      ['Anthropic (Claude)', 'Transcript text', 'To produce a draft English translation'],
      ['Expo/EAS', 'Technical/app data', 'To build and host the web and mobile app'],
      ['GitHub', 'Nightly backup copies of account data, family circle data, recordings, transcripts and translations, in a private repository', 'To recover your stories if our main database is lost'],
      ['Cloudflare', 'Internet (IP) address and browser details on the sign-in screens, when the "not a robot" check is switched on', 'To block automated sign-in attempts'],
      ['Apple / Google', 'Account identifiers needed for app distribution', 'App Store / Play Store delivery, where applicable'],
    ],
  },
  {
    type: 'paragraph',
    text:
      'Members of your own family circle can see and, so transcripts can be corrected together, edit the stories in that circle; this is a core feature of the App, not a third-party disclosure.',
  },
  {
    type: 'paragraph',
    text:
      'We will also disclose data where required by law, to protect the rights, safety or property of MyRoots or others, or as part of a merger, acquisition or sale of assets (with notice to you where required).',
  },

  { type: 'heading', text: '6. International data transfers' },
  {
    type: 'paragraph',
    text:
      'Our primary database and storage are hosted in the EU (eu-west-1). Some of our service providers, including GitHub, Cloudflare, our speech-to-text provider and Anthropic, may process data in the United States or other countries outside the UK/EEA. Where this happens, we rely on appropriate safeguards recognized under applicable data protection law, such as Standard Contractual Clauses, to protect your data when it is transferred internationally.',
  },
  {
    type: 'note',
    text: "Confirm each provider's actual safeguard mechanism (e.g. their Data Processing Addendum) before publishing this section.",
  },

  { type: 'heading', text: '7. Data retention' },
  {
    type: 'paragraph',
    text:
      'We keep your account, family circle and story data for as long as your account is active, so that your family storybook remains available. If you delete your account, we will delete or anonymize your personal data within [30/90] days, except where we are required to keep it for longer by law, or where it exists in backups that are deleted on a routine cycle.',
  },
  {
    type: 'paragraph',
    text: 'If you delete a single story, its recording, transcript and translation are removed from active storage; it stays in our nightly backups until they are rotated, which takes about 14 days.',
  },

  { type: 'heading', text: '8. Security' },
  { type: 'paragraph', text: 'We take reasonable technical and organizational measures to protect your data, including:' },
  {
    type: 'bullets',
    items: [
      'recordings and story data are stored in a private storage bucket that only members of your own family circle can access;',
      "database-level access rules (row-level security) enforce that a family circle's data is visible only to its members;",
      'all data in transit between the App and our servers is encrypted (HTTPS);',
      "invite codes use a long, hard-to-guess format, and a family circle's owner can regenerate a code at any time if it is shared by mistake.",
    ],
  },
  { type: 'paragraph', text: 'No method of transmission or storage is 100% secure, and we cannot guarantee absolute security.' },

  { type: 'heading', text: '9. Recording other people' },
  {
    type: 'paragraph',
    text:
      "MyRoots is designed for recording someone else's voice and story, most often a parent or grandparent who is not themselves a registered user of the App. If you record or upload another person's voice, name or story:",
  },
  {
    type: 'bullets',
    items: [
      'you are responsible for telling them what MyRoots is, and that their recording will be stored, and processed by the third-party transcription and translation services described in Section 5;',
      'you are responsible for obtaining their permission, or for having the lawful authority to act on their behalf (for example, as a parent or legal guardian);',
      "that person can ask you, as the family circle member who recorded them, to have their story corrected or removed; you or your family circle's owner can then delete it from the App.",
    ],
  },
  {
    type: 'paragraph',
    text:
      'We do not have a direct relationship with storytellers who are not registered users, so requests to exercise the rights in Section 11 on their behalf should generally come through the family circle member who recorded them, or directly to us at [Support email] where appropriate.',
  },

  { type: 'heading', text: "10. Children's privacy" },
  {
    type: 'paragraph',
    text:
      'MyRoots requires account holders to be at least 18. The App is not directed at children, and we do not knowingly collect personal data from children as account holders.',
  },
  {
    type: 'paragraph',
    text:
      'Storytellers whose voices are recorded (often a parent or grandparent) are frequently not account holders, and in some cases could be a minor whose story a parent or guardian is recording. The family circle member who records them is responsible for having the lawful authority to do so and for the welfare of any minor involved.',
  },

  { type: 'heading', text: '11. Your rights' },
  { type: 'paragraph', text: 'Depending on where you live, you may have the right to:' },
  {
    type: 'bullets',
    items: [
      'access the personal data we hold about you;',
      'correct inaccurate data;',
      'delete your data ("right to be forgotten"), subject to the retention exceptions in Section 7;',
      'export your data in a portable format;',
      'object to or restrict certain processing;',
      'withdraw consent at any time, where processing relies on consent, without affecting processing already carried out.',
    ],
  },
  {
    type: 'paragraph',
    text:
      "To exercise any of these rights, contact us at [Support email]. We may need to verify your identity before acting on a request. If you are not satisfied with our response, you have the right to complain to your local data protection authority (in the UK, the Information Commissioner's Office).",
  },

  { type: 'heading', text: '12. Cookies and analytics' },
  {
    type: 'paragraph',
    text:
      'MyRoots does not currently use third-party advertising cookies or trackers. The App may use essential technical identifiers (such as a session or authentication token) needed to keep you signed in and to operate securely.',
  },
  { type: 'note', text: 'Update this section if you add analytics, crash reporting or marketing tools in the future, and name them here.' },

  { type: 'heading', text: '13. Changes to this policy' },
  {
    type: 'paragraph',
    text:
      'We may update this Privacy Policy from time to time, for example to reflect a new feature or a new service provider. We will post the updated policy in the App with a new "last updated" date, and where a change is material we will give you reasonable notice before it takes effect.',
  },

  { type: 'heading', text: '14. Contact and data controller' },
  {
    type: 'paragraph',
    text:
      '[Operating entity name] is the data controller for the personal data described in this policy. Questions, requests or complaints about this policy can be sent to [Support email], or by post to [Registered address].',
  },
];
