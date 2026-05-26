#!/bin/bash
set -e

CERT_DIR="/data/someweb/nginx/certs"
mkdir -p "$CERT_DIR"

echo "生成自签名 SSL 证书..."
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout "$CERT_DIR/server.key" \
    -out "$CERT_DIR/server.crt" \
    -subj "/C=CN/ST=Beijing/L=Beijing/O=ShopApp/OU=Dev/CN=shopapp.local"

echo "证书生成完成:"
echo "  私钥: $CERT_DIR/server.key"
echo "  证书: $CERT_DIR/server.crt"

# 显示证书信息
openssl x509 -in "$CERT_DIR/server.crt" -text -noout | head -15
