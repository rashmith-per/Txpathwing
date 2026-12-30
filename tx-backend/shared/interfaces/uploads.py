"""Files a signed-in person uploads. They are kept in the database, next to the row they belong to.

The kind of a file is decided by its first bytes: the name and type the browser sends can say anything.
"""

import base64

from rest_framework import serializers

PHOTO_KINDS = {"image/jpeg": b"\xff\xd8\xff", "image/png": b"\x89PNG\r\n\x1a\n", "image/webp": b"RIFF"}
PHOTO_LIMIT = 1024 * 1024
RESUME_KINDS = {
    ".pdf": ("application/pdf", b"%PDF-"),
    ".doc": ("application/msword", b"\xd0\xcf\x11\xe0"),
    ".docx": ("application/vnd.openxmlformats-officedocument.wordprocessingml.document", b"PK\x03\x04"),
}
RESUME_LIMIT = 5 * 1024 * 1024


def _refuse(field, message):
    raise serializers.ValidationError({field: [message]})


def _read(request, field, limit, too_big):
    upload = request.FILES.get(field)
    if upload is None:
        _refuse(field, "Choose a file to upload.")
    if upload.size > limit:
        _refuse(field, too_big)
    return upload.name, upload.read()


def read_photo(request):
    """Returns (bytes, content type)."""
    _, data = _read(request, "photo", PHOTO_LIMIT, "The picture must be 1 MB or smaller.")
    for content_type, start in PHOTO_KINDS.items():
        if data.startswith(start) and (content_type != "image/webp" or data[8:12] == b"WEBP"):
            return data, content_type
    _refuse("photo", "Upload a JPG, PNG or WEBP picture.")


def read_resume(request):
    """Returns (bytes, content type, file name)."""
    name, data = _read(request, "resume", RESUME_LIMIT, "The resume must be 5 MB or smaller.")
    suffix = name[name.rfind("."):].lower()
    content_type, start = RESUME_KINDS.get(suffix, ("", None))
    if start is None or not data.startswith(start):
        _refuse("resume", "Upload your resume as a PDF, DOC or DOCX file.")
    return data, content_type, name[-150:]


def data_url(data, content_type):
    return f"data:{content_type};base64,{base64.b64encode(bytes(data)).decode()}" if data else ""
