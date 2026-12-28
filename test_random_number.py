import io
import unittest
from contextlib import redirect_stdout
from unittest.mock import patch

import random_number


class RandomNumberTests(unittest.TestCase):
    def run_program(self, minimum, maximum):
        output = io.StringIO()
        with (
            patch("builtins.input", side_effect=[str(minimum), str(maximum)]),
            patch("random_number.random.randint", return_value=minimum),
            redirect_stdout(output),
        ):
            random_number.main()
        return output.getvalue()

    def test_valid_range(self):
        output = self.run_program(1, 10)
        self.assertIn("Random number:", output)

    def test_reversed_bounds_are_swapped(self):
        output = io.StringIO()
        with (
            patch("builtins.input", side_effect=["10", "1"]),
            patch("random_number.random.randint", return_value=5) as randint,
            redirect_stdout(output),
        ):
            random_number.main()

        randint.assert_called_once_with(1, 10)
        self.assertEqual(output.getvalue(), "Random number: 5\n")

    def test_equal_bounds(self):
        output = io.StringIO()
        with (
            patch("builtins.input", side_effect=["7", "7"]),
            patch("random_number.random.randint", return_value=7) as randint,
            redirect_stdout(output),
        ):
            random_number.main()

        randint.assert_called_once_with(7, 7)
        self.assertEqual(output.getvalue(), "Random number: 7\n")


if __name__ == "__main__":
    unittest.main()
