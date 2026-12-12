"""Microsoft PowerPoint COM conversion helper.

Requires Windows, Microsoft PowerPoint desktop, and pywin32.
"""
from __future__ import annotations

import os
from pathlib import Path


def ppt_to_pdf(input_ppt_path: str, output_pdf_folder: str | None = None) -> str:
    """Convert a .ppt/.pptx file to PDF using the installed PowerPoint application.

    Returns the absolute output path. Raises RuntimeError when conversion fails.
    """
    source = Path(input_ppt_path).expanduser().resolve()
    if not source.is_file():
        raise FileNotFoundError(f"PowerPoint file not found: {source}")
    if source.suffix.lower() not in {".ppt", ".pptx"}:
        raise ValueError("Only .ppt and .pptx files can be converted.")

    output_dir = (
        Path(output_pdf_folder).expanduser().resolve()
        if output_pdf_folder
        else source.parent
    )
    output_dir.mkdir(parents=True, exist_ok=True)
    output_pdf = output_dir / f"{source.stem}.pdf"

    try:
        import pythoncom
        import win32com.client
    except ImportError as exc:
        raise RuntimeError(
            "PowerPoint preview requires pywin32. Install it with "
            "'python -m pip install pywin32' in the backend environment."
        ) from exc

    powerpoint = None
    presentation = None
    initialized_com = False
    temporary_pdf = output_dir / f".{source.stem}.{os.getpid()}.tmp.pdf"
    try:
        # FastAPI runs synchronous endpoints in worker threads; initialize COM
        # explicitly for the current worker thread.
        pythoncom.CoInitialize()
        initialized_com = True
        powerpoint = win32com.client.DispatchEx("PowerPoint.Application")
        powerpoint.Visible = 0
        powerpoint.DisplayAlerts = 0
        presentation = powerpoint.Presentations.Open(
            str(source), ReadOnly=True, Untitled=False, WithWindow=False
        )
        # 32 is PowerPoint's ppSaveAsPDF format value, matching the supplied script.
        presentation.SaveAs(str(temporary_pdf), 32)
        if not temporary_pdf.is_file() or temporary_pdf.stat().st_size == 0:
            raise RuntimeError("PowerPoint did not produce a valid PDF file.")
        temporary_pdf.replace(output_pdf)
        return str(output_pdf)
    except Exception as exc:
        raise RuntimeError(f"PowerPoint conversion failed: {exc}") from exc
    finally:
        if presentation is not None:
            try:
                presentation.Close()
            except Exception:
                pass
        if powerpoint is not None:
            try:
                powerpoint.Quit()
            except Exception:
                pass
        if temporary_pdf.exists():
            try:
                temporary_pdf.unlink()
            except OSError:
                pass
        if initialized_com:
            pythoncom.CoUninitialize()
