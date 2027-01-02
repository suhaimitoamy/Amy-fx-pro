"""Generate an exact scaled-integer TSV sample from existing M1 data."""
from collections import Counter
from datetime import datetime, timezone
from decimal import Decimal
import sys
source, destination = sys.argv[1:3]
counts = Counter()
with open(source) as src, open(destination, 'w') as dst:
    for line in src:
        t, *v = line.split()
        year = datetime.fromtimestamp(int(t), timezone.utc).year
        if 2019 <= year <= 2026 and counts[year] < 20_000:
            a = [Decimal(x) * 1000 for x in v]
            assert all(x == int(x) for x in a)
            dst.write('\t'.join([t] + [str(int(x)) for x in a]) + '\n')
            counts[year] += 1
print(dict(counts))
