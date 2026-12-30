import unittest
from fixture import FixtureRead, TF

class FixtureTests(unittest.TestCase):
    def setUp(self):
        self.fixture = FixtureRead()

    def test_identity_and_capability(self):
        status = self.fixture.status()
        self.assertTrue(status['isFixture'])
        self.assertTrue(status['isDemo'])
        self.assertEqual(status['accountRef'], 'fixture-only')
        self.assertFalse(status['capabilities']['trade'])
        self.assertEqual(set(status['timeframes']), set(TF))

    def test_quote_and_all_candle_periods(self):
        quote = self.fixture.quote
        self.assertLess(quote['bid'], quote['ask'])
        for tf in TF:
            sample = self.fixture.candles(tf, 3)
            self.assertTrue(sample['isFixture'])
            self.assertEqual(len(sample['rows']), 4)
            for row in sample['rows']:
                for side in ('bid', 'ask'):
                    candle = row[side]
                    self.assertLessEqual(candle['low'], min(candle['open'], candle['close']))
                    self.assertGreaterEqual(candle['high'], max(candle['open'], candle['close']))

    def test_no_positions_and_fixture_history(self):
        self.assertEqual(self.fixture.positions()['positions'], [])
        self.assertEqual(self.fixture.positions()['orders'], [])
        self.assertTrue(self.fixture.history()['deals'][0]['isFixture'])
        with self.assertRaises(ValueError):
            self.fixture.candles('INVALID', 1)

if __name__ == '__main__':
    unittest.main()
