package handlers

import (
	"database/sql"
	"fmt"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"shopapp-backend/utils"
)

type PaymentHandler struct {
	DB *sql.DB
}

type addressInput struct {
	Name     string `json:"name"`
	Phone    string `json:"phone"`
	Province string `json:"province"`
	City     string `json:"city"`
	District string `json:"district"`
	Detail   string `json:"detail"`
}

type paymentSubmitInput struct {
	OrderID       int          `json:"orderId"`
	Address       addressInput `json:"address"`
	PaymentMethod string       `json:"paymentMethod"`
}

type paymentResponse struct {
	PaymentNo string  `json:"paymentNo"`
	Amount    float64 `json:"amount"`
	Status    string  `json:"status"`
	PayURL    string  `json:"payUrl,omitempty"`
}

func (h *PaymentHandler) Submit(c *gin.Context) {
	userID := c.GetInt64("user_id")

	var input paymentSubmitInput
	if err := c.ShouldBindJSON(&input); err != nil {
		utils.BadRequest(c, "invalid request body")
		return
	}

	if input.PaymentMethod == "" {
		input.PaymentMethod = "alipay"
	}

	now := time.Now()
	orderNo := fmt.Sprintf("ORD%s%04d", now.Format("20060102150405"), now.UnixMilli()%10000)
	totalAmount := 0.0

	res, err := h.DB.Exec("INSERT INTO orders (order_no, user_id, total_amount, status, created_at) VALUES (?, ?, ?, 'pending', ?)",
		orderNo, userID, totalAmount, now.Format("2006-01-02 15:04:05"))
	if err != nil {
		utils.ServerError(c, "failed to create order")
		return
	}
	orderID, _ := res.LastInsertId()

	paymentNo := fmt.Sprintf("PAY%s%04d", now.Format("20060102150405"), now.UnixMilli()%10000)
	_, err = h.DB.Exec("INSERT INTO payments (payment_no, order_id, amount, method, status) VALUES (?, ?, ?, ?, 'paid')",
		paymentNo, orderID, totalAmount, input.PaymentMethod)
	if err != nil {
		utils.ServerError(c, "failed to create payment")
		return
	}

	h.DB.Exec("UPDATE orders SET status = 'paid' WHERE id = ?", orderID)

	utils.OK(c, paymentResponse{
		PaymentNo: paymentNo,
		Amount:    totalAmount,
		Status:    "paid",
		PayURL:    "",
	})
}

func (h *PaymentHandler) Status(c *gin.Context) {
	userID := c.GetInt64("user_id")
	orderID, err := strconv.ParseInt(c.Param("orderId"), 10, 64)
	if err != nil {
		utils.BadRequest(c, "invalid order id")
		return
	}

	var paymentNo string
	var amount float64
	var status string
	var orderUserID int64

	err = h.DB.QueryRow(
		`SELECT p.payment_no, p.amount, p.status, o.user_id 
		 FROM payments p JOIN orders o ON p.order_id = o.id 
		 WHERE p.order_id = ?`, orderID,
	).Scan(&paymentNo, &amount, &status, &orderUserID)

	if err != nil {
		utils.NotFound(c, "payment not found")
		return
	}

	if orderUserID != userID {
		utils.Unauthorized(c, "not your order")
		return
	}

	utils.OK(c, paymentResponse{
		PaymentNo: paymentNo,
		Amount:    amount,
		Status:    status,
	})
}
