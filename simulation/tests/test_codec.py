"""用报告第 4 节的手算结果核对编解码。"""

import unittest

from simulation.codec import (
    SINGLE_ERRORS, Decoded, decode, divide_by_g, encode, flip, rotate_right, syndrome,
)


class CodecTests(unittest.TestCase):
    def test_basis_and_linearity(self):
        examples = {
            "1000": "1101000",
            "0100": "0110100",
            "0010": "0011010",
            "0001": "0001101",
            "1010": "1110010",  # g + x²g
            "0000": "0000000",
        }
        for message, word in examples.items():
            with self.subTest(message=message):
                self.assertEqual(encode(message), word)
                self.assertEqual(divide_by_g(word), (message, "000"))
                self.assertEqual(decode(word), Decoded("000", None, word, message))

    def test_single_error_table(self):
        remainders = ["100", "010", "001", "110", "011", "111", "101"]
        self.assertEqual(SINGLE_ERRORS, {s: p for p, s in enumerate(remainders, 1)})
        for p, expected in enumerate(remainders, 1):
            with self.subTest(position=p):
                error = "0" * (p - 1) + "1" + "0" * (7 - p)
                self.assertEqual(syndrome(error), expected)
                self.assertEqual(decode(error), Decoded(expected, p, "0000000", "0000"))

    def test_single_error(self):
        received = flip("1101000", 7)
        self.assertEqual(received, "1101001")
        self.assertEqual(decode(received), Decoded("101", 7, "1101000", "1000"))

    def test_double_error_miscorrection(self):
        received = flip("1101000", 1, 2)
        self.assertEqual(received, "0001000")
        self.assertEqual(received, flip("0000000", 4))
        self.assertEqual(decode(received), Decoded("110", 4, "0000000", "0000"))

    def test_cyclic_shift_and_parity(self):
        self.assertEqual(rotate_right("1101000"), "0110100")
        y = "1101001"
        self.assertEqual(rotate_right(y), "1110100")
        self.assertEqual(syndrome(rotate_right(y)), "100")
        for _ in range(7):
            s = syndrome(y)
            check = sum(int(y[i]) for i in (0, 2, 3, 4)) % 2
            self.assertEqual(check, int(s[0]) ^ int(s[2]))
            y = rotate_right(y)
        self.assertEqual(y, "1101001")

    def test_invalid_words(self):
        for function, width in [(encode, 4), (decode, 7), (divide_by_g, 7),
                                (rotate_right, 7), (flip, 7), (syndrome, 7)]:
            for value in (None, 0, "1" * (width - 1), "0" * (width + 1), "2" * width):
                with self.subTest(function=function.__name__, value=value):
                    with self.assertRaises(ValueError):
                        function(value)

    def test_flip_positions(self):
        self.assertEqual(flip("1101000"), "1101000")
        for positions in [(0,), (8,), (-1,), (2, 2), (1.5,), (True,), ("1",)]:
            with self.subTest(positions=positions):
                with self.assertRaises(ValueError):
                    flip("1101000", *positions)
