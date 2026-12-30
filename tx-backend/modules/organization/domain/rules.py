import re

LOGO_PATTERN = re.compile(r"(https?://|data:image/(png|jpe?g|svg\+xml|webp|gif);base64,)")
MAX_LOGO_CHARS = 3_600_000  # a 2.5 MB image once base64 encoded
