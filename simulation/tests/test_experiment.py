"""对照报告中的理论结果，逐条核对穷举实验。"""

import unittest
from collections import Counter

from simulation.codec import rotate_right, syndrome
from simulation.experiment import (
    Counts, codebook, distances, summarize, syndrome_table, trials,
)


class ExperimentTests(unittest.TestCase):
    def setUp(self):
        self.book = codebook()

    def test_code_space(self):
        words = set(self.book.values())
        self.assertEqual(set(self.book), {f"{i:04b}" for i in range(16)})
        self.assertEqual(len(words), 16)
        self.assertEqual({rotate_right(word) for word in words}, words)
        for word in words:
            self.assertEqual(syndrome(word), "000")
            self.assertEqual(sum(int(word[i]) for i in (0, 2, 3, 4)) % 2, 0)

    def test_pairwise_distances(self):
        pairs = distances(self.book)
        self.assertEqual(len(pairs), 120)
        self.assertEqual(min(pairs), 3)
        self.assertEqual(Counter(pairs), {3: 56, 4: 56, 7: 8})

    def test_syndrome_table(self):
        self.assertEqual(syndrome_table(), {
            None: "000", 1: "100", 2: "010", 3: "001",
            4: "110", 5: "011", 6: "111", 7: "101",
        })

    def test_injected_and_decoded_positions(self):
        for weight, size in enumerate((16, 112, 336)):
            seen = set()
            for m, errors, received, result in trials(self.book, weight):
                with self.subTest(message=m, errors=errors):
                    sent = self.book[m]
                    changed = tuple(p for p in range(1, 8) if sent[p-1] != received[p-1])
                    self.assertEqual(changed, errors)
                    self.assertEqual(len(changed), weight)
                    seen.add((m, changed))
                    self.assertEqual(result.corrected, self.book[result.message])
                    if weight == 0:
                        self.assertIsNone(result.position)
                    elif weight == 1:
                        self.assertEqual(result.position, errors[0])
                    else:
                        self.assertIn(result.position, range(1, 8))
                        self.assertNotIn(result.position, errors)
                        self.assertNotEqual(result.message, m)
            self.assertEqual(len(seen), size)

    def test_transmission_counts(self):
        self.assertEqual(summarize(self.book, 0), Counts(16, 0, 16, 0, 0))
        self.assertEqual(summarize(self.book, 1), Counts(112, 112, 112, 0, 0))
        self.assertEqual(summarize(self.book, 2), Counts(336, 336, 0, 336, 0))

    def test_undetected_is_not_miscorrected(self):
        # 单独检查漏检计数。全零码字的三错中，七个重量为 3 的码字会漏检。
        row = summarize({"0000": "0000000"}, 3)
        self.assertEqual(row.undetected, 7)
        self.assertEqual(row.miscorrected, 28)
