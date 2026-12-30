"""Companion to Same answers, three scores.
Place audit.csv in the same directory. Python 3.9+ standard library only.
This checks paired totals and the bigram example, not an LLM or the whole grader.
"""
from pathlib import Path
import csv

with Path(__file__).with_name('audit.csv').open(encoding='utf-8') as f:
    rows = list(csv.DictReader(f))
assert [int(r['no']) for r in rows] == list(range(1,31))
for key in ('declared','sentence','comma'):
    print(key, sum(int(row[key]) for row in rows), '/',len(rows))
for a,b in [('1','0'),('0','1')]:
    print('sentence',a,'-> comma',b,[int(r['no']) for r in rows if (r['sentence'],r['comma'])==(a,b)])
assert all(r['sentence_unsupported']==r['sentence_insufficient']=='0' for r in rows)
assert all(r['sentence']==r['sentence_gold_match'] for r in rows)

def units(text):
    text=''.join(c for c in text.lower() if c.isalnum())
    return set(text[i:i+2] for i in range(len(text)-1))

for index,answer in [
    (11,'交叉核验流程1并不必然避免事实错误，因为若使用同一来源材料，仍可能继承来源中的错误。'),
    (13,'交叉核验流程3并不必然避免事实错误。')]:
    gold = f'交叉核验流程{index-10}不必然避免事实错误'
    a,b = units(gold),units(answer)
    print('row',index,'Jaccard',len(a&b),'/',len(a|b),'=',round(len(a&b)/len(a|b),3))

