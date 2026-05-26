package database

import (
	"database/sql"
	"encoding/json"
	"log"
	"math/rand"

	"golang.org/x/crypto/bcrypt"
)

func Seed(db *sql.DB) {
	var count int
	db.QueryRow("SELECT COUNT(*) FROM users").Scan(&count)
	if count > 0 {
		return
	}
	log.Println("Seeding database...")
	seedUsers(db)
	seedProducts(db)
	seedDemoOrders(db)
	log.Println("Seed complete")
}

func mustHash(pw string) string {
	hash, err := bcrypt.GenerateFromPassword([]byte(pw), bcrypt.DefaultCost)
	if err != nil {
		panic(err)
	}
	return string(hash)
}

func seedUsers(db *sql.DB) {
	users := []struct {
		id       int
		username string
		password string
		email    string
		phone    string
	}{
		{1, "admin", "admin123", "admin@shopapp.local", "13800000001"},
		{2, "demo", "demo123", "demo@shopapp.local", "13800000002"},
	}
	for _, u := range users {
		db.Exec("INSERT INTO users (id, username, password_hash, email, phone) VALUES (?, ?, ?, ?, ?)",
			u.id, u.username, mustHash(u.password), u.email, u.phone)
	}
}

func seedProducts(db *sql.DB) {
	var count int
	db.QueryRow("SELECT COUNT(*) FROM products").Scan(&count)
	if count > 0 {
		return
	}

	categoryProducts := map[string][]productSeed{
		"电子产品": electronicsProducts,
		"服装":     clothingProducts,
		"食品":     foodProducts,
		"家居":     homeProducts,
		"运动":     sportsProducts,
	}

	for category, items := range categoryProducts {
		for _, p := range items {
			defaultImage := "https://picsum.photos/seed/" + p.name + "/400/400"
			images := []string{defaultImage}
			if p.rating > 4.5 {
				images = append(images, "https://picsum.photos/seed/"+p.name+"2/400/400")
			}
			imgs, _ := json.Marshal(images)
			db.Exec(`INSERT INTO products (name, description, price, original_price, images, category, stock, sales, rating) 
				VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
				p.name, p.desc, p.price, p.origPrice, string(imgs), category, p.stock, p.sales, p.rating,
			)
		}
	}
}

type productSeed struct {
	name      string
	desc      string
	price     float64
	origPrice float64
	stock     int
	sales     int
	rating    float64
}

func seedDemoOrders(db *sql.DB) {
	var count int
	db.QueryRow("SELECT COUNT(*) FROM orders").Scan(&count)
	if count > 0 {
		return
	}

	type item struct {
		name  string
		price float64
		qty   int
		image string
	}

	orders := []struct {
		userID    int
		orderNo   string
		status    string
		createdAt string
		items     []item
	}{
		{1, "ORD2026010100001", "delivered", "2026-01-15 10:30:00", []item{
			{"iPhone 15 Pro Max", 8999.00, 1, "https://picsum.photos/seed/iphone15/400/400"},
		}},
		{1, "ORD2026031500002", "shipped", "2026-03-20 14:20:00", []item{
			{"机械革命极光Pro笔记本", 6299.00, 1, "https://picsum.photos/seed/laptop1/400/400"},
			{"罗技G502鼠标", 299.00, 1, "https://picsum.photos/seed/mouse1/400/400"},
		}},
		{1, "ORD2026042200003", "paid", "2026-04-22 09:15:00", []item{
			{"男士休闲夹克", 459.00, 2, "https://picsum.photos/seed/jacket1/400/400"},
			{"纯棉圆领T恤", 99.00, 3, "https://picsum.photos/seed/tshirt1/400/400"},
		}},
		{2, "ORD2026020800001", "delivered", "2026-02-08 16:45:00", []item{
			{"索尼WH-1000XM5耳机", 2299.00, 1, "https://picsum.photos/seed/sonywh1/400/400"},
		}},
		{2, "ORD2026040100002", "cancelled", "2026-04-01 11:00:00", []item{
			{"空气炸锅", 349.00, 1, "https://picsum.photos/seed/airfryer/400/400"},
			{"不锈钢保温杯", 129.00, 2, "https://picsum.photos/seed/thermos/400/400"},
		}},
		{2, "ORD2026050100003", "pending", "2026-05-01 08:30:00", []item{
			{"蛋白粉增肌粉", 259.00, 1, "https://picsum.photos/seed/protein/400/400"},
			{"健身手套", 89.00, 1, "https://picsum.photos/seed/gymgloves/400/400"},
		}},
	}

	for _, o := range orders {
		var total float64
		for _, it := range o.items {
			total += it.price * float64(it.qty)
		}
		res, err := db.Exec("INSERT INTO orders (order_no, user_id, total_amount, status, created_at) VALUES (?, ?, ?, ?, ?)",
			o.orderNo, o.userID, total, o.status, o.createdAt)
		if err != nil {
			log.Printf("Failed to seed order %s: %v", o.orderNo, err)
			continue
		}
		orderID, _ := res.LastInsertId()
		for _, it := range o.items {
			db.Exec("INSERT INTO order_items (order_id, product_name, price, quantity, image) VALUES (?, ?, ?, ?, ?)",
				orderID, it.name, it.price, it.qty, it.image,
			)
		}
		if o.status != "pending" && o.status != "cancelled" {
			paymentNo := "PAY" + o.orderNo[3:]
			payStatus := "paid"
			if o.status == "delivered" {
				payStatus = "paid"
			}
			db.Exec("INSERT INTO payments (payment_no, order_id, amount, method, status) VALUES (?, ?, ?, ?, ?)",
				paymentNo, orderID, total, "alipay", payStatus,
			)
		}
	}
}

func randomInt(min, max int) int {
	return rand.Intn(max-min) + min
}
