#!/bin/bash

# Comuut App - Quick Install Script
# Dit script helpt bij het snel opzetten van de applicatie

echo "🚂 Comuut App - Quick Install"
echo "=============================="
echo ""

# Check if Node.js is installed
echo "📋 Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is niet geïnstalleerd!"
    echo "   Download van: https://nodejs.org/"
    echo "   Versie 18 of hoger is vereist."
    exit 1
fi

NODE_VERSION=$(node --version)
echo "✅ Node.js $NODE_VERSION gevonden"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is niet geïnstalleerd!"
    exit 1
fi

NPM_VERSION=$(npm --version)
echo "✅ npm $NPM_VERSION gevonden"
echo ""

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "❌ package.json niet gevonden!"
    echo "   Zorg dat je in de comuut-app folder bent."
    exit 1
fi

echo "✅ package.json gevonden"
echo ""

# Install dependencies
echo "📦 Installeren dependencies..."
echo "   Dit kan 1-2 minuten duren..."
echo ""

npm install

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Dependencies succesvol geïnstalleerd!"
    echo ""
    echo "🎉 Installatie compleet!"
    echo ""
    echo "📱 Start de app met:"
    echo "   npm run dev"
    echo ""
    echo "🌐 Open vervolgens in je browser:"
    echo "   http://localhost:5173"
    echo ""
else
    echo ""
    echo "❌ Er ging iets mis tijdens installatie"
    echo "   Zie INSTALL.md voor troubleshooting"
    echo ""
    exit 1
fi
