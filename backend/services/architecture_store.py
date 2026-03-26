"""
In-memory store for architecture analysis results.
Persists per repo_id so context can enrich subsequent explanations.
"""

from typing import Dict, Optional

from models.schemas import ArchitectureContextSummary


class ArchitectureStore:
    """Stores architecture analysis results per repository."""

    def __init__(self):
        self._store: Dict[str, ArchitectureContextSummary] = {}

    def save(self, repo_id: str, summary: ArchitectureContextSummary) -> None:
        """Save or overwrite architecture analysis for a repo."""
        self._store[repo_id] = summary

    def get(self, repo_id: str) -> Optional[ArchitectureContextSummary]:
        """Get the full architecture summary for a repo."""
        return self._store.get(repo_id)

    def get_context_block(self, repo_id: str) -> Optional[str]:
        """Get the condensed context block for prompt injection."""
        summary = self._store.get(repo_id)
        return summary.context_block if summary else None

    def has_analysis(self, repo_id: str) -> bool:
        """Check if analysis exists for a repo."""
        return repo_id in self._store

    def clear(self, repo_id: str) -> None:
        """Remove analysis for a repo."""
        self._store.pop(repo_id, None)

    def get_status(self, repo_id: str) -> dict:
        """Get status info for a repo's analysis."""
        summary = self._store.get(repo_id)
        if not summary:
            return {"has_analysis": False}
        return {
            "has_analysis": True,
            "timestamp": summary.timestamp,
            "component_count": len(summary.components),
            "patterns": summary.patterns,
        }


# Global instance
architecture_store = ArchitectureStore()
