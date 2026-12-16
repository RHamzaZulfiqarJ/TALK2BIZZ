from collections.abc import Callable
from typing import Generic, TypeVar

T = TypeVar("T")


class Registry(Generic[T]):
    """Named implementations of one integration interface."""

    def __init__(self, kind: str):
        self.kind = kind
        self._factories: dict[str, Callable[[], T]] = {}

    def register(self, name: str) -> Callable[[Callable[[], T]], Callable[[], T]]:
        """Class or function decorator: `@registry.register("stub")`."""
        def decorator(factory: Callable[[], T]) -> Callable[[], T]:
            if name in self._factories:
                raise ValueError(f"{self.kind} implementation {name!r} is already registered")
            self._factories[name] = factory
            return factory

        return decorator

    @property
    def names(self) -> list[str]:
        return sorted(self._factories)

    def create(self, name: str) -> T:
        """Build the implementation chosen in settings. Unknown names fail loudly."""
        try:
            factory = self._factories[name]
        except KeyError:
            available = ", ".join(self.names) or "none"
            raise ValueError(
                f"Unknown {self.kind} implementation {name!r}. Available: {available}"
            ) from None
        return factory()
