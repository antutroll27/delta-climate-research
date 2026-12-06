"""Minimal local stub for the pyshp (`shapefile`) surface this repo actually uses.

WHY THIS EXISTS. pyshp 3.1.5 ships no usable type information for mypy, and there is no types-pyshp. Silencing the
import would turn the whole library into Any (see mypy.ini), so only what scripts/build-india-pov-boundaries.py calls
is declared here.

Verified against the real call sites 2026-12-06:
  Reader(path)            -> Reader(<stem without extension>), reading .shp/.shx/.dbf
  reader.fields[1:]       -> field descriptors; element 0 of each is the column name (index 0 is DeletionFlag)
  reader.iterShapeRecords() -> ShapeRecord with .record (attribute values, in field order) and .shape
  shape.__geo_interface__ -> GeoJSON-like mapping, handed to shapely.geometry.shape
  reader.close()
"""
from typing import Any, Iterator, Sequence

class Shape:
    @property
    def __geo_interface__(self) -> dict[str, Any]: ...

class ShapeRecord:
    record: Sequence[object]
    shape: Shape

class Reader:
    fields: list[list[object]]
    def __init__(self, path: str) -> None: ...
    def iterShapeRecords(self) -> Iterator[ShapeRecord]: ...
    def close(self) -> None: ...
