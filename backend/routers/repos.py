"""
Repository management endpoints.
"""

import platform
import string
from pathlib import Path

from fastapi import APIRouter, HTTPException, Query
from models.schemas import (
    RepoLoadRequest,
    RepoLoadResponse,
    BrowseResponse,
    DirectoryEntry,
)
from services.repo_manager import repo_manager

router = APIRouter()


@router.get("/browse", response_model=BrowseResponse)
async def browse_directory(path: str = Query(default="")):
    """
    Browse filesystem directories for repo selection.

    If path is empty, returns filesystem roots.
    Otherwise returns immediate subdirectories of the given path.
    """
    if not path.strip():
        # Return filesystem roots
        if platform.system() == "Windows":
            drives = []
            for letter in string.ascii_uppercase:
                drive = f"{letter}:\\"
                if Path(drive).exists():
                    drives.append(DirectoryEntry(name=f"{letter}:", path=drive))
            return BrowseResponse(current="", directories=drives)
        else:
            return BrowseResponse(current="/", parent=None, directories=[
                DirectoryEntry(name=d.name, path=str(d))
                for d in sorted(Path("/").iterdir())
                if d.is_dir() and not d.name.startswith(".")
            ])

    target = Path(path).resolve()
    if not target.exists() or not target.is_dir():
        raise HTTPException(status_code=400, detail=f"Directory not found: {path}")

    # Compute parent (None for filesystem roots)
    parent = str(target.parent) if target.parent != target else None

    try:
        dirs = sorted(
            [
                DirectoryEntry(name=d.name, path=str(d))
                for d in target.iterdir()
                if d.is_dir() and not d.name.startswith(".")
            ],
            key=lambda d: d.name.lower(),
        )
    except PermissionError:
        raise HTTPException(status_code=403, detail=f"Permission denied: {path}")

    return BrowseResponse(
        current=str(target),
        parent=parent,
        directories=dirs,
    )


@router.post("/load", response_model=RepoLoadResponse)
async def load_repository(request: RepoLoadRequest):
    """
    Load a repository from local path or GitHub URL.

    Either `path` or `github_url` must be provided.
    """
    # Validate input first
    if not request.path and not request.github_url:
        raise HTTPException(
            status_code=400,
            detail="Either 'path' or 'github_url' must be provided"
        )

    try:
        if request.path:
            result = await repo_manager.load_local(request.path)
            return RepoLoadResponse(
                success=True,
                repo_id=result["repo_id"],
                root_path=result["root_path"],
                file_tree=result["file_tree"],
                file_count=result["file_count"],
                message=f"Loaded local repository with {result['file_count']} files",
            )

        else:  # github_url
            result = await repo_manager.clone_github(
                request.github_url,
                request.github_token
            )
            return RepoLoadResponse(
                success=True,
                repo_id=result["repo_id"],
                root_path=result["root_path"],
                file_tree=result["file_tree"],
                file_count=result["file_count"],
                message=f"Cloned GitHub repository with {result['file_count']} files",
            )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load repository: {str(e)}")


@router.delete("/{repo_id}")
async def unload_repository(repo_id: str):
    """
    Unload a repository and clean up any temporary files.
    """
    try:
        repo_manager.cleanup_repo(repo_id)
        return {"success": True, "message": f"Repository {repo_id} unloaded"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
