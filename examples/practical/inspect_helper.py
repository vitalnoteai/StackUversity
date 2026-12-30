import totals
from importlib.metadata import version

print(version("training-totals"))
print(totals.count(["Plan", "Test"]))
