package main

import (
	"database/sql"
	"log"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"shopapp-backend/config"
	"shopapp-backend/database"
	"shopapp-backend/handlers"
	"shopapp-backend/middleware"
)

func main() {
	cfg := config.Load()

	db := database.Init(cfg)
	defer db.Close()

	database.Seed(db)

	r := setupRouter(db, cfg)

	log.Printf("Server starting on :%s", cfg.Port)
	log.Fatal(r.Run(":" + cfg.Port))
}

func setupRouter(db *sql.DB, cfg *config.Config) *gin.Engine {
	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://127.0.0.1:3000", "https://shopapp.local", "http://shopapp.local"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	r.GET("/api/ws/time", handlers.HandleWebSocket)
	r.GET("/api/sse/time", handlers.HandleSSE)

	authH := &handlers.AuthHandler{DB: db, JWTSecret: cfg.JWTSecret}
	productH := &handlers.ProductHandler{DB: db}
	userH := &handlers.UserHandler{DB: db}
	paymentH := &handlers.PaymentHandler{DB: db}

	api := r.Group("/api")
	{
		api.POST("/auth/login", authH.Login)
		api.POST("/auth/logout", authH.Logout)

		api.GET("/products", productH.List)
		api.GET("/products/:id", productH.Detail)

		auth := api.Group("")
		auth.Use(middleware.AuthMiddleware(cfg.JWTSecret, db))
		{
			auth.GET("/user/info", userH.GetInfo)
			auth.PUT("/user/info", userH.UpdateInfo)
			auth.GET("/user/orders", userH.GetOrders)

			auth.POST("/payment/submit", paymentH.Submit)
			auth.GET("/payment/status/:orderId", paymentH.Status)
		}
	}

	return r
}
