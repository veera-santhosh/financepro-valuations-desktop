import json
import websocket

# Store the previous closed candle for pattern detection
prev_candle = None

def detect_patterns(curr_candle):
    global prev_candle
    
    open_p = float(curr_candle['o'])
    high_p = float(curr_candle['h'])
    low_p = float(curr_candle['l'])
    close_p = float(curr_candle['c'])
    
    # 1. Hammer Detection
    body = abs(close_p - open_p)
    lower_shadow = min(open_p, close_p) - low_p
    upper_shadow = high_p - max(open_p, close_p)
    
    # True if the lower shadow is at least twice the body size, and little to no upper shadow
    is_hammer = body > 0 and (lower_shadow >= 2 * body) and (upper_shadow <= body * 0.2)
    if is_hammer:
        print(f"🔨 HAMMER DETECTED | Price: {close_p}")

    # 2. Engulfing Detection
    if prev_candle:
        p_open = float(prev_candle['o'])
        p_close = float(prev_candle['c'])
        
        p_is_red = p_close < p_open
        p_is_green = p_close > p_open
        c_is_red = close_p < open_p
        c_is_green = close_p > open_p
        
        # Bullish Engulfing: Previous candle is red, current is green and engulfs the previous body
        if p_is_red and c_is_green and (open_p <= p_close) and (close_p >= p_open):
            print(f"📈 BULLISH ENGULFING DETECTED | Price: {close_p}")
            
        # Bearish Engulfing: Previous candle is green, current is red and engulfs the previous body
        elif p_is_green and c_is_red and (open_p >= p_close) and (close_p <= p_open):
            print(f"📉 BEARISH ENGULFING DETECTED | Price: {close_p}")

def on_message(ws, message):
    global prev_candle
    data = json.loads(message)
    kline = data['k']
    
    # We only process the pattern when the candle has officially closed
    is_closed = kline['x']
    if is_closed:
        print(f"✅ Candle Closed | Symbol: {kline['s']} | Close: {kline['c']}")
        detect_patterns(kline)
        prev_candle = kline

def on_error(ws, error):
    print(f"❌ Error: {error}")

def on_close(ws, close_status_code, close_msg):
    print("🔌 WebSocket Connection Closed")

def on_open(ws):
    print("🚀 Connected to Binance WebSocket locally!")
    print("📡 Listening for 1m candles on BTCUSDT... waiting for first close.")

if __name__ == "__main__":
    # Binance WebSocket endpoint for BTC/USDT 1-minute candles
    SOCKET = "wss://stream.binance.com:9443/ws/btcusdt@kline_1m"
    
    # Initialize the WebSocket connection
    ws = websocket.WebSocketApp(SOCKET, 
                                on_open=on_open,
                                on_message=on_message,
                                on_error=on_error,
                                on_close=on_close)
    
    # Run the WebSocket indefinitely on your local machine
    ws.run_forever()
