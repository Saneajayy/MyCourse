import { describe, it, expect } from 'vitest';
import {
  evaluateAuthBotCheck,
  isGibberishBotName,
  isDotStuffedGmail,
  checkBotUserAgent,
} from '../common/security/bot-guard.js';

describe('Auth Anti-Bot & Email-Bombing Guard', () => {
  it('catches filled honeypot fields', () => {
    const res = evaluateAuthBotCheck({
      email: 'student@example.com',
      name: 'Ramesh Kumar',
      website: 'https://spam-link.example',
    });
    expect(res).toEqual({ isBot: true, reason: 'honeypot_filled' });
  });

  it('catches malformed double-quoted User-Agent headers from Tor botnets', () => {
    const botUa =
      '"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"';
    expect(checkBotUserAgent(botUa)).toBe('malformed_user_agent');
    expect(checkBotUserAgent('python-requests/2.32.0')).toBe('automated_user_agent');
    expect(
      checkBotUserAgent(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      ),
    ).toBeNull();
  });

  it('enforces form timing thresholds and production timing presence', () => {
    const now = 1_700_000_000_000;

    // Submitted in 300ms (< 1200ms human minimum)
    expect(
      evaluateAuthBotCheck({
        email: 'student@example.com',
        name: 'Ramesh Kumar',
        formLoadedAt: now - 300,
        nowMs: now,
      }),
    ).toEqual({ isBot: true, reason: 'submitted_too_fast' });

    // Missing formLoadedAt when requireFormTiming is enabled (production direct script POST)
    expect(
      evaluateAuthBotCheck({
        email: 'student@example.com',
        name: 'Ramesh Kumar',
        userAgent: 'Mozilla/5.0 Chrome/131.0',
        requireFormTiming: true,
        nowMs: now,
      }),
    ).toEqual({ isBot: true, reason: 'missing_form_timing' });

    // Normal human submission after 4.5 seconds
    expect(
      evaluateAuthBotCheck({
        email: 'student@example.com',
        name: 'Ramesh Kumar',
        website: '',
        formLoadedAt: now - 4500,
        userAgent: 'Mozilla/5.0 Chrome/131.0',
        requireFormTiming: true,
        nowMs: now,
      }),
    ).toEqual({ isBot: false });
  });

  it('catches random mixed-case gibberish bot names while allowing all legitimate names', () => {
    const realBotNames = [
      'RlmYbGJBGuENZoXsGjORO',
      'sUFlHMLOtgxUIYoEmYjPKA',
      'qrGZQoeUynDxcMpKdNiRhDb',
      'PPyebVGBoLMhmzCyg',
      'dmTsNkkololZriwL',
      'tDUegALAtYEaUiOyWe',
      'AIAEMoApwIhIswSZEUDDpg',
    ];
    for (const botName of realBotNames) {
      expect(isGibberishBotName(botName), `Expected bot name ${botName} to be flagged`).toBe(true);
    }

    const legitimateNames = [
      'Ajay',
      'Ajay Kumar',
      'Mr. Hira Lal',
      'himanshu kamal',
      'Jayy',
      'Priyadarshini',
      'Subramanian',
      'CHANDRASHEKHAR',
      'chandrashekhar',
      'McDonald',
      'MacArthur',
      "O'Connor",
      'Jean-Luc Picard',
      'R. K. Sharma',
    ];
    for (const humanName of legitimateNames) {
      expect(isGibberishBotName(humanName), `Expected human name ${humanName} to pass`).toBe(false);
    }
  });

  it('catches dot-stuffed Gmail spam addresses while allowing normal Gmail addresses', () => {
    const botEmails = [
      'h.o.n.gi.le.e3@gmail.com',
      'op.p.o.ngbe.njami.n.39.9@gmail.com',
      'da.hl.akenterpr.i.s.e.s@gmail.com',
      'lind.s.ay4.5.30@gmail.com',
      'a.b.c.smith@gmail.com',
    ];
    for (const email of botEmails) {
      expect(isDotStuffedGmail(email), `Expected ${email} to be flagged`).toBe(true);
    }

    const validEmails = [
      'ajaykumarrj302@gmail.com',
      'himanshu.knp666@gmail.com',
      'first.middle.last@gmail.com',
      'a.b.smith@gmail.com',
      'a.b.c.d.e@corporate-domain.com',
    ];
    for (const email of validEmails) {
      expect(isDotStuffedGmail(email), `Expected ${email} to pass`).toBe(false);
    }
  });
});
