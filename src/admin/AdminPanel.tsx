import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  MessageSquareText,
  Plus,
  RefreshCw,
  Save,
  Server,
  ShieldCheck,
  Trash2,
  UserRound,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import {
  ApiError,
  changePassword,
  createCharacter,
  deleteCharacter,
  getCharacters,
  getLlmSettings,
  getPrompt,
  getSession,
  getToken,
  login,
  logout,
  saveLlmSettings,
  savePrompt,
  scanModels,
  setToken,
  testLlm,
  updateCharacter,
} from './api';
import type { CharacterInput, CharacterRecord, LlmSettings, ScanResult, TestResult } from './api';
import { PROVIDER_GROUPS, PROVIDERS, findProvider } from './providers';

type Status = { kind: 'ok' | 'error'; text: string } | null;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

function LoginCard({ onSignedIn }: { onSignedIn: (username: string) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await login(username.trim(), password);
      setToken(result.token);
      onSignedIn(result.username);
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <form className="admin-card admin-login" onSubmit={handleSubmit}>
        <div className="admin-head-mark" aria-hidden="true">
          <ShieldCheck size={24} />
        </div>
        <p className="admin-eyebrow">Floor 3</p>
        <h1>Admin panel</h1>
        <p className="admin-sub">Sign in to change the password and the LLM settings.</p>
        <label className="admin-field">
          <span>Username</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            autoFocus
            required
          />
        </label>
        <label className="admin-field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <p className="admin-msg is-error" role="alert">
            <X size={14} /> {error}
          </p>
        )}
        <button type="submit" className="admin-btn is-primary" disabled={busy}>
          {busy ? <LoaderCircle size={16} className="admin-spin" /> : <KeyRound size={16} />}
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

function PasswordCard() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (next.length < 8) {
      setStatus({ kind: 'error', text: 'The new password needs at least 8 characters.' });
      return;
    }
    if (next !== confirm) {
      setStatus({ kind: 'error', text: 'The new passwords do not match.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      await changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      setStatus({ kind: 'ok', text: 'Password changed. Use the new password next time you sign in.' });
    } catch (err) {
      setStatus({ kind: 'error', text: messageOf(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={handleSubmit}>
      <div className="admin-card-head">
        <span className="admin-card-icon" aria-hidden="true">
          <KeyRound size={18} />
        </span>
        <div>
          <h2>Change password</h2>
          <p>Give the admin account a new password. It needs at least 8 characters.</p>
        </div>
      </div>
      <div className="admin-grid">
        <label className="admin-field">
          <span>Current password</span>
          <input
            type="password"
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <label className="admin-field">
          <span>New password</span>
          <input
            type="password"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        <label className="admin-field">
          <span>Repeat new password</span>
          <input
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
      </div>
      {status && (
        <p className={`admin-msg is-${status.kind}`} role="status">
          {status.kind === 'ok' ? <Check size={14} /> : <X size={14} />} {status.text}
        </p>
      )}
      <div className="admin-actions">
        <button type="submit" className="admin-btn is-primary" disabled={busy}>
          {busy ? <LoaderCircle size={16} className="admin-spin" /> : <Save size={16} />}
          {busy ? 'Saving…' : 'Change password'}
        </button>
      </div>
    </form>
  );
}

const EMPTY_SETTINGS: LlmSettings = {
  provider: 'openai',
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o-mini',
  temperature: 0.7,
  maxTokens: 512,
};

function LlmCard() {
  const [settings, setSettings] = useState<LlmSettings>(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [busy, setBusy] = useState<'save' | 'test' | 'scan' | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [scan, setScan] = useState<ScanResult | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = await getLlmSettings();
        if (active) setSettings(result.settings);
      } catch (err) {
        if (active) setLoadError(messageOf(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const preset = findProvider(settings.provider);

  function update<K extends keyof LlmSettings>(key: K, value: LlmSettings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setStatus(null);
    setTestResult(null);
  }

  function handleProviderChange(id: string) {
    const next = findProvider(id);
    setSettings((prev) => ({
      ...prev,
      provider: next.id,
      baseUrl: next.baseUrl,
      model: next.defaultModel,
      apiKey: prev.provider === next.id ? prev.apiKey : '',
    }));
    setScan(null);
    setStatus(null);
    setTestResult(null);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy('save');
    setStatus(null);
    try {
      const result = await saveLlmSettings(settings);
      setSettings(result.settings);
      setStatus({ kind: 'ok', text: 'LLM settings saved.' });
    } catch (err) {
      setStatus({ kind: 'error', text: messageOf(err) });
    } finally {
      setBusy(null);
    }
  }

  async function handleTest() {
    if (busy) return;
    setBusy('test');
    setStatus(null);
    setTestResult(null);
    try {
      const result = await testLlm(settings);
      setTestResult(result);
      setStatus(
        result.ok
          ? { kind: 'ok', text: `Connection works. The model answered in ${result.latencyMs ?? 0} ms.` }
          : { kind: 'error', text: result.message || 'The test failed.' },
      );
    } catch (err) {
      setStatus({ kind: 'error', text: messageOf(err) });
    } finally {
      setBusy(null);
    }
  }

  async function handleScan() {
    if (busy) return;
    setBusy('scan');
    setStatus(null);
    setScan(null);
    try {
      const result = await scanModels(settings);
      setScan(result);
      if (!result.ok) setStatus({ kind: 'error', text: result.message || 'Model scan failed.' });
      else setStatus({ kind: 'ok', text: `Found ${result.count ?? result.models?.length ?? 0} models. Pick one below.` });
    } catch (err) {
      setStatus({ kind: 'error', text: messageOf(err) });
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return (
      <section className="admin-card">
        <div className="admin-card-head">
          <span className="admin-card-icon" aria-hidden="true">
            <Server size={18} />
          </span>
          <div>
            <h2>LLM settings</h2>
            <p>Loading the saved settings…</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <form className="admin-card" onSubmit={handleSave}>
      <div className="admin-card-head">
        <span className="admin-card-icon" aria-hidden="true">
          <Server size={18} />
        </span>
        <div>
          <h2>LLM settings</h2>
          <p>Pick a provider, add the key and model. Works with cloud APIs and local servers.</p>
        </div>
      </div>

      {loadError && (
        <p className="admin-msg is-error" role="alert">
          <X size={14} /> {loadError}
        </p>
      )}

      <div className="admin-grid">
        <label className="admin-field is-wide">
          <span>Provider</span>
          <select value={settings.provider} onChange={(event) => handleProviderChange(event.target.value)}>
            {PROVIDER_GROUPS.map((group) => (
              <optgroup key={group} label={group}>
                {PROVIDERS.filter((provider) => provider.group === group).map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <small>
            {preset.note ?? `Uses the ${preset.protocol === 'openai' ? 'OpenAI-compatible' : preset.protocol} API format.`}
          </small>
        </label>

        <label className="admin-field is-wide">
          <span>Base URL</span>
          <input
            value={settings.baseUrl}
            onChange={(event) => update('baseUrl', event.target.value)}
            placeholder="https://api.openai.com/v1"
            spellCheck={false}
          />
        </label>

        <label className="admin-field is-wide">
          <span>API key {preset.keyRequired ? '' : '(optional)'}</span>
          <span className="admin-key-row">
            <input
              type={showKey ? 'text' : 'password'}
              value={settings.apiKey}
              onChange={(event) => update('apiKey', event.target.value)}
              placeholder={preset.keyRequired ? 'Paste your API key' : 'Not needed for local servers'}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              className="admin-icon-btn"
              onClick={() => setShowKey((value) => !value)}
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
              title={showKey ? 'Hide API key' : 'Show API key'}
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </span>
        </label>

        <div className="admin-field is-wide">
          <span>Model</span>
          <span className="admin-key-row">
            <input
              value={settings.model}
              onChange={(event) => update('model', event.target.value)}
              placeholder="Pick or scan a model"
              spellCheck={false}
              list="admin-model-list"
            />
            <button type="button" className="admin-btn is-secondary" onClick={handleScan} disabled={busy !== null}>
              {busy === 'scan' ? <LoaderCircle size={15} className="admin-spin" /> : <RefreshCw size={15} />}
              {busy === 'scan' ? 'Scanning…' : 'Scan models'}
            </button>
          </span>
          <datalist id="admin-model-list">
            {(scan?.models ?? []).map((model) => (
              <option key={model} value={model} />
            ))}
          </datalist>
          {scan?.ok && scan.models && scan.models.length > 0 && (
            <select
              className="admin-model-select"
              value={scan.models.includes(settings.model) ? settings.model : ''}
              onChange={(event) => event.target.value && update('model', event.target.value)}
              aria-label="Models found by the scan"
            >
              <option value="">— Pick a model from the scan ({scan.models.length}) —</option>
              {scan.models.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          )}
        </div>

        <label className="admin-field">
          <span>Temperature ({settings.temperature.toFixed(2)})</span>
          <input
            type="range"
            min="0"
            max="2"
            step="0.05"
            value={settings.temperature}
            onChange={(event) => update('temperature', Number(event.target.value))}
          />
        </label>

        <label className="admin-field">
          <span>Max tokens</span>
          <input
            type="number"
            min="1"
            max="200000"
            value={settings.maxTokens}
            onChange={(event) => update('maxTokens', Number(event.target.value) || 1)}
          />
        </label>
      </div>

      {status && (
        <p className={`admin-msg is-${status.kind}`} role="status">
          {status.kind === 'ok' ? <Check size={14} /> : <X size={14} />} {status.text}
        </p>
      )}

      {testResult?.ok && testResult.reply && (
        <div className="admin-test-reply">
          <span className="admin-test-label">
            <Wifi size={13} /> Reply from {testResult.model ?? settings.model}
          </span>
          <p>{testResult.reply}</p>
        </div>
      )}

      <div className="admin-actions">
        <button type="button" className="admin-btn is-secondary" onClick={handleTest} disabled={busy !== null}>
          {busy === 'test' ? <LoaderCircle size={16} className="admin-spin" /> : <Wifi size={16} />}
          {busy === 'test' ? 'Testing…' : 'Test connection'}
        </button>
        <button type="submit" className="admin-btn is-primary" disabled={busy !== null}>
          {busy === 'save' ? <LoaderCircle size={16} className="admin-spin" /> : <Save size={16} />}
          {busy === 'save' ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </form>
  );
}

function PromptCard() {
  const [prompt, setPrompt] = useState('');
  const [defaultPrompt, setDefaultPrompt] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = await getPrompt();
        if (!active) return;
        setPrompt(result.prompt);
        setDefaultPrompt(result.defaultPrompt);
      } catch (err) {
        if (active) setStatus({ kind: 'error', text: messageOf(err) });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!prompt.trim()) {
      setStatus({ kind: 'error', text: 'The roleplay prompt cannot be empty.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const result = await savePrompt(prompt);
      setPrompt(result.prompt);
      setStatus({ kind: 'ok', text: 'Roleplay prompt saved. It applies to the next game reply.' });
    } catch (err) {
      setStatus({ kind: 'error', text: messageOf(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={handleSave}>
      <div className="admin-card-head">
        <span className="admin-card-icon" aria-hidden="true">
          <MessageSquareText size={18} />
        </span>
        <div>
          <h2>Roleplay prompt</h2>
          <p>
            The general instructions sent to the LLM with every reply. Each character's personality and the recent chat
            are added to this prompt on the server.
          </p>
        </div>
      </div>
      {loading ? (
        <p className="admin-sub">Loading the prompt…</p>
      ) : (
        <label className="admin-field">
          <span>General prompt</span>
          <textarea
            className="admin-textarea"
            rows={12}
            value={prompt}
            onChange={(event) => {
              setPrompt(event.target.value);
              setStatus(null);
            }}
            spellCheck={false}
          />
        </label>
      )}
      {status && (
        <p className={`admin-msg is-${status.kind}`} role="status">
          {status.kind === 'ok' ? <Check size={14} /> : <X size={14} />} {status.text}
        </p>
      )}
      <div className="admin-actions">
        {defaultPrompt && (
          <button
            type="button"
            className="admin-btn is-secondary"
            onClick={() => {
              setPrompt(defaultPrompt);
              setStatus(null);
            }}
          >
            Use default text
          </button>
        )}
        <button type="submit" className="admin-btn is-primary" disabled={busy || loading}>
          {busy ? <LoaderCircle size={16} className="admin-spin" /> : <Save size={16} />}
          {busy ? 'Saving…' : 'Save prompt'}
        </button>
      </div>
    </form>
  );
}

const EMPTY_CHARACTER: CharacterInput = {
  name: '',
  role: 'Colleague',
  tagline: '',
  bio: '',
  color: '#2C8C83',
  soft: '#CFE6E0',
  deskStatus: 'at their desk',
  personality: '',
};

function softFromColor(hex: string): string {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return '#CFE6E0';
  const value = parseInt(match[1], 16);
  const mix = (channel: number) => Math.round(channel * 0.45 + 255 * 0.55);
  const r = mix((value >> 16) & 255);
  const g = mix((value >> 8) & 255);
  const b = mix(value & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;
}

function characterToInput(character: CharacterRecord): CharacterInput {
  return {
    name: character.name,
    role: character.role,
    tagline: character.tagline,
    bio: character.bio,
    color: character.color,
    soft: character.soft,
    deskStatus: character.deskStatus,
    personality: character.personality,
  };
}

function CharactersCard() {
  const [characters, setCharacters] = useState<CharacterRecord[]>([]);
  const [coreIds, setCoreIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<CharacterInput>(EMPTY_CHARACTER);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = await getCharacters();
        if (!active) return;
        setCharacters(result.characters);
        setCoreIds(result.coreIds ?? []);
      } catch (err) {
        if (active) setStatus({ kind: 'error', text: messageOf(err) });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const selected = selectedId && selectedId !== 'new' ? characters.find((item) => item.id === selectedId) ?? null : null;
  const isNew = selectedId === 'new';
  const isCore = !!selected && coreIds.includes(selected.id);

  function choose(character: CharacterRecord) {
    setSelectedId(character.id);
    setForm(characterToInput(character));
    setConfirmDelete(false);
    setStatus(null);
  }

  function chooseNew() {
    setSelectedId('new');
    setForm({ ...EMPTY_CHARACTER });
    setConfirmDelete(false);
    setStatus(null);
  }

  function update<K extends keyof CharacterInput>(key: K, value: CharacterInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setStatus(null);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    if (busy || !selectedId) return;
    if (!form.name.trim()) {
      setStatus({ kind: 'error', text: 'The character needs a name.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const color = form.color.trim() || '#2C8C83';
      const payload = { ...form, color, soft: softFromColor(color) };
      if (isNew) {
        const result = await createCharacter(payload);
        setCharacters(result.characters);
        setSelectedId(result.character.id);
        setForm(characterToInput(result.character));
        setStatus({ kind: 'ok', text: `${result.character.name} was added to the cast. Reload the game to see them.` });
      } else if (selected) {
        const result = await updateCharacter(selected.id, payload);
        setCharacters(result.characters);
        setForm(characterToInput(result.character));
        setStatus({ kind: 'ok', text: `${result.character.name} saved. Reload the game to see the change.` });
      }
    } catch (err) {
      setStatus({ kind: 'error', text: messageOf(err) });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (busy || !selected || isCore) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const result = await deleteCharacter(selected.id);
      setCharacters(result.characters);
      setSelectedId(null);
      setConfirmDelete(false);
      setStatus({ kind: 'ok', text: `${selected.name} was deleted. Reload the game to see the change.` });
    } catch (err) {
      setStatus({ kind: 'error', text: messageOf(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <span className="admin-card-icon" aria-hidden="true">
          <Users size={18} />
        </span>
        <div>
          <h2>Characters</h2>
          <p>Edit each character's personality and details, add new characters, or delete characters you created.</p>
        </div>
      </div>

      {loading ? (
        <p className="admin-sub">Loading the cast…</p>
      ) : (
        <div className="admin-chars">
          <div className="admin-char-list" role="list">
            {characters.map((character) => (
              <button
                key={character.id}
                type="button"
                className={`admin-char-item ${selectedId === character.id ? 'is-active' : ''}`}
                onClick={() => choose(character)}
              >
                <span className="admin-char-dot" style={{ backgroundColor: character.color || '#2C8C83' }} aria-hidden="true" />
                <span className="admin-char-names">
                  <b>{character.name}</b>
                  <small>{character.role}</small>
                </span>
                {coreIds.includes(character.id) && <span className="admin-char-tag">Core</span>}
              </button>
            ))}
            <button
              type="button"
              className={`admin-char-item admin-char-new ${isNew ? 'is-active' : ''}`}
              onClick={chooseNew}
            >
              <Plus size={16} />
              <span className="admin-char-names">
                <b>New character</b>
                <small>Add someone to the office</small>
              </span>
            </button>
          </div>

          <div className="admin-char-editor">
            {!selectedId ? (
              <p className="admin-char-empty">
                <UserRound size={18} /> Pick a character on the left to edit them, or add a new one.
              </p>
            ) : (
              <form className="admin-char-form" onSubmit={handleSave}>
                <h3>{isNew ? 'New character' : selected?.name}</h3>
                <div className="admin-grid">
                  <label className="admin-field">
                    <span>Name</span>
                    <input
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                      placeholder="e.g. Lena Hoffmann"
                      required
                    />
                  </label>
                  <label className="admin-field">
                    <span>Role</span>
                    <input
                      value={form.role}
                      onChange={(event) => update('role', event.target.value)}
                      placeholder="e.g. QA Tester"
                    />
                  </label>
                  <label className="admin-field">
                    <span>Tagline</span>
                    <input
                      value={form.tagline}
                      onChange={(event) => update('tagline', event.target.value)}
                      placeholder="One short line about them"
                    />
                  </label>
                  <label className="admin-field">
                    <span>Desk status</span>
                    <input
                      value={form.deskStatus}
                      onChange={(event) => update('deskStatus', event.target.value)}
                      placeholder="What they are doing when idle"
                    />
                  </label>
                  <label className="admin-field">
                    <span>Colour</span>
                    <span className="admin-color-row">
                      <input
                        type="color"
                        value={/^#[0-9a-f]{6}$/i.test(form.color) ? form.color : '#2C8C83'}
                        onChange={(event) => update('color', event.target.value.toUpperCase())}
                      />
                      <input
                        value={form.color}
                        onChange={(event) => update('color', event.target.value)}
                        placeholder="#2C8C83"
                        spellCheck={false}
                      />
                    </span>
                  </label>
                  <label className="admin-field is-wide">
                    <span>Bio</span>
                    <textarea
                      className="admin-textarea"
                      rows={3}
                      value={form.bio}
                      onChange={(event) => update('bio', event.target.value)}
                      placeholder="A few sentences about who they are and what they do."
                    />
                  </label>
                  <label className="admin-field is-wide">
                    <span>Personality</span>
                    <textarea
                      className="admin-textarea"
                      rows={5}
                      value={form.personality}
                      onChange={(event) => update('personality', event.target.value)}
                      placeholder="How they talk and behave. Example: Cheerful, sarcastic and always hungry. Speaks in short jokes and calls everyone 'chief'."
                    />
                    <small>This text is sent to the LLM for every reply from this character.</small>
                  </label>
                </div>

                {status && (
                  <p className={`admin-msg is-${status.kind}`} role="status">
                    {status.kind === 'ok' ? <Check size={14} /> : <X size={14} />} {status.text}
                  </p>
                )}

                <div className="admin-actions is-split">
                  {!isNew && (
                    <button
                      type="button"
                      className="admin-btn is-danger"
                      onClick={handleDelete}
                      disabled={busy || isCore}
                      title={isCore ? 'Core team members can be edited, but not deleted.' : 'Delete this character'}
                    >
                      <Trash2 size={15} />
                      {isCore ? 'Core character' : confirmDelete ? 'Sure? Delete' : 'Delete'}
                    </button>
                  )}
                  <button type="submit" className="admin-btn is-primary" disabled={busy}>
                    {busy ? <LoaderCircle size={16} className="admin-spin" /> : <Save size={16} />}
                    {busy ? 'Saving…' : isNew ? 'Create character' : 'Save character'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {!selectedId && status && (
        <p className={`admin-msg is-${status.kind}`} role="status">
          {status.kind === 'ok' ? <Check size={14} /> : <X size={14} />} {status.text}
        </p>
      )}
    </section>
  );
}

function Dashboard({ username, onSignedOut }: { username: string; onSignedOut: () => void }) {
  async function handleLogout() {
    await logout();
    onSignedOut();
  }

  return (
    <div className="admin-page">
      <header className="admin-top">
        <div className="admin-top-title">
          <span className="admin-head-mark is-small" aria-hidden="true">
            <ShieldCheck size={18} />
          </span>
          <div>
            <p className="admin-eyebrow">Floor 3</p>
            <h1>Admin panel</h1>
          </div>
        </div>
        <div className="admin-top-user">
          <span className="admin-user-chip">{username}</span>
          <button type="button" className="admin-btn is-secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <main className="admin-main">
        <PasswordCard />
        <LlmCard />
        <PromptCard />
        <CharactersCard />
      </main>
    </div>
  );
}

export default function AdminPanel() {
  const [username, setUsername] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!getToken()) {
        setChecking(false);
        return;
      }
      try {
        const result = await getSession();
        if (active) setUsername(result.username);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) setToken(null);
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (checking) {
    return (
      <div className="admin-login-wrap">
        <p className="admin-checking">Checking your session…</p>
      </div>
    );
  }

  if (!username) {
    return (
      <div className="admin-page is-login">
        <LoginCard onSignedIn={setUsername} />
      </div>
    );
  }

  return <Dashboard username={username} onSignedOut={() => setUsername(null)} />;
}
