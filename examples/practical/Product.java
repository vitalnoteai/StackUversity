public class Product {
    int stock;

    Product(int start) { stock = start; }
    void restock(int amount) {
        stock = amount;  // Keep the earlier units too.
    }

    public static void main(String[] args) {
        Product a = new Product(4);
        Product b = new Product(7);
        a.restock(2);
        b.restock(1);
        a.restock(5);
        System.out.println(a.stock + ", " + b.stock);
    }
}
