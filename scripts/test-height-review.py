"""Offline segmentation checks on unit-spaced synthetic roof grids."""
import runpy
import unittest
from pathlib import Path
from typing import Any

import numpy as np
from rasterio.transform import from_origin
from shapely.geometry import box

review: dict[str, Any] = runpy.run_path(str(Path(__file__).with_name("height-review.py")))
split = review["roof_parts"]


class RoofTest(unittest.TestCase):
    def setUp(self) -> None:
        self.grid = np.ones((2, 80, 80), dtype=np.float32)
        self.grid[0] *= 12
        self.poly = box(0, 0, 80, 80)

    def result(self) -> Any:
        return split(self.poly, self.grid, from_origin(0, 80, 1, 1))

    def test_two_upper_roofs(self) -> None:
        self.grid[0, 16:58, 10:32] = 36
        self.grid[0, 16:58, 48:70] = 36
        found = self.result()
        self.assertEqual(found.base, 12)
        self.assertEqual(len(found.parts), 2)
        for part in found.parts:
            self.assertTrue(self.poly.contains(part.footprint))
            self.assertEqual(part.height, 36)
        self.assertFalse(found.parts[0].footprint.intersects(found.parts[1].footprint))

    def test_ramp(self) -> None:
        self.grid[0] += np.linspace(0, 24, 80)
        self.assertIsNone(self.result())

    def test_confidence_and_ceiling(self) -> None:
        self.grid[0, 10:60, 10:60] = 98
        self.assertIsNone(self.result())
        self.grid[0, 10:60, 10:60] = 32
        self.grid[1, 10:60, 10:60] = .2
        self.assertIsNone(self.result())

    def test_flat_and_spike(self) -> None:
        self.assertIsNone(self.result())
        self.grid[0, 20:23, 30:33] = 85
        self.assertIsNone(self.result())


if __name__ == "__main__":
    unittest.main()
