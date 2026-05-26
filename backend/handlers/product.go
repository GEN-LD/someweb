package handlers

import (
	"database/sql"
	"encoding/json"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"shopapp-backend/utils"
)

type ProductHandler struct {
	DB *sql.DB
}

type productRow struct {
	ID            int64   `json:"id"`
	Name          string  `json:"name"`
	Description   string  `json:"description"`
	Price         float64 `json:"price"`
	OriginalPrice float64 `json:"originalPrice"`
	ImagesRaw     string  `json:"-"`
	Images        []string `json:"images"`
	Category      string  `json:"category"`
	Stock         int     `json:"stock"`
	Sales         int     `json:"sales"`
	Rating        float64 `json:"rating"`
}

type productListResponse struct {
	List     []productRow `json:"list"`
	Total    int          `json:"total"`
	Page     int          `json:"page"`
	PageSize int          `json:"pageSize"`
}

func (h *ProductHandler) List(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "12"))
	keyword := strings.TrimSpace(c.Query("keyword"))
	category := strings.TrimSpace(c.Query("category"))

	if page < 1 {
		page = 1
	}
	if pageSize < 1 || pageSize > 100 {
		pageSize = 12
	}

	where := "WHERE 1=1"
	args := []any{}

	if keyword != "" {
		where += " AND (name LIKE ? OR description LIKE ?)"
		kw := "%" + keyword + "%"
		args = append(args, kw, kw)
	}
	if category != "" {
		where += " AND category = ?"
		args = append(args, category)
	}

	var total int
	countQuery := "SELECT COUNT(*) FROM products " + where
	h.DB.QueryRow(countQuery, args...).Scan(&total)

	offset := (page - 1) * pageSize
	query := "SELECT id, name, description, price, original_price, images, category, stock, sales, rating FROM products " +
		where + " ORDER BY id DESC LIMIT ? OFFSET ?"
	args = append(args, pageSize, offset)

	rows, err := h.DB.Query(query, args...)
	if err != nil {
		utils.ServerError(c, "failed to query products")
		return
	}
	defer rows.Close()

	var list []productRow
	for rows.Next() {
		var p productRow
		if err := rows.Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.OriginalPrice,
			&p.ImagesRaw, &p.Category, &p.Stock, &p.Sales, &p.Rating); err != nil {
			continue
		}
		json.Unmarshal([]byte(p.ImagesRaw), &p.Images)
		if p.Images == nil {
			p.Images = []string{}
		}
		list = append(list, p)
	}
	if list == nil {
		list = []productRow{}
	}

	utils.OK(c, productListResponse{
		List:     list,
		Total:    total,
		Page:     page,
		PageSize: pageSize,
	})
}

func (h *ProductHandler) Detail(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		utils.BadRequest(c, "invalid product id")
		return
	}

	var p productRow
	err = h.DB.QueryRow(
		"SELECT id, name, description, price, original_price, images, category, stock, sales, rating FROM products WHERE id = ?",
		id,
	).Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.OriginalPrice,
		&p.ImagesRaw, &p.Category, &p.Stock, &p.Sales, &p.Rating)

	if err != nil {
		utils.NotFound(c, "product not found")
		return
	}

	json.Unmarshal([]byte(p.ImagesRaw), &p.Images)
	if p.Images == nil {
		p.Images = []string{}
	}

	utils.OK(c, p)
}
