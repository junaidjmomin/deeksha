/* IntelliSense stub — not used in actual ESP-IDF build */
#pragma once
#include "FreeRTOS.h"
static inline void vTaskDelay(TickType_t t) { (void)t; }
static inline void vTaskDelete(TaskHandle_t h) { (void)h; }
typedef void (*TaskFunction_t)(void *);
static inline int xTaskCreate(TaskFunction_t f, const char *n, uint32_t s, void *p, uint32_t pri, TaskHandle_t *h)
  { (void)f;(void)n;(void)s;(void)p;(void)pri;(void)h; return 1; }
