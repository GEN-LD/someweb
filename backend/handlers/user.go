package handlers

import (
	"database/sql"

	"github.com/gin-gonic/gin"
	"shopapp-backend/utils"
)

type UserHandler struct {
	DB *sql.DB
}

type userInfo struct {
	ID       int64  `json:"id"`
	Username string `json:"username"`
	Email    string `json:"email"`
	Phone    string `json:"phone"`
	Avatar   string `json:"avatar"`
}

type updateUserInput struct {
	Username *string `json:"username"`
	Email    *string `json:"email"`
	Phone    *string `json:"phone"`
}

type orderItem struct {
	ID          int64   `json:"id"`
	ProductName string  `json:"productName"`
	Price       float64 `json:"price"`
	Quantity    int     `json:"quantity"`
	Image       string  `json:"image"`
}

type orderWithItems struct {
	ID          int64       `json:"id"`
	OrderNo     string      `json:"orderNo"`
	TotalAmount float64     `json:"totalAmount"`
	Status      string      `json:"status"`
	CreatedAt   string      `json:"createdAt"`
	Items       []orderItem `json:"items"`
}

func (h *UserHandler) GetInfo(c *gin.Context) {
	userID := c.GetInt64("user_id")

	var u userInfo
	err := h.DB.QueryRow("SELECT id, username, email, phone, avatar FROM users WHERE id = ?", userID).
		Scan(&u.ID, &u.Username, &u.Email, &u.Phone, &u.Avatar)
	if err != nil {
		utils.NotFound(c, "user not found")
		return
	}
	utils.OK(c, u)
}

func (h *UserHandler) UpdateInfo(c *gin.Context) {
	userID := c.GetInt64("user_id")

	var input updateUserInput
	if err := c.ShouldBindJSON(&input); err != nil {
		utils.BadRequest(c, "invalid request body")
		return
	}

	var u userInfo
	err := h.DB.QueryRow("SELECT id, username, email, phone, avatar FROM users WHERE id = ?", userID).
		Scan(&u.ID, &u.Username, &u.Email, &u.Phone, &u.Avatar)
	if err != nil {
		utils.NotFound(c, "user not found")
		return
	}

	if input.Username != nil {
		u.Username = *input.Username
	}
	if input.Email != nil {
		u.Email = *input.Email
	}
	if input.Phone != nil {
		u.Phone = *input.Phone
	}

	_, err = h.DB.Exec("UPDATE users SET username=?, email=?, phone=?, updated_at=CURRENT_TIMESTAMP WHERE id=?",
		u.Username, u.Email, u.Phone, userID)
	if err != nil {
		utils.ServerError(c, "failed to update user")
		return
	}

	utils.OK(c, u)
}

func (h *UserHandler) GetOrders(c *gin.Context) {
	userID := c.GetInt64("user_id")

	rows, err := h.DB.Query(
		"SELECT id, order_no, total_amount, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC",
		userID,
	)
	if err != nil {
		utils.ServerError(c, "failed to query orders")
		return
	}
	defer rows.Close()

	var orders []orderWithItems
	orderIDs := []int64{}

	for rows.Next() {
		var o orderWithItems
		if err := rows.Scan(&o.ID, &o.OrderNo, &o.TotalAmount, &o.Status, &o.CreatedAt); err != nil {
			continue
		}
		o.Items = []orderItem{}
		orders = append(orders, o)
		orderIDs = append(orderIDs, o.ID)
	}

	orderMap := map[int64]*orderWithItems{}
	for i := range orders {
		orderMap[orders[i].ID] = &orders[i]
	}

	if len(orderIDs) > 0 {
		itemsQuery := "SELECT id, order_id, product_name, price, quantity, image FROM order_items WHERE order_id IN ("
		itemArgs := make([]any, len(orderIDs))
		for i, id := range orderIDs {
			if i > 0 {
				itemsQuery += ","
			}
			itemsQuery += "?"
			itemArgs[i] = id
		}
		itemsQuery += ")"

		itemRows, err := h.DB.Query(itemsQuery, itemArgs...)
		if err == nil {
			defer itemRows.Close()
			for itemRows.Next() {
				var item orderItem
				var oid int64
				if err := itemRows.Scan(&item.ID, &oid, &item.ProductName, &item.Price, &item.Quantity, &item.Image); err != nil {
					continue
				}
				if o, ok := orderMap[oid]; ok {
					o.Items = append(o.Items, item)
				}
			}
		}
	}

	if orders == nil {
		orders = []orderWithItems{}
	}

	utils.OK(c, orders)
}
