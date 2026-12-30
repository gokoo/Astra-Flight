"""Two roles, two candidates. A tiny exact oracle for a portfolio example.
Run with Python 3.8+. These scores are synthetic. No packages or network needed.
"""
from itertools import permutations, product

fit = {"API": {"A": 86, "B": 76}, "Reconciliation": {"A": 86}}

def greedy(order):
    used = set()
    picks = []
    for role in order:
        candidates = (x for x in fit[role] if x not in used)
        p = max(candidates, key=fit[role].get, default=None)
        picks.append(p)
        if p is not None:
            used.add(p)
    return picks

def score(order, picks):
    occupied = [x for x in picks if x is not None]
    assert len(occupied) == len(set(occupied))
    return len(occupied), sum(fit[r][p] for r,p in zip(order,picks) if p is not None)

def exact(order):
    # Exponential enumeration for miniature test cases only.
    choices = [[None, *fit[r]] for r in order]
    plans = (xs for xs in product(*choices)
             if len(set(xs) - {None}) == sum(p is not None for p in xs))
    return max(plans, key=lambda xs: score(order,xs))

if __name__ == "__main__":
    for order in permutations(fit):
        for method in (greedy, exact):
            picks = method(order)
            print(method.__name__, dict(zip(order,picks)), score(order,picks))
        assert score(order,exact(order)) == (2,162)

