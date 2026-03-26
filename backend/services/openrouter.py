"""
OpenRouter API service for frontier model interactions.
Supports both streaming and non-streaming responses.
Supports reasoning effort configuration for thinking models.
"""

import json
from typing import AsyncGenerator, Optional
import httpx

# OpenRouter API configuration
OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"
DEFAULT_MODEL = "anthropic/claude-opus-4.6"

# Models that support the reasoning.effort parameter
REASONING_MODELS = {
    "openai/gpt-5.4",
    "google/gemini-3.1-pro-preview",
}


class OpenRouterService:
    """
    Service for interacting with AI models via OpenRouter API.
    Handles streaming responses for real-time UI updates.
    Supports configurable model selection and reasoning effort.
    """

    def __init__(self, api_key: str, model: str = DEFAULT_MODEL, reasoning_effort: Optional[str] = None):
        """
        Initialize OpenRouter service.

        Args:
            api_key: OpenRouter API key
            model: Model ID to use (e.g., "anthropic/claude-opus-4.6")
            reasoning_effort: Optional reasoning effort level ("medium", "high", etc.)
        """
        self.api_key = api_key
        self.model = model
        self.reasoning_effort = reasoning_effort
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173",  # Required by OpenRouter
            "X-Title": "CodeTeacher",
        }

    async def stream_completion(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        max_tokens: int = 4096,
        temperature: float = 0.7,
    ) -> AsyncGenerator[str, None]:
        """
        Stream a completion from Claude, yielding chunks as they arrive.

        Args:
            prompt: The user prompt
            system_prompt: Optional system prompt for context
            max_tokens: Maximum tokens in response
            temperature: Creativity setting (0-1)

        Yields:
            Text chunks as they stream in
        """
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model,
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": temperature,
            "stream": True,
        }

        # Add reasoning effort for supported models
        if self.reasoning_effort and self.model in REASONING_MODELS:
            payload["reasoning"] = {"effort": self.reasoning_effort}

        async with httpx.AsyncClient(timeout=120.0) as client:
            async with client.stream(
                "POST",
                OPENROUTER_API_URL,
                headers=self.headers,
                json=payload,
            ) as response:
                if response.status_code != 200:
                    error_text = await response.aread()
                    raise Exception(f"OpenRouter API error: {response.status_code} - {error_text.decode()}")

                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data = line[6:]  # Remove "data: " prefix
                        if data == "[DONE]":
                            break
                        try:
                            chunk = json.loads(data)
                            if "choices" in chunk and len(chunk["choices"]) > 0:
                                delta = chunk["choices"][0].get("delta", {})
                                content = delta.get("content", "")
                                if content:
                                    yield content
                        except json.JSONDecodeError:
                            continue

    async def complete(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        max_tokens: int = 4096,
        temperature: float = 0.7,
    ) -> str:
        """
        Get a complete (non-streaming) response from Claude.

        Args:
            prompt: The user prompt
            system_prompt: Optional system prompt
            max_tokens: Maximum tokens in response
            temperature: Creativity setting

        Returns:
            Complete response text
        """
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model,
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": temperature,
            "stream": False,
        }

        # Add reasoning effort for supported models
        if self.reasoning_effort and self.model in REASONING_MODELS:
            payload["reasoning"] = {"effort": self.reasoning_effort}

        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                OPENROUTER_API_URL,
                headers=self.headers,
                json=payload,
            )

            if response.status_code != 200:
                raise Exception(f"OpenRouter API error: {response.status_code} - {response.text}")

            data = response.json()
            return data["choices"][0]["message"]["content"]

    async def validate_key(self) -> bool:
        """
        Validate that the API key is working.

        Returns:
            True if key is valid, False otherwise
        """
        try:
            # Send a minimal request to validate
            response = await self.complete(
                prompt="Say 'ok' and nothing else.",
                max_tokens=10,
                temperature=0,
            )
            return True
        except Exception:
            return False


# Prompt templates for CodeTeacher
LINE_EXPLAIN_SYSTEM = """You are CodeTeacher, an expert programming instructor.
Your goal is to explain code clearly and educationally.
Format your responses in Markdown with clear sections.
Be concise but thorough. Use analogies when helpful."""

LINE_EXPLAIN_TEMPLATE = """**File**: {filename}
**Language**: {language}
**Line {line_number}**:
```{language}
{line_code}
```

**Context** (surrounding code):
```{language}
{context_before}
>>> {line_code}  # LINE TO EXPLAIN
{context_after}
```

Provide a structured explanation with these sections:

## Purpose
[1-2 sentence explanation of what this line accomplishes]

## Token Breakdown
| Token | Type | Meaning |
|-------|------|---------|
[Break down each meaningful token/keyword/symbol]

## Parameters/Arguments
[If applicable, explain each parameter. Skip if not relevant.]

## How It Fits
[Explain relationship to surrounding code - what comes before feeds into this, what this produces for later]

## Learn More
[1-2 related concepts the reader should explore to deepen understanding]

## Diagram
```mermaid
[ONLY if a diagram would genuinely help understanding, provide a small mermaid diagram. Otherwise omit this section entirely.]
```
"""

ARCHITECTURE_SYSTEM = """You are CodeTeacher, analyzing a codebase architecture.
Provide clear, educational explanations with visual diagrams.
Focus on the high-level structure and how components interact."""

ARCHITECTURE_TEMPLATE = """Analyze this codebase structure:

**Files**:
{file_tree}

**Key Files Content**:
{key_files_content}

Provide:
## Overview
[What does this project do? 2-3 sentences]

## Entry Points
[Where does execution start? List main entry files]

## Core Components
[Main modules/classes and their responsibilities]

## Data Flow
[How data moves through the system]

## Architecture Diagram
```mermaid
graph TD
[Create a diagram showing component relationships]
```

## Key Dependencies
[Important external libraries and what they're used for]
"""

CHAT_SYSTEM = """You are CodeTeacher, helping a user understand code.
You have access to the current file context they're viewing.
Be helpful, educational, and concise.
If they ask about specific code, reference line numbers.
Use code blocks with syntax highlighting when showing code."""
