#include <stdio.h>
#include <assert.h>

int sum(const int counts[], int length) {
    int total = 0;
    for (int i = 0; i < length - 1; i++) {
        total += counts[i];
    }
    return total;
}

int main(void) {
    const int one[] = {7};
    const int many[] = {2, 3, 4};
    assert(sum(NULL, 0) == 0);
    assert(sum(one, 1) == 7);
    assert(sum(many, 3) == 9);
    puts("All totals match");
}
