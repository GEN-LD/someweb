package handlers

import (
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

func HandleWebSocket(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Printf("WebSocket upgrade error: %v", err)
		return
	}
	defer conn.Close()

	ticker := time.NewTicker(10 * time.Second)
	defer ticker.Stop()

	sendTime := func() error {
		now := time.Now().Format("15:04:05")
		return conn.WriteJSON(map[string]string{"time": now})
	}

	if err := sendTime(); err != nil {
		return
	}

	for {
		select {
		case <-ticker.C:
			if err := sendTime(); err != nil {
				log.Printf("WebSocket send error: %v", err)
				return
			}
		case <-c.Request.Context().Done():
			return
		}
	}
}
