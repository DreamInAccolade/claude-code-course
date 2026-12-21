import { describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/config/env.js';

describe('loadConfig', () => {
  it('uses port 3000 and no database when nothing is set', () => {
    expect(loadConfig({})).toEqual({ port: 3000, databaseUrl: undefined });
  });

  it('reads PORT as a number', () => {
    expect(loadConfig({ PORT: '8080' }).port).toBe(8080);
  });

  it('reads DATABASE_URL', () => {
    const url = 'postgres://user:pw@localhost:5433/taskflow';
    expect(loadConfig({ DATABASE_URL: url }).databaseUrl).toBe(url);
  });

  it('treats an empty DATABASE_URL as unset', () => {
    expect(loadConfig({ DATABASE_URL: '' }).databaseUrl).toBeUndefined();
  });

  it.each(['abc', '12abc', '3000.5', '0', '-1', '', '   ', 'NaN', 'Infinity'])('rejects PORT=%j', (port) => {
    expect(() => loadConfig({ PORT: port })).toThrow(`Invalid PORT: ${port}`);
  });

  it('accepts numeric notations that Number() understands', () => {
    expect(loadConfig({ PORT: '1e3' }).port).toBe(1000);
    expect(loadConfig({ PORT: '0x10' }).port).toBe(16);
  });

  it('does not enforce an upper bound on PORT (current behaviour)', () => {
    expect(loadConfig({ PORT: '70000' }).port).toBe(70000);
  });

  it('reads process.env by default', () => {
    const keys = ['PORT', 'DATABASE_URL', 'WEBHOOK_URLS', 'WEBHOOK_SECRET'];
    const before = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
    try {
      process.env.PORT = '4321';
      delete process.env.DATABASE_URL;
      delete process.env.WEBHOOK_URLS;
      delete process.env.WEBHOOK_SECRET;
      expect(loadConfig()).toEqual({ port: 4321, databaseUrl: undefined, webhooks: undefined });
    } finally {
      for (const [key, value] of Object.entries(before)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  describe('webhooks', () => {
    it.each([undefined, '', '   ', ' , ,, ', ','])('is undefined for WEBHOOK_URLS=%j, even with a secret', (urls) => {
      expect(loadConfig({ WEBHOOK_URLS: urls }).webhooks).toBeUndefined();
      expect(loadConfig({ WEBHOOK_URLS: urls, WEBHOOK_SECRET: 's3cret' }).webhooks).toBeUndefined();
    });

    it.each(['https://hooks.example.com/a', 'http://localhost:9000/hook'])('accepts %s with a secret', (url) => {
      expect(loadConfig({ WEBHOOK_URLS: url, WEBHOOK_SECRET: 's3cret' }).webhooks).toEqual({
        urls: [url],
        secret: 's3cret',
      });
    });

    it('trims entries, drops empty ones and keeps the order', () => {
      const env = {
        WEBHOOK_URLS: '  https://b.example.com/x , http://a.example.com/y ,, https://c.example.com/z ,',
        WEBHOOK_SECRET: 's3cret',
      };
      expect(loadConfig(env).webhooks).toEqual({
        urls: ['https://b.example.com/x', 'http://a.example.com/y', 'https://c.example.com/z'],
        secret: 's3cret',
      });
    });

    it.each([undefined, '', '   '])('throws when WEBHOOK_SECRET=%j and URLs are set', (secret) => {
      expect(() => loadConfig({ WEBHOOK_URLS: 'https://hooks.example.com/a', WEBHOOK_SECRET: secret })).toThrow(
        /WEBHOOK_SECRET/,
      );
    });

    it.each(['not a url', 'ftp://files.example.com/hook', '/relative/path'])(
      'throws naming WEBHOOK_URLS and position 2 for the bad entry %j',
      (bad) => {
        const env = { WEBHOOK_URLS: `https://ok.example.com/a, ${bad}`, WEBHOOK_SECRET: 's3cret' };
        expect(() => loadConfig(env)).toThrow(/WEBHOOK_URLS.*2/);
      },
    );

    it.each(['https://user:s3cr3t-pw@hooks.example.com/in', 'https://s3cr3t-pw@hooks.example.com/in'])(
      'rejects credentials in a URL, which fetch refuses, without repeating them: %s',
      (bad) => {
        const env = { WEBHOOK_URLS: `https://ok.example.com/a,${bad}`, WEBHOOK_SECRET: 's3cret' };
        let message = '';
        try {
          loadConfig(env);
        } catch (error) {
          message = (error as Error).message;
        }
        expect(message).toMatch(/WEBHOOK_URLS.*entry 2.*username or password/);
        expect(message).not.toContain('s3cr3t-pw');
      },
    );

    it('does not put the URL in the error message', () => {
      const bad = 'ftp://files.example.com/hooks/TOKEN-abc123';
      const env = { WEBHOOK_URLS: `https://ok.example.com/a,${bad}`, WEBHOOK_SECRET: 's3cret' };
      let message = '';
      try {
        loadConfig(env);
      } catch (error) {
        message = (error as Error).message;
      }
      expect(message).toContain('WEBHOOK_URLS');
      expect(message).not.toContain('TOKEN-abc123');
      expect(message).not.toContain('files.example.com');
    });
  });
});
