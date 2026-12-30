#include <cassert>
#include <iostream>
#include <vector>

int emptyBins(const std::vector<int>& counts) {
    int total = 0;
    for (int count : counts) {
        if (count > 0) total++;
    }
    return total;
}

int main() {
    assert(emptyBins({}) == 0);
    assert(emptyBins({2, 0, 8, 0, 0}) == 3);
    assert(emptyBins({4, 5}) == 0);
    std::cout << "All counts match\n";
}
