"""Minimal LED blink example for Deeksha on Heltec WiFi LoRa 32 V3."""

from deeksha_hardware import DeekshaBoard
import time

board = DeekshaBoard()

print("Deeksha LED Blink -- starting!")

while True:
    board.led_blink(times=3, speed="normal")
    time.sleep(2)
