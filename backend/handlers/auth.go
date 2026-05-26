package handlers

import (
	"database/sql"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"shopapp-backend/middleware"
	"shopapp-backend/utils"
)

type AuthHandler struct {
	DB        *sql.DB
	JWTSecret string
}

type loginInput struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type userOut struct {
	ID       int64  `json:"id"`
	Username string `json:"username"`
	Email    string `json:"email"`
	Phone    string `json:"phone"`
	Avatar   string `json:"avatar"`
}

type authResponse struct {
	Token string  `json:"token"`
	User  userOut `json:"user"`
}

func (h *AuthHandler) Login(c *gin.Context) {
	var input loginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		utils.BadRequest(c, "username and password are required")
		return
	}

	var u userOut
	var hash string
	err := h.DB.QueryRow("SELECT id, username, email, phone, avatar, password_hash FROM users WHERE username = ?",
		input.Username).Scan(&u.ID, &u.Username, &u.Email, &u.Phone, &u.Avatar, &hash)
	if err != nil {
		utils.Unauthorized(c, "invalid credentials")
		return
	}

	if bcrypt.CompareHashAndPassword([]byte(hash), []byte(input.Password)) != nil {
		utils.Unauthorized(c, "invalid credentials")
		return
	}

	claims := &middleware.Claims{
		UserID:   u.ID,
		Username: u.Username,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenStr, err := token.SignedString([]byte(h.JWTSecret))
	if err != nil {
		utils.ServerError(c, "failed to generate token")
		return
	}

	utils.OK(c, authResponse{Token: tokenStr, User: u})
}

func (h *AuthHandler) Logout(c *gin.Context) {
	utils.OK(c, gin.H{"message": "logged out"})
}
