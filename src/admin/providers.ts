export type ProviderGroup = 'Populair' | 'Cloud' | 'Local' | 'Custom';

export interface ProviderPreset {
  id: string;
  label: string;
  group: ProviderGroup;
  /** Wire format the server uses to talk to this provider. */
  protocol: 'openai' | 'anthropic' | 'gemini';
  baseUrl: string;
  defaultModel: string;
  keyRequired: boolean;
  note?: string;
}

export const PROVIDERS: ProviderPreset[] = [
  {
    id: 'openai',
    label: 'OpenAI (GPT)',
    group: 'Populair',
    protocol: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    keyRequired: true,
  },
  {
    id: 'anthropic',
    label: 'Anthropic (Claude)',
    group: 'Populair',
    protocol: 'anthropic',
    baseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-sonnet-4-5',
    keyRequired: true,
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    group: 'Populair',
    protocol: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-2.0-flash',
    keyRequired: true,
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    group: 'Populair',
    protocol: 'openai',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'openai/gpt-4o-mini',
    keyRequired: true,
    note: 'One key for hundreds of models from many companies.',
  },
  {
    id: 'groq',
    label: 'Groq',
    group: 'Cloud',
    protocol: 'openai',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.3-70b-versatile',
    keyRequired: true,
  },
  {
    id: 'mistral',
    label: 'Mistral AI',
    group: 'Cloud',
    protocol: 'openai',
    baseUrl: 'https://api.mistral.ai/v1',
    defaultModel: 'mistral-large-latest',
    keyRequired: true,
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    group: 'Cloud',
    protocol: 'openai',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    keyRequired: true,
  },
  {
    id: 'xai',
    label: 'xAI (Grok)',
    group: 'Cloud',
    protocol: 'openai',
    baseUrl: 'https://api.x.ai/v1',
    defaultModel: 'grok-2-latest',
    keyRequired: true,
  },
  {
    id: 'together',
    label: 'Together AI',
    group: 'Cloud',
    protocol: 'openai',
    baseUrl: 'https://api.together.xyz/v1',
    defaultModel: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    keyRequired: true,
  },
  {
    id: 'fireworks',
    label: 'Fireworks AI',
    group: 'Cloud',
    protocol: 'openai',
    baseUrl: 'https://api.fireworks.ai/inference/v1',
    defaultModel: 'accounts/fireworks/models/llama-v3p3-70b-instruct',
    keyRequired: true,
  },
  {
    id: 'perplexity',
    label: 'Perplexity',
    group: 'Cloud',
    protocol: 'openai',
    baseUrl: 'https://api.perplexity.ai',
    defaultModel: 'sonar',
    keyRequired: true,
  },
  {
    id: 'cerebras',
    label: 'Cerebras',
    group: 'Cloud',
    protocol: 'openai',
    baseUrl: 'https://api.cerebras.ai/v1',
    defaultModel: 'llama3.3-70b',
    keyRequired: true,
  },
  {
    id: 'huggingface',
    label: 'Hugging Face',
    group: 'Cloud',
    protocol: 'openai',
    baseUrl: 'https://router.huggingface.co/v1',
    defaultModel: 'meta-llama/Llama-3.3-70B-Instruct',
    keyRequired: true,
  },
  {
    id: 'ollama',
    label: 'Ollama (local)',
    group: 'Local',
    protocol: 'openai',
    baseUrl: 'http://localhost:11434/v1',
    defaultModel: 'llama3.2',
    keyRequired: false,
    note: 'Local models. No API key needed.',
  },
  {
    id: 'lmstudio',
    label: 'LM Studio (local)',
    group: 'Local',
    protocol: 'openai',
    baseUrl: 'http://localhost:1234/v1',
    defaultModel: 'local-model',
    keyRequired: false,
  },
  {
    id: 'llamacpp',
    label: 'llama.cpp server (local)',
    group: 'Local',
    protocol: 'openai',
    baseUrl: 'http://localhost:8080/v1',
    defaultModel: 'local-model',
    keyRequired: false,
  },
  {
    id: 'vllm',
    label: 'vLLM (local)',
    group: 'Local',
    protocol: 'openai',
    baseUrl: 'http://localhost:8000/v1',
    defaultModel: 'local-model',
    keyRequired: false,
  },
  {
    id: 'custom',
    label: 'Custom (any OpenAI-compatible API)',
    group: 'Custom',
    protocol: 'openai',
    baseUrl: 'http://localhost:8000/v1',
    defaultModel: '',
    keyRequired: false,
    note: 'Use this for any other provider or gateway that speaks the OpenAI API, such as Azure OpenAI, LiteLLM, OpenWebUI or a proxy.',
  },
];

export const PROVIDER_GROUPS: ProviderGroup[] = ['Populair', 'Cloud', 'Local', 'Custom'];

export function findProvider(id: string): ProviderPreset {
  return PROVIDERS.find((provider) => provider.id === id) ?? PROVIDERS[0];
}
