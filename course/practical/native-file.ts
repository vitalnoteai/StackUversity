import { integers } from "./numeric.ts";

export function nativeFile(key: string, source: string[]) {
  if (!/^(java|c|cpp)-/.test(key)) return;
  const [a, b, c] = source;
  // Keep downloads useful for the student even if the expression still needs work.
  const list = (s: string) => {
    try {
      return integers(s);
    } catch {
      return [];
    }
  };
  const rows = list(a);
  const counts = rows.join(", ");
  if (key === "java-method" || key === "java-field") {
    const lines =
      key === "java-method"
        ? `    static int left(int stock, int sold) { return ${c}; }

    public static void main(String[] args) {
        System.out.println(left(${Number(a)}, ${Number(b)}));
    }`
        : `    int stock;

    Product(int start) { this.stock = start; }
    void restock(int amount) { this.stock = ${c}; }

    public static void main(String[] args) {
        Product a = new Product(${rows[0] ?? 0});
        Product b = new Product(${rows[1] ?? 0});
${list(b)
  .map((n, i) => "        " + (i % 2 ? "b" : "a") + ".restock(" + n + ");")
  .join("\n")}
        System.out.println(a.stock + ", " + b.stock);
    }`;
    return {
      name: "Product.java",
      source: `// javac Product.java
// java Product
public class Product {
${lines}
}
`,
    };
  }
  if (key === "c-array" || key === "c-loop") {
    const part =
      key === "c-array"
        ? `    if (length == 0) return 0;
    return ${b};`
        : `    int total = 0;
    for (int i = 0; ${b}; i++) {
        total += ${c};
    }
    return total;`;
    return {
      name: "stock.c",
      source: `// cc -std=c17 -Wall -Wextra stock.c -o stock
// ./stock
#include <stdio.h>

int inspect(const int counts[], int length) {
${part}
}

int main(void) {
    const int counts[] = { ${counts || 0} };
    printf("%d\\n", inspect(counts, ${rows.length}));
    return 0;
}
`,
    };
  }
  if (key === "cpp-vector" || key === "cpp-count") {
    const loop =
      key === "cpp-vector"
        ? `    for (std::size_t i = 0; ${b}; i++) {
        total += ${c};
    }`
        : `    for (int count : counts) {
        if (${b}) total += ${c};
    }`;
    return {
      name: "stock.cpp",
      source: `// c++ -std=c++17 -Wall -Wextra stock.cpp -o stock
// ./stock
#include <iostream>
#include <vector>

int inspect(const std::vector<int>& counts) {
    int total = 0;
${loop}
    return total;
}

int main() {
    std::cout << inspect({ ${counts} }) << '\\n';
}
`,
    };
  }
}
