"""A small, independent experiment for the Zhiqing staffing essay.
Run 'python3 matching.py' with Python 3.8+ and no third-party packages.
This is an article prototype, not the product's staffing service.

Rows are slots. Columns are people. None means ineligible. All scores
are integers. Each person can occupy at most one slot. First maximise the
number of filled slots, then maximise the sum of their scores. No pins,
multi-role staff, time windows or cross-team constraints in this experiment.
"""
from itertools import product


def value(table, picks):
    """Validate a proposed assignment before comparing the two criteria."""
    assert len(picks) == len(table)
    pairs = [(r, p) for r, p in enumerate(picks) if p is not None]
    assert len(pairs) == len({p for _, p in pairs})
    assert all(0 <= p < len(table[r]) and table[r][p] is not None for r, p in pairs)
    return len(pairs), sum(table[r][p] for r, p in pairs)


def sequential(table, scarce_first=False):
    order = range(len(table))
    if scarce_first:
        # A one-off, stable sort. Tied slots stay in request order.
        order = sorted(order, key=lambda r: sum(v is not None for v in table[r]))
    used = set()
    picks = [None] * len(table)
    for r in order:
        available = (p for p, v in enumerate(table[r]) if v is not None and p not in used)
        # max keeps the first occurrence for equal scores. That is column order.
        p = max(available, key=table[r].__getitem__, default=None)
        if p is not None:
            picks[r] = p
            used.add(p)
    return picks


def reschedule(table):
    """Each step starts with the fewest remaining candidates. Ties use row order."""
    used, waiting = set(), list(range(len(table)))
    picks = [None] * len(table)
    while waiting:
        pool = {r: [p for p, v in enumerate(table[r]) if v is not None and p not in used]
                for r in waiting}
        r = min(waiting, key=lambda i: len(pool[i]))
        waiting.remove(r)
        if pool[r]:
            p = max(pool[r], key=table[r].__getitem__)
            picks[r] = p
            used.add(p)
    return picks


def exhaustive(table):
    """Independent oracle. Enumerate legal partial assignments, including empty slots."""
    choices = [[None] + [p for p, v in enumerate(row) if v is not None] for row in table]
    best, objective = [None] * len(table), (0, 0)
    for picks in product(*choices):
        assigned = [p for p in picks if p is not None]
        if len(set(assigned)) != len(assigned):
            continue
        score = value(table, picks)
        if score > objective:
            best, objective = list(picks), score
    return best


def matching(table):
    """Min-cost maximum bipartite matching by shortest augmenting paths.

    Node IDs [0, m) denote slots and [m, m+n) denote people. The remaining
    two IDs are the source (s) and sink (t). Rebuilding the residual graph
    after each augmentation keeps this tiny implementation easy to inspect.
    """
    m = len(table)
    n = len(table[0]) if m else 0
    assert all(len(row) == n for row in table)
    s, t = m + n, m + n + 1
    picks = [None] * m
    while True:
        edges = [(s, r, 0) for r in range(m) if picks[r] is None]
        for r, row in enumerate(table):
            for p, score in enumerate(row):
                if score is None:
                    continue
                if picks[r] == p:
                    edges.append((m + p, r, score))  # undo an earlier choice
                else:
                    edges.append((r, m + p, -score))
        edges.extend((m + p, t, 0) for p in range(n) if p not in picks)

        # Bellman-Ford allows negative costs. A minimum-cost flow at
        # the current cardinality has no negative-cost residual cycle.
        dist, parent = [float("inf")] * (t + 1), [None] * (t + 1)
        dist[s] = 0
        for _ in range(t):
            changed = False
            for a, b, cost in edges:
                if dist[a] + cost < dist[b]:
                    dist[b] = dist[a] + cost
                    parent[b] = a
                    changed = True
            if not changed:
                break
        if parent[t] is None:
            return picks
        # Even a positive-cost path is worth taking. Filling one extra
        # position takes precedence over the sum of individual scores.
        b = t
        while b != s:
            a = parent[b]
            if a < m and m <= b < s:
                picks[a] = b - m
            b = a


def audit():
    variants = ("request order", "scarce first", "recount each turn", "augmenting paths")
    # Columns are disjoint: missed slots, lower score only, or both optimal.
    totals = [[0, 0, 0] for _ in variants]
    full = gains = losses = 0
    for entries in product((None, 1, 2), repeat=9):
        matrix = [entries[i:i + 3] for i in range(0, 9, 3)]
        optimum = value(matrix, exhaustive(matrix))
        full += optimum[0] == 3
        scores = [value(matrix, sequential(matrix)), value(matrix, sequential(matrix, True)),
                  value(matrix, reschedule(matrix)), value(matrix, matching(matrix))]
        gains += scores[1][0] > scores[0][0]
        losses += scores[1][0] < scores[0][0]
        assert scores[3] == optimum, (matrix, scores, optimum)
        for row, result in zip(totals, scores):
            assert result <= optimum
            category = 0 if result[0] < optimum[0] else 1 if result[1] < optimum[1] else 2
            row[category] += 1
    print("All matrices:", 3**9, "| Three slots feasible:", full)
    print("Scarce first changed occupied count: more", gains, "fewer", losses)
    for name, row in zip(variants, totals):
        print(name, dict(zip(("underfilled", "lower fit only", "optimal"), row)))
    return totals


if __name__ == "__main__":
    four = [[None, None, None, 2], [None, None, 2, None],
            [2, None, 1, 1], [2, 1, None, None]]
    assert sequential(four) == [3, 2, 0, 1]
    assert sequential(four, True) == [3, 2, None, 0]
    assert value(four, matching(four)) == (4, 7)
    assert reschedule(four) == [3, 2, 0, 1]
    tied = [[2, None, 1], [2, 1, None], [2, 1, None]]
    assert reschedule(tied) == [0, 1, None]
    assert value(tied, matching(tied)) == (3, 4)
    examples = [
        four,
        [[86, 76], [86, None]],
        [[2, None, 1], [2, 1, None], [2, 1, None]],
        [[86, 1], [1, None]],  # a second pick can reduce total fit
        [[4, 8, 3], [0, None, -1]],  # rectangular, including zero and negative
        [[2, 1], [2, 1], [None, 1]],
        [[None]], [[], []], [],
    ]
    for example in examples:
        sol = matching(example)
        assert value(example, sol) == value(example, exhaustive(example))
        print(example, "->", sol, value(example, sol))
    assert __debug__, "Run with assertions enabled"
    results = audit()
    assert results == [[4600, 2148, 12935], [672, 2594, 16417], [192, 2616, 16875],
                       [0, 0, 19683]]
