// js/data/products.js 
// Image paths are relative to the SITE ROOT (e.g. "assets/img/products/x.jpg").
// Pages inside /pages must prefix them with "../" (listing.js does this).
// "Newest" sorting uses the highest id as the newest product.
window.PRODUCTS = [
    // ---- phones ----
    { id: 1, name: "iPhone 15", category: "phones", brand: "Apple", price: 799, oldPrice: 899, rating: 4.7, image: "assets/img/products/iphone-15.jpg", specs: { Display: "6.1 in OLED", Storage: "128 GB", Camera: "48 MP", Battery: "3349 mAh" }, stock: 25 },
    { id: 2, name: "Galaxy S24", category: "phones", brand: "Samsung", price: 749, oldPrice: 849, rating: 4.6, image: "assets/img/products/galaxy-s24.jpg", specs: { Display: "6.2 in AMOLED", Storage: "256 GB", Camera: "50 MP", Battery: "4000 mAh" }, stock: 18 },
    { id: 3, name: "Xiaomi 14", category: "phones", brand: "Xiaomi", price: 599, oldPrice: 699, rating: 4.4, image: "assets/img/products/xiaomi-14.jpg", specs: { Display: "6.36 in AMOLED", Storage: "256 GB", Camera: "50 MP", Battery: "4610 mAh" }, stock: 12 },
    { id: 4, name: "Pixel 8", category: "phones", brand: "Google", price: 549, oldPrice: 699, rating: 4.5, image: "assets/img/products/pixel-8.jpg", specs: { Display: "6.2 in OLED", Storage: "128 GB", Camera: "50 MP", Battery: "4575 mAh" }, stock: 9 },
    // ---- laptops ----
    { id: 5, name: "MacBook Air M2", category: "laptops", brand: "Apple", price: 999, oldPrice: 1099, rating: 4.8, image: "assets/img/products/macbook-air-m2.jpg", specs: { Display: "13.6 in Retina", CPU: "Apple M2", RAM: "8 GB", Storage: "256 GB SSD" }, stock: 14 },
    { id: 6, name: "Dell XPS 13", category: "laptops", brand: "Dell", price: 1099, oldPrice: 1299, rating: 4.5, image: "assets/img/products/dell-xps-13.jpg", specs: { Display: "13.4 in FHD+", CPU: "Core i7", RAM: "16 GB", Storage: "512 GB SSD" }, stock: 7 },
    { id: 7, name: "ThinkPad E14", category: "laptops", brand: "Lenovo", price: 749, oldPrice: 849, rating: 4.3, image: "assets/img/products/thinkpad-e14.jpg", specs: { Display: "14 in FHD", CPU: "Core i5", RAM: "16 GB", Storage: "512 GB SSD" }, stock: 20 },
    { id: 8, name: "Zenbook 14", category: "laptops", brand: "ASUS", price: 899, oldPrice: 999, rating: 4.4, image: "assets/img/products/zenbook-14.jpg", specs: { Display: "14 in OLED", CPU: "Ryzen 7", RAM: "16 GB", Storage: "512 GB SSD" }, stock: 11 },
    // ---- headphones ----
    { id: 9, name: "WH-1000XM5", category: "headphones", brand: "Sony", price: 349, oldPrice: 399, rating: 4.8, image: "assets/img/products/sony-wh-1000xm5.jpg", specs: { Type: "Over-ear", ANC: "Yes", Battery: "30 h", Connection: "Bluetooth 5.2" }, stock: 30 },
    { id: 10, name: "AirPods Pro 2", category: "headphones", brand: "Apple", price: 249, oldPrice: 279, rating: 4.7, image: "assets/img/products/airpods-pro-2.jpg", specs: { Type: "In-ear", ANC: "Yes", Battery: "6 h", Connection: "Bluetooth 5.3" }, stock: 40 },
    { id: 11, name: "QuietComfort 45", category: "headphones", brand: "Bose", price: 279, oldPrice: 329, rating: 4.6, image: "assets/img/products/bose-qc45.jpg", specs: { Type: "Over-ear", ANC: "Yes", Battery: "24 h", Connection: "Bluetooth 5.1" }, stock: 16 },
    { id: 12, name: "Tune 770NC", category: "headphones", brand: "JBL", price: 99, oldPrice: 129, rating: 4.3, image: "assets/img/products/jbl-tune-770nc.jpg", specs: { Type: "Over-ear", ANC: "Yes", Battery: "70 h", Connection: "Bluetooth 5.3" }, stock: 35 },
    // ---- gaming ----
    { id: 13, name: "PlayStation 5", category: "gaming", brand: "Sony", price: 499, oldPrice: 549, rating: 4.8, image: "assets/img/products/ps5.jpg", specs: { Storage: "825 GB SSD", Output: "4K 120 Hz", Drive: "Disc", Controller: "DualSense" }, stock: 6 },
    { id: 14, name: "Xbox Series X", category: "gaming", brand: "Microsoft", price: 499, oldPrice: 529, rating: 4.7, image: "assets/img/products/xbox-series-x.jpg", specs: { Storage: "1 TB SSD", Output: "4K 120 Hz", Drive: "Disc", Controller: "Wireless" }, stock: 8 },
    { id: 15, name: "Switch OLED", category: "gaming", brand: "Nintendo", price: 349, oldPrice: 379, rating: 4.7, image: "assets/img/products/switch-oled.jpg", specs: { Display: "7 in OLED", Storage: "64 GB", Mode: "Handheld / TV", Battery: "9 h" }, stock: 22 },
    { id: 16, name: "DeathAdder V3", category: "gaming", brand: "Razer", price: 69, oldPrice: 89, rating: 4.5, image: "assets/img/products/razer-deathadder-v3.jpg", specs: { Type: "Gaming mouse", DPI: "30000", Weight: "59 g", Connection: "Wired" }, stock: 0 },
    // ---- TVs ----
    { id: 17, name: "Q60C QLED 55", category: "tvs", brand: "Samsung", price: 599, oldPrice: 699, rating: 4.4, image: "assets/img/products/samsung-q60c-55.jpg", specs: { Size: "55 in", Panel: "QLED", Resolution: "4K", Refresh: "60 Hz" }, stock: 10 },
    { id: 18, name: "C3 OLED 55", category: "tvs", brand: "LG", price: 1299, oldPrice: 1499, rating: 4.8, image: "assets/img/products/lg-c3-55.jpg", specs: { Size: "55 in", Panel: "OLED", Resolution: "4K", Refresh: "120 Hz" }, stock: 5 },
    { id: 19, name: "Bravia X80L 55", category: "tvs", brand: "Sony", price: 649, oldPrice: 749, rating: 4.4, image: "assets/img/products/sony-x80l-55.jpg", specs: { Size: "55 in", Panel: "LED", Resolution: "4K", Refresh: "60 Hz" }, stock: 13 },
    { id: 20, name: "P635 50", category: "tvs", brand: "TCL", price: 299, oldPrice: 379, rating: 4.2, image: "assets/img/products/tcl-p635-50.jpg", specs: { Size: "50 in", Panel: "LED", Resolution: "4K", Refresh: "60 Hz" }, stock: 17 },
    // ---- accessories ----
    { id: 21, name: "Nano 65W Charger", category: "accessories", brand: "Anker", price: 39, oldPrice: 49, rating: 4.6, image: "assets/img/products/anker-65w.jpg", specs: { Output: "65 W", Ports: "2 USB-C + 1 USB-A", Type: "GaN charger" }, stock: 60 },
    { id: 22, name: "MX Master 3S", category: "accessories", brand: "Logitech", price: 99, oldPrice: 119, rating: 4.8, image: "assets/img/products/mx-master-3s.jpg", specs: { Type: "Wireless mouse", DPI: "8000", Battery: "70 days", Connection: "Bluetooth / USB" }, stock: 28 },
    { id: 23, name: "T7 Portable SSD 1TB", category: "accessories", brand: "Samsung", price: 89, oldPrice: 119, rating: 4.7, image: "assets/img/products/samsung-t7-1tb.jpg", specs: { Capacity: "1 TB", Speed: "1050 MB/s", Interface: "USB 3.2" }, stock: 33 },
    { id: 24, name: "PowerCore 20000", category: "accessories", brand: "Anker", price: 49, oldPrice: 59, rating: 4.5, image: "assets/img/products/anker-powercore-20000.jpg", specs: { Capacity: "20000 mAh", Output: "22.5 W", Ports: "USB-C + 2 USB-A" }, stock: 45 }
];