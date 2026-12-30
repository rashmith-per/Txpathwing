from typing import ContextManager, Protocol


class UnitOfWork(Protocol):
    """Calling it opens one transaction: everything inside is saved together or not at all."""

    def __call__(self) -> ContextManager: ...
