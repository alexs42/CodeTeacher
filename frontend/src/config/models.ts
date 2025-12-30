/**
 * Model configuration for OpenRouter integration.
 * Defines available AI models and their metadata.
 */

export interface ModelOption {
  id: string
  name: string
  provider: string
  description: string
  contextWindow: number
  recommended?: boolean
  isCustom?: boolean
}

/**
 * Default models available in CodeTeacher.
 * These are pre-configured popular models from OpenRouter.
 */
export const DEFAULT_MODELS: ModelOption[] = [
  {
    id: "anthropic/claude-opus-4-5-20251101",
    name: "Claude Opus 4.5",
    provider: "Anthropic",
    description: "Most capable model, best for complex code analysis and explanations",
    contextWindow: 200000,
    recommended: true
  },
  {
    id: "anthropic/claude-sonnet-4-5",
    name: "Claude Sonnet 4.5",
    provider: "Anthropic",
    description: "Balanced performance and speed, great for most use cases",
    contextWindow: 200000
  },
  {
    id: "anthropic/claude-haiku-4",
    name: "Claude Haiku 4",
    provider: "Anthropic",
    description: "Fastest and most economical, good for simple explanations",
    contextWindow: 200000
  },
  {
    id: "openai/gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    description: "OpenAI's latest multimodal model with strong reasoning",
    contextWindow: 128000
  },
  {
    id: "google/gemini-pro-1.5",
    name: "Gemini Pro 1.5",
    provider: "Google",
    description: "Google's advanced model with large context window",
    contextWindow: 1000000
  },
  {
    id: "meta-llama/llama-3.1-70b-instruct",
    name: "Llama 3.1 70B",
    provider: "Meta",
    description: "Open-source model, good balance of quality and cost",
    contextWindow: 128000
  }
]

/**
 * Get a model by its ID.
 * Returns undefined if not found.
 */
export function getModelById(modelId: string, customModels: ModelOption[] = []): ModelOption | undefined {
  return [...DEFAULT_MODELS, ...customModels].find(m => m.id === modelId)
}

/**
 * Get the default model (recommended model or first in list).
 */
export function getDefaultModel(): ModelOption {
  return DEFAULT_MODELS.find(m => m.recommended) || DEFAULT_MODELS[0]
}

/**
 * Validate a custom model configuration.
 */
export function validateCustomModel(model: Partial<ModelOption>): string | null {
  if (!model.id || model.id.trim() === '') {
    return "Model ID is required"
  }
  if (!model.name || model.name.trim() === '') {
    return "Model name is required"
  }
  if (!model.provider || model.provider.trim() === '') {
    return "Provider is required"
  }
  if (!model.id.includes('/')) {
    return "Model ID should be in format 'provider/model-name'"
  }
  return null
}
