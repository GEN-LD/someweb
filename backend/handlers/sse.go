package handlers

import (
	"io"
	"log"
	"time"

	"github.com/gin-gonic/gin"
)

func HandleSSE(c *gin.Context) {
	c.Writer.Header().Set("Content-Type", "text/event-stream")
	c.Writer.Header().Set("Cache-Control", "no-cache")
	c.Writer.Header().Set("Connection", "keep-alive")
	c.Writer.Header().Set("Access-Control-Allow-Origin", "*")

	ticker := time.NewTicker(10 * time.Second)
	defer ticker.Stop()

	sendTime := func() {
		now := time.Now().Format("15:04:05")
		c.SSEvent("time", map[string]string{"time": now})
		c.Writer.Flush()
	}

	sendTime()

	c.Stream(func(w io.Writer) bool {
		select {
		case <-ticker.C:
			sendTime()
			return true
		case <-c.Request.Context().Done():
			return false
		}
	})

	log.Println("SSE client disconnected")
}
