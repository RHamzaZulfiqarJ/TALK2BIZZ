"""AI and external-service integration points (docs/modules.md, decision D-015).

Every integration has three parts, kept in one file per integration
(e.g. `app/integrations/discovery.py`):

1. An interface: a `typing.Protocol` describing what the rest of the app may call.
2. Implementations registered on a `Registry`: in v1 only stand-ins ("stub",
   "sample"); real models and services are added later under new names.
3. A setting naming the implementation to use, read through `Registry.create`.

Controllers depend on the interface only, so swapping a stub for a trained model
is a settings change, not a code change in the modules (NFR-10). Example:

    class DiscoverySource(Protocol):
        def search(self, keyword: str, location: str) -> list[FoundBusiness]: ...

    discovery_sources: Registry[DiscoverySource] = Registry("discovery source")

    @discovery_sources.register("sample")
    class SampleDiscoverySource:
        def search(self, keyword, location): ...

    # in a dependency:
    source = discovery_sources.create(settings.discovery_source)
"""

from app.integrations.registry import Registry

__all__ = ["Registry"]
