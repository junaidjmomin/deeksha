/* IntelliSense stub — not used in actual ESP-IDF build */
#pragma once
#include <stdint.h>
typedef void *TaskHandle_t;
typedef void *QueueHandle_t;
typedef uint32_t TickType_t;
#define pdTRUE  1
#define pdFALSE 0
#define pdMS_TO_TICKS(ms) ((TickType_t)(ms))
#define portTICK_PERIOD_MS 1
#define configMAX_PRIORITIES 25
