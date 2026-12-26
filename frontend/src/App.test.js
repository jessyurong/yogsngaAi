import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

// react-markdown is ESM-only; CRA's Jest cannot parse it, so render children directly.
jest.mock('react-markdown', () => {
  return function MockReactMarkdown({ children }) {
    return <div>{children}</div>;
  };
});

const DEFAULT_REPLY = 'Mocked AI reply';

// Default no-op Audio mock: jsdom ships a media stub that would otherwise log
// "Not implemented: HTMLMediaElement.prototype.play" and never actually play.
class DefaultMockAudio {
  constructor(src) {
    this.src = src;
    this.currentTime = 0;
    this.preload = '';
    this.loop = false;
  }
  play() {
    return { catch: () => {} };
  }
  pause() {}
}
window.Audio = DefaultMockAudio;

function defaultFetchMock() {
  return jest.fn(() =>
    Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: DEFAULT_REPLY }) })
  );
}

beforeEach(() => {
  global.fetch = defaultFetchMock();
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('Yogsnga AI landing page', () => {
  test('renders the landing page on first load', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/BSIT at CPSU/);
    expect(
      screen.getByText(/Courses, enrollment, faculty, campus locations/)
    ).toBeInTheDocument();

    // Primary CTA
    expect(screen.getByRole('button', { name: /start a chat/i })).toBeInTheDocument();

    // Feature section
    expect(
      screen.getByRole('heading', { name: /What it covers/i })
    ).toBeInTheDocument();
    expect(screen.getByText('BSIT courses')).toBeInTheDocument();
    expect(screen.getByText('Enrollment')).toBeInTheDocument();
    expect(screen.getByText('Faculty and staff')).toBeInTheDocument();
    expect(screen.getByText('Campus and labs')).toBeInTheDocument();
    expect(screen.getByText('Programming help')).toBeInTheDocument();

    // Rotating showcase is present
    expect(
      screen.getByRole('heading', { name: /Common questions/i })
    ).toBeInTheDocument();

    // No chat chrome on the landing page
    expect(
      screen.queryByRole('textbox', { name: /message yogsnga ai/i })
    ).not.toBeInTheDocument();
  });

  test('Start Chat transitions into the chat view with composer and quick actions', () => {
    render(<App />);

    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    // Chat welcome state heading + quick-action cards
    expect(
      screen.getByRole('heading', { level: 1 })
    ).toHaveTextContent(/Yogsnga AI/);
    expect(screen.getByRole('button', { name: /BSIT courses/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Enrollment steps/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Faculty and staff/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Campus and labs/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Programming help/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /About Jessie/i })).toBeInTheDocument();

    // Composer is present and ready
    const input = screen.getByRole('textbox', { name: /message yogsnga ai/i });
    expect(input).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send message/i })).toBeDisabled();
  });

  test('Home returns to the landing page from the chat view', () => {
    render(<App />);

    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));
    expect(
      screen.getByRole('textbox', { name: /message yogsnga ai/i })
    ).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: /back to home/i }));

    expect(screen.getByRole('button', { name: /start a chat/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: /message yogsnga ai/i })
    ).not.toBeInTheDocument();
  });
});

describe('chat flow', () => {
  test('quick topic sends its prompt and renders the bot reply', async () => {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    userEvent.click(screen.getByRole('button', { name: /BSIT courses/i }));

    expect(await screen.findByText(DEFAULT_REPLY)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith(
      '/api/chat',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'What courses are offered in the BSIT program?',
        }),
      })
    );

    // Welcome state is replaced by the conversation
    expect(
      screen.queryByText(/BSIT campus assistant/)
    ).not.toBeInTheDocument();
  });

  test('rotating showcase prompt on the landing starts the chat with that exact text', async () => {
    render(<App />);

    userEvent.click(
      screen.getByRole('button', { name: /What are the enrollment requirements/i })
    );

    expect(await screen.findByText(DEFAULT_REPLY)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith(
      '/api/chat',
      expect.objectContaining({
        body: JSON.stringify({ message: 'What are the enrollment requirements?' }),
      })
    );
  });

  test('composer sends on Enter and clears the input', async () => {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    const input = screen.getByRole('textbox', { name: /message yogsnga ai/i });
    userEvent.type(input, 'Tell me about enrollment');
    userEvent.keyboard('{Enter}');

    expect(await screen.findByText(DEFAULT_REPLY)).toBeInTheDocument();
    expect(input).toHaveValue('');
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith(
      '/api/chat',
      expect.objectContaining({
        body: JSON.stringify({ message: 'Tell me about enrollment' }),
      })
    );
  });

  test('failed request shows an intentional error state and retry recovers', async () => {
    const replyOk = { ok: true, json: () => Promise.resolve({ reply: 'Recovered reply' }) };
    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(replyOk);

    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    const input = screen.getByRole('textbox', { name: /message yogsnga ai/i });
    userEvent.type(input, 'Will this fail?');
    userEvent.keyboard('{Enter}');

    expect(
      await screen.findByText(/Cannot reach the server/)
    ).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: /try again/i }));

    expect(await screen.findByText('Recovered reply')).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('copy action is available on AI responses', async () => {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    userEvent.click(screen.getByRole('button', { name: /BSIT courses/i }));
    await screen.findByText(DEFAULT_REPLY);

    expect(screen.getByRole('button', { name: /copy answer/i })).toBeInTheDocument();
  });
});

describe('theme', () => {
  test('switches between coffee, campus, midnight on the landing page and persists the choice', async () => {
    render(<App />);

    // Default coffee
    expect(document.documentElement.getAttribute('data-theme')).toBe('coffee');

    // Open the picker and select Campus
    userEvent.click(screen.getByRole('button', { name: /appearance: coffee/i }));
    userEvent.click(await screen.findByRole('menuitemradio', { name: /campus/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('campus');
    expect(localStorage.getItem('yogsnga-appearance')).toBe('campus');

    // Switch to Midnight
    userEvent.click(screen.getByRole('button', { name: /appearance: campus/i }));
    userEvent.click(await screen.findByRole('menuitemradio', { name: /midnight/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('midnight');
    expect(localStorage.getItem('yogsnga-appearance')).toBe('midnight');

    // Switch back to Coffee
    userEvent.click(screen.getByRole('button', { name: /appearance: midnight/i }));
    userEvent.click(await screen.findByRole('menuitemradio', { name: /coffee/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('coffee');
    expect(localStorage.getItem('yogsnga-appearance')).toBe('coffee');
  });
});

describe('conversation history', () => {
  test('stores a conversation in localStorage after sending a message', async () => {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    const input = screen.getByRole('textbox', { name: /message yogsnga ai/i });
    userEvent.type(input, 'Hello there!');
    userEvent.keyboard('{Enter}');

    await screen.findByText(DEFAULT_REPLY);

    const raw = localStorage.getItem('yogsnga-history:v1');
    expect(raw).toBeTruthy();
    const history = JSON.parse(raw);
    expect(history).toHaveLength(1);
    expect(history[0].title).toBe('Hello there!');
  });

  test('opens the history drawer and lists the saved conversation', async () => {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    const input = screen.getByRole('textbox', { name: /message yogsnga ai/i });
    userEvent.type(input, 'History check');
    userEvent.keyboard('{Enter}');
    await screen.findByText(DEFAULT_REPLY);

    userEvent.click(screen.getByRole('button', { name: /open conversation history/i }));

    const drawer = await screen.findByRole('dialog', { name: /conversation history/i });
    expect(within(drawer).getByText('History check')).toBeInTheDocument();
  });

  test('New Chat resets to the chat welcome state but keeps history', async () => {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    const input = screen.getByRole('textbox', { name: /message yogsnga ai/i });
    userEvent.type(input, 'Keep me');
    userEvent.keyboard('{Enter}');
    await screen.findByText(DEFAULT_REPLY);

    userEvent.click(screen.getByRole('button', { name: /start a new chat/i }));

    expect(
      await screen.findByRole('heading', { level: 1 })
    ).toHaveTextContent(/Yogsnga AI/);

    const history = JSON.parse(localStorage.getItem('yogsnga-history:v1'));
    expect(history).toHaveLength(1);
  });

  test('deleting a conversation asks for confirmation first', async () => {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    const input = screen.getByRole('textbox', { name: /message yogsnga ai/i });
    userEvent.type(input, 'Delete me');
    userEvent.keyboard('{Enter}');
    await screen.findByText(DEFAULT_REPLY);

    userEvent.click(screen.getByRole('button', { name: /open conversation history/i }));
    const drawer = await screen.findByRole('dialog', { name: /conversation history/i });
    userEvent.click(
      within(drawer).getByRole('button', { name: /delete conversation: delete me/i })
    );

    const confirm = await screen.findByRole('dialog', { name: /delete conversation/i });
    userEvent.click(within(confirm).getByRole('button', { name: /delete conversation/i }));

    expect(
      screen.queryByRole('dialog', { name: /delete conversation/i })
    ).not.toBeInTheDocument();
    const raw = localStorage.getItem('yogsnga-history:v1');
    const history = raw ? JSON.parse(raw) : [];
    expect(history).toHaveLength(0);
  });
});

describe('clear all conversations', () => {
  async function openClearConfirmation() {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    const input = screen.getByRole('textbox', { name: /message yogsnga ai/i });
    userEvent.type(input, 'Keep me');
    userEvent.keyboard('{Enter}');
    await screen.findByText(DEFAULT_REPLY);

    userEvent.click(screen.getByRole('button', { name: /open conversation history/i }));
    const drawer = await screen.findByRole('dialog', { name: /conversation history/i });
    userEvent.click(
      within(drawer).getByRole('button', { name: /clear all/i })
    );

    const confirm = await screen.findByRole('dialog', { name: /clear all conversations/i });
    return confirm;
  }

  test('clicking Clear all opens a confirmation without deleting anything', async () => {
    const confirm = await openClearConfirmation();

    expect(
      within(confirm).getByText(/removes every saved conversation on this device/i)
    ).toBeInTheDocument();
    // Focus is on the safe Cancel action by default
    expect(within(confirm).getByRole('button', { name: 'Cancel' })).toHaveFocus();

    const history = JSON.parse(localStorage.getItem('yogsnga-history:v1'));
    expect(history).toHaveLength(1);
  });

  test('Cancel keeps all conversations untouched', async () => {
    const confirm = await openClearConfirmation();

    userEvent.click(within(confirm).getByRole('button', { name: 'Cancel' }));

    expect(
      screen.queryByRole('dialog', { name: /clear all conversations/i })
    ).not.toBeInTheDocument();

    const history = JSON.parse(localStorage.getItem('yogsnga-history:v1'));
    expect(history).toHaveLength(1);
  });

  test('Confirm actually clears all conversations', async () => {
    const confirm = await openClearConfirmation();

    userEvent.click(within(confirm).getByRole('button', { name: 'Clear conversations' }));

    expect(
      screen.queryByRole('dialog', { name: /clear all conversations/i })
    ).not.toBeInTheDocument();

    const raw = localStorage.getItem('yogsnga-history:v1');
    const history = raw ? JSON.parse(raw) : [];
    expect(history).toHaveLength(0);
  });

  test('Escape closes the confirmation without deleting', async () => {
    await openClearConfirmation();

    userEvent.keyboard('{Escape}');

    expect(
      screen.queryByRole('dialog', { name: /clear all conversations/i })
    ).not.toBeInTheDocument();

    const history = JSON.parse(localStorage.getItem('yogsnga-history:v1'));
    expect(history).toHaveLength(1);
  });
});

describe('support modal', () => {
  test('opens with accessible dialog semantics and closes', async () => {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));

    // "Support the developer" lives in the sidebar/drawer — open it first.
    userEvent.click(screen.getByRole('button', { name: /open conversation history/i }));
    const sidebar = await screen.findByRole('dialog', { name: /conversation history/i });

    userEvent.click(within(sidebar).getByRole('button', { name: /support the developer/i }));

    const dialog = await screen.findByRole('dialog', { name: /support the developer/i });
    expect(within(dialog).getByText(/built and maintained by Jessie/i)).toBeInTheDocument();

    userEvent.click(within(dialog).getByRole('button', { name: /close support dialog/i }));
    expect(
      screen.queryByRole('dialog', { name: /support the developer/i })
    ).not.toBeInTheDocument();
  });
});

describe('support modal sound', () => {
  function installCountingAudioMock() {
    const plays = [];
    const pauses = [];
    const currentTimeSets = [];
    let instances = 0;
    class CountingAudio {
      constructor(src) {
        instances += 1;
        this.src = src;
        this.preload = '';
        this.loop = false;
        this._currentTime = 0;
      }
      get currentTime() {
        return this._currentTime;
      }
      set currentTime(v) {
        this._currentTime = v;
        currentTimeSets.push(v);
      }
      play() {
        plays.push({ src: this.src, currentTime: this.currentTime });
        return { catch: () => {} };
      }
      pause() {
        pauses.push(this.currentTime);
      }
    }
    window.Audio = CountingAudio;
    return {
      plays,
      pauses,
      currentTimeSets,
      instanceCount: () => instances,
    };
  }

  async function openSupportDialog() {
    render(<App />);
    userEvent.click(screen.getByRole('button', { name: /start a chat/i }));
    userEvent.click(screen.getByRole('button', { name: /open conversation history/i }));
    const sidebar = await screen.findByRole('dialog', { name: /conversation history/i });
    userEvent.click(within(sidebar).getByRole('button', { name: /support the developer/i }));
    return screen.findByRole('dialog', { name: /support the developer/i });
  }

  test('plays only while open, replays from the start, and never duplicates the Audio instance', async () => {
    const { plays, pauses, currentTimeSets, instanceCount } = installCountingAudioMock();

    const dialog = await openSupportDialog();
    expect(within(dialog).getByText(/built and maintained by Jessie/i)).toBeInTheDocument();
    expect(plays).toHaveLength(1);
    expect(plays[0].src).toMatch(/sound%20to%20use\.mp3$/);
    // Starts from the beginning on open
    expect(plays[0].currentTime).toBe(0);
    expect(instanceCount()).toBe(1);

    // Closing pauses immediately and resets currentTime so a reopen starts fresh
    userEvent.click(
      within(dialog).getByRole('button', { name: /close support dialog/i })
    );
    expect(
      screen.queryByRole('dialog', { name: /support the developer/i })
    ).not.toBeInTheDocument();
    expect(pauses).toHaveLength(1);
    expect(pauses[0]).toBe(0);
    expect(currentTimeSets.includes(0)).toBe(true);
    // Closing does not trigger another play
    expect(plays).toHaveLength(1);

    // Reopening replays from the beginning on the SAME single instance
    const sidebar = await screen.findByRole('dialog', { name: /conversation history/i });
    userEvent.click(within(sidebar).getByRole('button', { name: /support the developer/i }));
    await screen.findByRole('dialog', { name: /support the developer/i });
    expect(plays).toHaveLength(2);
    expect(plays[1].src).toMatch(/sound%20to%20use\.mp3$/);
    expect(plays[1].currentTime).toBe(0);
    expect(instanceCount()).toBe(1);
    expect(pauses).toHaveLength(1);

    // A natural end must not auto-restart while the modal stays open
    expect(
      screen.queryByRole('button', { name: /close support dialog/i })
    ).toBeInTheDocument();
    expect(plays).toHaveLength(2);
  });

  test('modal still works when audio playback is unavailable', async () => {
    window.Audio = undefined;

    const dialog = await openSupportDialog();
    expect(within(dialog).getByText(/built and maintained by Jessie/i)).toBeInTheDocument();

    userEvent.click(within(dialog).getByRole('button', { name: /close support dialog/i }));
    expect(
      screen.queryByRole('dialog', { name: /support the developer/i })
    ).not.toBeInTheDocument();
  });
});