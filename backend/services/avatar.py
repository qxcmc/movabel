"""
Avatar service layer — wraps Live2D backend and model downloader.

Provides a singleton interface for Live2D model management, lip-sync,
expression control, and model downloading, used by the avatar API routes.
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Optional

from ..backends.live2d_backend import Live2DBackend
from . import avatar_downloader as downloader

logger = logging.getLogger(__name__)

# ── backend singleton ────────────────────────────────────────────────

_live2d: Optional[Live2DBackend] = None


def get_live2d_backend() -> Live2DBackend:
    """Get or create the Live2D backend singleton."""
    global _live2d
    if _live2d is None:
        _live2d = Live2DBackend()
    return _live2d


# ── model management ─────────────────────────────────────────────────


def list_models() -> list[dict]:
    """List all installed Live2D models."""
    return get_live2d_backend().list_installed_models()


def get_model_info(model_id: str) -> dict | None:
    """Get detailed information about a specific model."""
    return get_live2d_backend().get_model_info(model_id)


def get_model_path(model_id: str) -> Path:
    """Get the path to a model directory."""
    return get_live2d_backend().get_model_path(model_id)


def delete_model(model_id: str) -> bool:
    """Delete an installed Live2D model."""
    return get_live2d_backend().delete_model(model_id)


def get_model_expressions(model_id: str) -> list[dict]:
    """Get expressions for a specific model with parameter values."""
    return get_live2d_backend().get_model_expressions(model_id)


def get_default_expressions() -> list[dict]:
    """Return the standard Live2D expression parameter presets."""
    return get_live2d_backend().get_default_expressions()


# ── download ─────────────────────────────────────────────────────────


def get_models_dir() -> Path:
    """Get the Live2D models directory."""
    return get_live2d_backend().get_models_dir()


def get_available_official_models() -> list[str]:
    """Return the list of available official model IDs for download."""
    return list(downloader.AVAILABLE_MODELS)


def is_model_installed(model_id: str) -> bool:
    """Check if a free model is already installed."""
    return downloader.is_model_installed(model_id)


def download_and_install_model(model_id: str, target_dir: str) -> None:
    """Download and install a Live2D model to the target directory."""
    downloader.download_and_install_model(model_id, target_dir)


# ── lip-sync ─────────────────────────────────────────────────────────


async def analyze_audio(
    audio_path: str,
    sample_rate: int = 22050,
    frame_rate: int = 30,
    sensitivity: float = 1.0,
    include_visemes: bool = False,
) -> dict:
    """
    Analyze an audio file for lip-sync.

    Produces a frame-by-frame breakdown of mouth parameters.

    Args:
        audio_path: Path to audio file
        sample_rate: Target sample rate for analysis
        frame_rate: Frames per second for output
        sensitivity: Multiplier for mouth openness
        include_visemes: Include viseme/phoneme labels

    Returns:
        Dict with 'frames' list and 'duration_ms', 'frame_count', etc.
    """
    return await get_live2d_backend().analyze_audio(
        audio_path=audio_path,
        sample_rate=sample_rate,
        frame_rate=frame_rate,
        sensitivity=sensitivity,
        include_visemes=include_visemes,
    )
