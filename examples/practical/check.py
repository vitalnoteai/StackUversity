import sys

print(sys.executable)
print("Isolated" if sys.prefix != sys.base_prefix else "Base environment")
