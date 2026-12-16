"""在临时目录中核验 CSV 的位序、统计和 SVG 的双错位置。"""

import csv
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from xml.etree import ElementTree

from simulation.export import export


class ExportTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(TemporaryDirectory()))
        export(self.root)

    def table(self, name):
        with (self.root / "tables" / name).open(encoding="utf-8", newline="") as file:
            return list(csv.DictReader(file))

    def test_codewords_and_syndromes(self):
        words = self.table("codewords.csv")
        self.assertEqual(len(words), 16)
        self.assertEqual({row["message"] for row in words}, {f"{m:04b}" for m in range(16)})
        for row in words:
            self.assertRegex(row["codeword"], r"^[01]{7}$")
        self.assertIn({"message": "1000", "codeword": "1101000"}, words)
        rows = self.table("syndromes.csv")
        self.assertEqual([r["position"] for r in rows], ["", "1", "2", "3", "4", "5", "6", "7"])
        self.assertEqual([r["syndrome"] for r in rows],
                         ["000", "100", "010", "001", "110", "011", "111", "101"])

    def test_transmissions(self):
        rows = self.table("transmissions.csv")
        fields = ("weight", "cases", "detected", "recovered", "miscorrected", "undetected")
        actual = [tuple(int(r[key]) for key in fields) for r in rows]
        self.assertEqual(actual, [
            (0, 16, 0, 16, 0, 0),
            (1, 112, 112, 112, 0, 0),
            (2, 336, 336, 0, 336, 0),
        ])

    def test_svg_against_syndrome_addition(self):
        # 独立用 s_i + s_j = s_k 逐格检查，包括矩阵的两个对称部分。
        tree = ElementTree.parse(self.root / "figures" / "double_errors.svg")
        cells = {node.get("id"): node.text for node in tree.iter()
                 if node.get("id", "").startswith("pair-")}
        single = ["100", "010", "001", "110", "011", "111", "101"]
        self.assertEqual(len(cells), 42)
        for i, left in enumerate(single, 1):
            for j, right in enumerate(single, 1):
                if i != j:
                    s = f"{int(left, 2) ^ int(right, 2):03b}"
                    self.assertEqual(cells[f"pair-{i}-{j}"], str(single.index(s) + 1))
